// colab-dash-api — backend do dashboard /museudememes/admin/
//   GET /health            (público)
//   GET /status            estado dos serviços do ecossistema (KV, atualizado pelo cron)
//   GET /stats?period=30d  números do Plausible
//   GET /dados             Referências, Clipping, Mailing e Datasets
// Todos, exceto /health, exigem:  Authorization: Bearer <PAT do GitHub>  +  X-Admin-Email

export interface Env {
  STATUS: KVNamespace;
  GITHUB_REPO: string;
  ALLOWED_ORIGINS: string;
  ADMINS_URL: string;
  PLAUSIBLE_BASE: string;
  PLAUSIBLE_TARGETS: string;
  PLAUSIBLE_API_KEY: string;
  CKAN_BASE: string;
  SHEET_REFERENCIAS_ID: string;
  SHEET_CLIPPING_ID: string;
  SHEET_MAILING_ID: string;
  SHEET_MAILING_RANGE: string;
  SHEET_MAILING_HEADER_ROWS: string;
  GOOGLE_SA_JSON: string;
}

interface ServiceDef { id: string; name: string; url: string; parent?: string }

const SERVICES: ServiceDef[] = [
  { id: "museudememes", name: "colab.meme/museudememes", url: "https://colab.meme/museudememes/" },
  { id: "colab", name: "colab.meme", url: "https://colab.meme/" },
  { id: "stats", name: "stats.colab.meme", url: "https://stats.colab.meme/" },
  { id: "cloud", name: "cloud.colab.meme", url: "https://cloud.colab.meme/" },
  { id: "newsletter", name: "newsletter.colab.meme", url: "https://newsletter.colab.meme/" },
  { id: "todo", name: "todo.colab.meme", url: "https://todo.colab.meme/" },
  { id: "datasets", name: "datasets.colab.meme", url: "https://datasets.colab.meme/" },
  { id: "analise", name: "analise.colab.meme", url: "https://analise.colab.meme/" },
  { id: "tweetlab", name: "tweetlab.colab.meme", url: "https://tweetlab.colab.meme/", parent: "analise" },
  { id: "4cat", name: "servidor.colab.uff.br/4cat", url: "https://servidor.colab.uff.br/4cat/", parent: "analise" },
  { id: "wgetlab", name: "wgetlab.colab.meme", url: "https://wgetlab.colab.meme/", parent: "analise" },
  { id: "memedetection", name: "memedetection.colab.meme", url: "https://memedetection.colab.meme/", parent: "analise" },
  { id: "kripplab", name: "kripplab.colab.meme", url: "https://kripplab.colab.meme/", parent: "analise" },
  { id: "reports", name: "reports.colab.meme", url: "https://reports.colab.meme/", parent: "analise" },
];

const HISTORY_MAX = 480; // ~24 h a cada 3 min
const HISTORY_SENT = 90;
const SLOW_MS = 3000;

// ─── utilidades ────────────────────────────────────────────────────────────

const enc = new TextEncoder();

async function sha256Hex(text: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", enc.encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function corsHeaders(req: Request, env: Env): Record<string, string> {
  const origin = req.headers.get("Origin") ?? "";
  const allowed = env.ALLOWED_ORIGINS.split(",").map((s) => s.trim());
  const h: Record<string, string> = {
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Authorization, X-Admin-Email, Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
  if (allowed.includes(origin)) h["Access-Control-Allow-Origin"] = origin;
  return h;
}

function json(data: unknown, req: Request, env: Env, status = 200, extra: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...corsHeaders(req, env), ...extra },
  });
}

// ─── autenticação ──────────────────────────────────────────────────────────

interface AuthResult { ok: boolean; status: number; message?: string; login?: string }

async function authorize(req: Request, env: Env): Promise<AuthResult> {
  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  const email = (req.headers.get("X-Admin-Email") ?? "").trim().toLowerCase();
  if (!token || !email) return { ok: false, status: 401, message: "Credenciais ausentes." };

  const cacheKey = new Request(`https://auth.cache.invalid/${await sha256Hex(`${token}|${email}`)}`);
  const cache = caches.default;
  const hit = await cache.match(cacheKey);
  if (hit) return (await hit.json()) as AuthResult;

  let result: AuthResult;
  const gh = await fetch(`https://api.github.com/repos/${env.GITHUB_REPO}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "colab-dash-api",
    },
  });
  if (!gh.ok) {
    result = { ok: false, status: 401, message: "PAT inválido ou sem acesso ao repositório." };
  } else {
    const repo = (await gh.json()) as { permissions?: { push?: boolean } };
    if (!repo.permissions?.push) {
      result = { ok: false, status: 403, message: "O PAT não tem permissão de escrita no repositório." };
    } else {
      const admins = await fetch(env.ADMINS_URL, { cf: { cacheTtl: 300, cacheEverything: true } } as RequestInit)
        .then((r) => (r.ok ? (r.json() as Promise<{ emails_sha256?: string[] }>) : { emails_sha256: [] }))
        .catch(() => ({ emails_sha256: [] as string[] }));
      const allowed = (admins.emails_sha256 ?? []).map((h) => String(h).toLowerCase());
      result = allowed.includes(await sha256Hex(email))
        ? { ok: true, status: 200 }
        : { ok: false, status: 403, message: "E-mail não autorizado." };
    }
  }
  await cache.put(cacheKey, new Response(JSON.stringify(result), { headers: { "Cache-Control": "max-age=300" } }));
  return result;
}

// ─── CSV ───────────────────────────────────────────────────────────────────

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
    else if (c !== "\r") cell += c;
  }
  if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

const normKey = (h: string) =>
  h.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, "_").replace(/[^a-z0-9_]/g, "");

async function publicSheetCsv(id: string): Promise<string[][]> {
  const r = await fetch(`https://docs.google.com/spreadsheets/d/${id}/gviz/tq?tqx=out:csv`);
  if (!r.ok) throw new Error(`Planilha ${id}: HTTP ${r.status}`);
  return parseCsv(await r.text());
}

// ─── Google Sheets (conta de serviço) ──────────────────────────────────────

let gToken: { value: string; exp: number } | null = null;

const b64url = (data: ArrayBuffer | string) => {
  const bytes = typeof data === "string" ? enc.encode(data) : new Uint8Array(data);
  let s = "";
  bytes.forEach((b) => (s += String.fromCharCode(b)));
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

async function googleAccessToken(env: Env): Promise<string> {
  if (gToken && gToken.exp > Date.now() + 60_000) return gToken.value;
  const sa = JSON.parse(env.GOOGLE_SA_JSON) as { client_email: string; private_key: string };
  const now = Math.floor(Date.now() / 1000);
  const head = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = b64url(JSON.stringify({
    iss: sa.client_email,
    scope: "https://www.googleapis.com/auth/spreadsheets.readonly",
    aud: "https://oauth2.googleapis.com/token",
    iat: now,
    exp: now + 3600,
  }));
  const pem = sa.private_key.replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey(
    "pkcs8", der, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"],
  );
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, enc.encode(`${head}.${claims}`));
  const assertion = `${head}.${claims}.${b64url(sig)}`;
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion }),
  });
  if (!r.ok) throw new Error(`Google OAuth: HTTP ${r.status}`);
  const j = (await r.json()) as { access_token: string; expires_in: number };
  gToken = { value: j.access_token, exp: Date.now() + j.expires_in * 1000 };
  return gToken.value;
}

/** Conta e-mails únicos: usa a coluna cujo cabeçalho contém "mail"; sem cabeçalho, varre todas as colunas. */
export function countEmails(rows: string[][], headerRows: number): number {
  const isEmail = (v: unknown) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v ?? "").trim());
  const header = headerRows >= 1 ? rows[0] ?? [] : [];
  const col = header.findIndex((h) => /e-?mail/i.test(String(h ?? "")));
  const seen = new Set<string>();
  for (const row of rows.slice(headerRows)) {
    const cells = col >= 0 ? [row[col]] : row;
    for (const c of cells) if (isEmail(c)) seen.add(String(c).trim().toLowerCase());
  }
  return seen.size;
}

async function countMailing(env: Env): Promise<number> {
  const token = await googleAccessToken(env);
  const range = encodeURIComponent(env.SHEET_MAILING_RANGE || "A:Z");
  const r = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${env.SHEET_MAILING_ID}/values/${range}`,
    { headers: { Authorization: `Bearer ${token}` } },
  );
  if (!r.ok) throw new Error(`Sheets API: HTTP ${r.status}`);
  const j = (await r.json()) as { values?: string[][] };
  return countEmails(j.values ?? [], Number(env.SHEET_MAILING_HEADER_ROWS ?? "1"));
}

// ─── /dados ────────────────────────────────────────────────────────────────

type Metric = { value: number | null; total?: number; error?: string };

async function safe<T>(fn: () => Promise<T>): Promise<{ ok: true; v: T } | { ok: false; error: string }> {
  try { return { ok: true, v: await fn() }; }
  catch (e) { return { ok: false, error: e instanceof Error ? e.message : String(e) }; }
}

async function buildDados(env: Env): Promise<Record<string, Metric>> {
  const [ref, clip, mail, ds] = await Promise.all([
    safe(async () => {
      const rows = await publicSheetCsv(env.SHEET_REFERENCIAS_ID);
      const idx = rows[0].map(normKey).indexOf("titulo");
      return rows.slice(1).filter((r) => (idx >= 0 ? r[idx] : r[0])?.trim()).length;
    }),
    safe(async () => {
      const rows = await publicSheetCsv(env.SHEET_CLIPPING_ID);
      const tagIdx = rows[0].indexOf("Tags");
      const titleIdx = rows[0].indexOf("Título da Notícia");
      const body = rows.slice(1).filter((r) => (titleIdx >= 0 ? r[titleIdx] : r[0])?.trim());
      const tagged = body.filter((r) => (r[tagIdx] ?? "").split(",").some((t) => t.trim() === "#MUSEUdeMEMES"));
      return { tagged: tagged.length, total: body.length };
    }),
    safe(() => countMailing(env)),
    safe(async () => {
      const r = await fetch(`${env.CKAN_BASE}/api/3/action/package_search?rows=0`);
      if (!r.ok) throw new Error(`CKAN: HTTP ${r.status}`);
      return ((await r.json()) as { result: { count: number } }).result.count;
    }),
  ]);
  const m = <T,>(x: { ok: true; v: T } | { ok: false; error: string }, f: (v: T) => Metric): Metric =>
    x.ok ? f(x.v) : { value: null, error: x.error };
  return {
    referencias: m(ref, (v) => ({ value: v })),
    clipping: m(clip, (v) => ({ value: v.tagged, total: v.total })),
    mailing: m(mail, (v) => ({ value: v })),
    datasets: m(ds, (v) => ({ value: v })),
  };
}

// ─── /stats (Plausible Stats API v1) ───────────────────────────────────────

interface Target { label: string; site_id: string; filters?: string }

async function plausible(env: Env, path: string, params: Record<string, string>) {
  const url = new URL(`${env.PLAUSIBLE_BASE}/api/v1/stats/${path}`);
  Object.entries(params).forEach(([k, v]) => v && url.searchParams.set(k, v));
  const r = await fetch(url, { headers: { Authorization: `Bearer ${env.PLAUSIBLE_API_KEY}` } });
  if (!r.ok) throw new Error(`Plausible ${path}: HTTP ${r.status}`);
  return ((await r.json()) as { results: any }).results;
}

async function buildStats(env: Env, period: string) {
  const targets = JSON.parse(env.PLAUSIBLE_TARGETS) as Target[];
  return Promise.all(targets.map(async (t) => {
    const base = { site_id: t.site_id, period, filters: t.filters ?? "" };
    const [agg, ts, top] = await Promise.all([
      safe(() => plausible(env, "aggregate", { ...base, metrics: "visitors,pageviews,bounce_rate,visit_duration" })),
      safe(() => plausible(env, "timeseries", { ...base, metrics: "visitors,pageviews" })),
      safe(() => plausible(env, "breakdown", { ...base, property: "event:page", metrics: "visitors,pageviews", limit: "5" })),
    ]);
    return {
      label: t.label,
      site_id: t.site_id,
      aggregate: agg.ok ? {
        visitors: agg.v.visitors?.value ?? 0,
        pageviews: agg.v.pageviews?.value ?? 0,
        bounce_rate: agg.v.bounce_rate?.value ?? 0,
        visit_duration: agg.v.visit_duration?.value ?? 0,
      } : null,
      timeseries: ts.ok ? ts.v : [],
      top_pages: top.ok ? top.v : [],
      error: !agg.ok ? agg.error : undefined,
    };
  }));
}

// ─── status ────────────────────────────────────────────────────────────────

interface Point { t: number; up: boolean; ms: number; code: number }
interface StatusStore { updated_at: number; history: Record<string, Point[]> }

async function checkOne(s: ServiceDef): Promise<Point> {
  const t0 = Date.now();
  try {
    const r = await fetch(s.url, {
      redirect: "follow",
      signal: AbortSignal.timeout(8000),
      headers: { "User-Agent": "colab-status/1.0" },
    });
    r.body?.cancel();
    return { t: t0, up: r.status < 500, ms: Date.now() - t0, code: r.status };
  } catch {
    return { t: t0, up: false, ms: Date.now() - t0, code: 0 };
  }
}

async function runChecks(env: Env): Promise<StatusStore> {
  const prev = ((await env.STATUS.get("status", "json")) as StatusStore | null) ?? { updated_at: 0, history: {} };
  const points = await Promise.all(SERVICES.map(checkOne));
  const history: Record<string, Point[]> = {};
  SERVICES.forEach((s, i) => {
    history[s.id] = [...(prev.history[s.id] ?? []), points[i]].slice(-HISTORY_MAX);
  });
  const next: StatusStore = { updated_at: Date.now(), history };
  await env.STATUS.put("status", JSON.stringify(next));
  return next;
}

function presentStatus(store: StatusStore) {
  const dayAgo = Date.now() - 24 * 3600 * 1000;
  return {
    updated_at: store.updated_at,
    services: SERVICES.map((s) => {
      const h = store.history[s.id] ?? [];
      const last = h[h.length - 1];
      const day = h.filter((p) => p.t >= dayAgo);
      const state = !last ? "unknown" : !last.up ? "down" : last.ms > SLOW_MS ? "degraded" : "up";
      return {
        id: s.id, name: s.name, url: s.url, parent: s.parent ?? null,
        state, code: last?.code ?? 0, ms: last?.ms ?? 0,
        uptime24h: day.length ? Math.round((day.filter((p) => p.up).length / day.length) * 1000) / 10 : null,
        history: h.slice(-HISTORY_SENT).map((p) => ({ t: p.t, up: p.up, ms: p.ms })),
      };
    }),
  };
}

// ─── cache de respostas ────────────────────────────────────────────────────

async function cached(req: Request, ttl: number, build: () => Promise<unknown>) {
  const key = new Request(new URL(req.url).toString().split("#")[0]);
  const cache = caches.default;
  const hit = await cache.match(key);
  if (hit) return (await hit.json()) as unknown;
  const data = await build();
  await cache.put(key, new Response(JSON.stringify(data), { headers: { "Cache-Control": `max-age=${ttl}` } }));
  return data;
}

// ─── entrada ───────────────────────────────────────────────────────────────

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders(req, env) });
    if (url.pathname === "/health") return json({ ok: true }, req, env);

    const auth = await authorize(req, env);
    if (!auth.ok) return json({ error: auth.message }, req, env, auth.status);

    try {
      if (url.pathname === "/status") {
        let store = (await env.STATUS.get("status", "json")) as StatusStore | null;
        if (!store || url.searchParams.get("refresh") === "1") store = await runChecks(env);
        return json(presentStatus(store), req, env, 200, { "Cache-Control": "no-store" });
      }
      if (url.pathname === "/stats") {
        const period = ["7d", "30d", "6mo", "12mo"].includes(url.searchParams.get("period") ?? "")
          ? (url.searchParams.get("period") as string) : "30d";
        const data = await cached(req, 300, async () => ({ period, targets: await buildStats(env, period) }));
        return json(data, req, env);
      }
      if (url.pathname === "/dados") {
        const data = await cached(req, 300, async () => ({ updated_at: Date.now(), metrics: await buildDados(env) }));
        return json(data, req, env);
      }
      return json({ error: "Rota não encontrada." }, req, env, 404);
    } catch (e) {
      return json({ error: e instanceof Error ? e.message : "Erro interno." }, req, env, 500);
    }
  },

  async scheduled(_controller: ScheduledController, env: Env, ctx: ExecutionContext) {
    ctx.waitUntil(runChecks(env));
  },
} satisfies ExportedHandler<Env>;

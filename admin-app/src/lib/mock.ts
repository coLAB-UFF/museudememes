// Somente em desenvolvimento (?mock): simula GitHub, Worker e site-stats para revisar o visual sem PAT real.
const now = Date.now()
const hist = (downAt: number[] = [], slow: number[] = []) =>
  Array.from({ length: 90 }, (_, i) => ({ t: now - (90 - i) * 180_000, up: !downAt.includes(i), ms: slow.includes(i) ? 3400 : 180 + ((i * 37) % 260) }))

const SERVICES: [string, string, string | null, 'up' | 'down' | 'degraded', number[], number[]][] = [
  ['museudememes', 'colab.meme/museudememes', null, 'up', [], []],
  ['colab', 'colab.meme', null, 'up', [], []],
  ['stats', 'stats.colab.meme', null, 'down', [60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89], []],
  ['cloud', 'cloud.colab.meme', null, 'degraded', [], [85, 86, 87, 88, 89]],
  ['newsletter', 'newsletter.colab.meme', null, 'up', [20], []],
  ['todo', 'todo.colab.meme', null, 'up', [], []],
  ['datasets', 'datasets.colab.meme', null, 'up', [], []],
  ['analise', 'analise.colab.meme', null, 'up', [], []],
  ['tweetlab', 'tweetlab.colab.meme', 'analise', 'up', [], []],
  ['4cat', 'servidor.colab.uff.br/4cat', 'analise', 'up', [], []],
  ['wgetlab', 'wgetlab.colab.meme', 'analise', 'up', [], []],
  ['memedetection', 'memedetection.colab.meme', 'analise', 'up', [40, 41], []],
  ['kripplab', 'kripplab.colab.meme', 'analise', 'up', [], []],
  ['reports', 'reports.colab.meme', 'analise', 'up', [], []],
]

const series = (n: number, base: number) =>
  Array.from({ length: n }, (_, i) => ({
    date: new Date(now - (n - i) * 86_400_000).toISOString().slice(0, 10),
    visitors: Math.round(base + Math.sin(i / 2.3) * base * 0.4 + ((i * 53) % 17)),
    pageviews: Math.round(base * 2.6),
  }))

const routes: [RegExp, () => unknown][] = [
  [/config\.json/, () => ({ apiBase: 'https://mock.api', repo: 'coLAB-UFF/museudememes', branch: 'master' })],
  [/site-stats\.json/, () => ({ generated_at: new Date().toISOString(), datasets_api: 'https://mock.datasets/exec', datasets: ['Memes Eleitorais 2022', 'Memes Políticos Históricos'], counts: { reserva: 3, verbetes: 348, conjuntura: 9, producoes: 41, packs: 3, ensaios: 53, exposicoes: 4, equipe: 10, thesaurus: 10, leituras: 4 } })],
  [/mock\.datasets/, () => ({ ok: true, total: 7, autorizadas: 2 })],
  [/admins\.json/, () => ({ emails_sha256: [] })],
  [/api\.github\.com\/repos\/.+\/actions\/workflows/, () => ({ workflow_runs: [{ html_url: '#', status: 'completed', conclusion: 'success', display_title: 'Verbete: Distracted Boyfriend revisado', run_started_at: new Date(Date.now() - 3_600_000).toISOString(), updated_at: new Date(Date.now() - 3_510_000).toISOString() }] })],
  [/api\.github\.com\/repos\/.+\/actions\/artifacts/, () => ({ artifacts: [{ size_in_bytes: 786_000_000 }] })],
  [/api\.github\.com\/repos\/[^/]+\/[^/]+$/, () => ({ size: 808_598, permissions: { push: true } })],
  [/api\.github\.com\/repos\/.+\/commits/, () => [
    { sha: 'a1', html_url: '#', commit: { message: 'Clube de Leitura: nova seção completa', author: { name: 'Viktor Chagas', date: new Date(now - 3_600_000).toISOString() } }, author: null },
    { sha: 'a2', html_url: '#', commit: { message: 'Livros: capa pequena centralizada + título como texto', author: { name: 'Viktor Chagas', date: new Date(now - 86_400_000).toISOString() } }, author: null },
    { sha: 'a3', html_url: '#', commit: { message: 'Verbete: Distracted Boyfriend revisado', author: { name: 'Equipe', date: new Date(now - 3 * 86_400_000).toISOString() } }, author: null },
  ]],
  [/mock\.api\/dados/, () => ({ updated_at: now, metrics: {
    referencias: { value: 412 }, clipping: { value: 187, total: 903 }, mailing: { value: 1264 }, datasets: { value: 0, error: undefined },
  } })],
  [/mock\.api\/status/, () => ({ updated_at: now - 90_000, services: SERVICES.map(([id, name, parent, state, d, sl]) => ({
    id, name, url: `https://${name}/`, parent, state, code: state === 'down' ? 0 : 200, ms: state === 'degraded' ? 3400 : 212,
    uptime24h: state === 'down' ? 66.7 : 99.9, history: hist(d, sl),
  })) })],
  [/mock\.api\/stats/, () => ({ period: '30d', targets: [
    { label: 'colab.meme (todo o site)', site_id: 'colab.meme', aggregate: { visitors: 5421, pageviews: 14210, bounce_rate: 61, visit_duration: 94 }, timeseries: series(30, 150),
      top_pages: [{ page: '/museudememes/', visitors: 1820, pageviews: 2400 }, { page: '/', visitors: 940, pageviews: 1100 }, { page: '/museudememes/acervo/', visitors: 610, pageviews: 900 }] },
    { label: '#MUSEUdeMEMES', site_id: 'colab.meme', aggregate: { visitors: 3105, pageviews: 8230, bounce_rate: 54, visit_duration: 121 }, timeseries: series(30, 95),
      top_pages: [{ page: '/museudememes/', visitors: 1820, pageviews: 2400 }, { page: '/museudememes/acervo/', visitors: 610, pageviews: 900 }, { page: '/museudememes/leituras/', visitors: 188, pageviews: 240 }] },
  ] })],
]

// Hash de "voce@exemplo.com" (o e-mail fictício do modo mock)
let adminsYml = `# exemplo
emails_sha256:
- cc7094603c425503f7428aa07d8cfeed1795fbf4965afe1c41b81d46d1ad48e9  # Você (mock)
- 3f2a9c1d7b6e4f5a8c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b  # Ana, coordenação
`
const b64 = (t: string) => btoa(String.fromCharCode(...new TextEncoder().encode(t)))

export function installMock() {
  localStorage.setItem('museudememes_session', JSON.stringify({
    email: 'voce@exemplo.com', token: 'mock', login: 'viktor', githubId: 1, name: 'Viktor Chagas', avatarUrl: '',
  }))
  const real = window.fetch.bind(window)
  window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    if (/contents\/_data\/admins\.yml/.test(url)) {
      if (init?.method === 'PUT') {
        const body = JSON.parse(String(init.body)) as { content: string }
        adminsYml = new TextDecoder().decode(Uint8Array.from(atob(body.content), (c) => c.charCodeAt(0)))
        return Promise.resolve(new Response('{}', { headers: { 'Content-Type': 'application/json' } }))
      }
      return Promise.resolve(new Response(JSON.stringify({ content: b64(adminsYml), sha: 'mock-sha' }), { headers: { 'Content-Type': 'application/json' } }))
    }
    const hit = routes.find(([re]) => re.test(url))
    return hit ? Promise.resolve(new Response(JSON.stringify(hit[1]()), { headers: { 'Content-Type': 'application/json' } })) : real(input, init)
  }
}

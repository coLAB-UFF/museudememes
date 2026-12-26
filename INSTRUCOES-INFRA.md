# Instruções de infraestrutura — Área Restrita do #MUSEUdeMEMES

O que o código do repositório já faz está pronto. Este roteiro cobre o que só você pode fazer, porque exige acesso ao Cloudflare, ao NAS, ao Plausible e ao Google Cloud.

Ordem sugerida: **1 → 2 → 3 → 4 → 5 → 6 → 7**. Cada passo termina com uma verificação.

---

## 1. Aliases (a URL permanece) no Cloudflare Tunnel

Como a URL precisa permanecer, cada hostname novo é registrado no **mesmo túnel** do serviço original e aponta para a **mesma origem**. Não se cria redirecionamento.

No painel: **Cloudflare Zero Trust → Networks → Tunnels →** (túnel do NAS) **→ Public Hostname → Add a public hostname**.

| Hostname novo | Zona | Service (copie do hostname original) |
|---|---|---|
| `stats.colab.meme` | colab.meme | mesma origem de `plausible.colab.meme` |
| `listmonk.colab.meme` | colab.meme | mesma origem de `listmonk.ombudsmanviktor.me` |
| `newsletter.colab.meme` | colab.meme | mesma origem de `listmonk.ombudsmanviktor.me` |
| `datasets.colab.meme` | colab.meme | mesma origem de `ckan.colab.meme` |

Ao salvar, o Cloudflare cria sozinho o CNAME proxied `<id-do-túnel>.cfargotunnel.com`. Isso funciona porque `colab.meme` e `ombudsmanviktor.me` estão na mesma conta.

### 1.1 Passo a passo no Cloudflare (repita para cada hostname novo)

1. Abra <https://one.dash.cloudflare.com> → **Networks → Tunnels** e clique no túnel do NAS (em painéis mais novos: *Networks → Connectors → Cloudflare Tunnels*).
2. Aba **Published application routes** (antes chamada *Public Hostname*) → **Add a published application route**.
3. Preencha:
   - **Subdomain:** `stats` · **Domain:** `colab.meme` · **Path:** vazio.
   - **Service → Type:** o mesmo do serviço original (em geral `HTTP`) · **URL:** o mesmo `host:porta` da rota original (copie da linha do `plausible.colab.meme`).
4. Expanda **Additional application settings → HTTP Settings → HTTP Host Header** e digite o **hostname canônico** do serviço (tabela abaixo). Isso faz o proxy do NAS continuar enxergando o nome de sempre, então não é preciso criar vhosts novos.
5. Se a origem for `HTTPS`, abra também **TLS → Origin Server Name** e repita o hostname canônico (ou ative *No TLS Verify* se o certificado for autoassinado).
6. **Save**. O Cloudflare cria sozinho o CNAME `proxied` no DNS de `colab.meme`.

| Hostname novo | Origem (URL do serviço) | HTTP Host Header |
|---|---|---|
| `stats.colab.meme` | igual à de `plausible.colab.meme` | `plausible.colab.meme` |
| `listmonk.colab.meme` | igual à de `listmonk.ombudsmanviktor.me` | `listmonk.ombudsmanviktor.me` |
| `newsletter.colab.meme` | igual à de `listmonk.ombudsmanviktor.me` | `listmonk.ombudsmanviktor.me` |
| `datasets.colab.meme` | igual à de `ckan.colab.meme` | `ckan.colab.meme` |

> **Atenção:** se já existir um registro DNS com o mesmo nome (por exemplo um CNAME antigo de `data` ou `stats`), o Cloudflare recusa a rota. Apague o registro antigo em *DNS → Records* e salve de novo.
>
> `listmonk.ombudsmanviktor.me` está em outra zona. Como as duas zonas estão na mesma conta, o túnel atende ambas, e basta criar a rota nova em `colab.meme`. Não mexa na rota original.

### 1.2 Ajustes dentro de cada app

O Host Header acima já faz tudo funcionar. Estes ajustes só fazem os **links gerados** (e-mails, redirecionamentos, API) apontarem para o nome certo.

**Plausible** (`plausible.colab.meme`)
- Nada a mudar. Mantenha `BASE_URL=https://plausible.colab.meme` no `plausible-conf.env`.
- O script de rastreio (`/js/script.js`) funciona pelos dois nomes. Os sites usam `plausible.colab.meme`, que é o que está no snippet.

**Listmonk** (`newsletter.colab.meme`)
1. Entre no admin: `https://newsletter.colab.meme/admin`.
2. **Settings → General → Root URL** → `https://newsletter.colab.meme` → **Save**. O Listmonk reinicia sozinho.
3. Esse endereço aparece nos links de descadastro e nos formulários de inscrição dos e-mails enviados. Teste mandando uma campanha para você mesmo e conferindo o rodapé.
4. Se algum formulário público já embutido em sites usa o endereço antigo, ele continua funcionando, porque o antigo segue ativo.

**CKAN** (`datasets.colab.meme`)
1. No NAS, no `.env` do compose do CKAN (ou no `docker-compose.yml`), defina:
   ```
   CKAN_SITE_URL=https://datasets.colab.meme
   ```
2. Se o seu CKAN usa `ckan.ini` direto, edite a linha `ckan.site_url = https://datasets.colab.meme`. Em container, vale também:
   ```bash
   docker exec -it <container-ckan> ckan config-tool /srv/app/ckan.ini "ckan.site_url = https://datasets.colab.meme"
   ```
3. Reinicie: `docker compose restart ckan` (ou o nome do serviço no seu compose).
4. Se o CKAN rodar atrás de proxy e redirecionar para `http://`, confirme que `ckan.site_url` começa com `https://`.

**Verificação** (os quatro devem devolver `HTTP/2 200`, ou 302 para a tela de login):
```bash
for h in stats listmonk newsletter datasets; do printf '%s: ' $h; curl -sI https://$h.colab.meme | head -1; done
```

**Se der erro:**
- `1033` ou `502`: a rota aponta para uma origem errada (compare `host:porta` com a rota original) ou o `cloudflared` está parado.
- `404` ou página de outro site: faltou o **HTTP Host Header**.
- Erro de certificado: a origem é HTTPS, então ajuste o *Origin Server Name* ou ative *No TLS Verify*.
- `1000`/`1014`: o DNS tem um registro antigo com o mesmo nome. Apague e salve a rota de novo.

---

## 2. Plausible

1. Em `plausible.colab.meme`, vá em **Sites → + Add a website** e cadastre **`colab.meme`**. Um único site cobre o domínio inteiro, incluindo `colab.meme/museudememes`. O dashboard filtra por página (`/museudememes/**`) para mostrar o museu separado.
2. **#MUSEUdeMEMES:** o snippet já foi adicionado ao `_layouts/default.html` deste repositório (só em produção).
3. **Site raiz `colab.meme`** (repositório `coLAB-UFF/colab-uff.github.io`, não este): cole no `<head>` de `_layouts/default.html`:
   ```html
   <script defer data-domain="colab.meme" src="https://plausible.colab.meme/js/script.js"></script>
   ```
4. **Outros sites do ecossistema:** cadastre cada domínio no Plausible, instale o mesmo snippet com o `data-domain` correspondente e acrescente um objeto em `PLAUSIBLE_TARGETS` no `worker/wrangler.toml`:
   ```json
   {"label":"Análise","site_id":"analise.colab.meme"}
   ```
5. **Chave da API:** *Settings → API Keys → New API Key* (tipo **Stats API**). Guarde para o passo 4.

---

## 3. Conta de serviço Google (contagem do mailing)

1. [console.cloud.google.com](https://console.cloud.google.com) → crie ou escolha um projeto → **APIs e serviços → Ativar APIs → Google Sheets API**.
2. **IAM e administrador → Contas de serviço → Criar**. Nome sugerido: `dash-leitor-planilhas`. Não precisa de papel no projeto.
3. Abra a conta criada → **Chaves → Adicionar chave → JSON**. Um arquivo é baixado.
4. Copie o `client_email` do JSON (`…@….iam.gserviceaccount.com`) e **compartilhe a planilha do mailing com esse endereço, como Leitor**.
5. No `worker/wrangler.toml`, ajuste:
   - `SHEET_MAILING_ID`: o trecho entre `/d/` e `/edit` da URL da planilha.
   - `SHEET_MAILING_RANGE`: a coluna dos e-mails, por exemplo `Inscritos!A:A` (nome da aba, se não for a primeira).
   - `SHEET_MAILING_HEADER_ROWS`: quantas linhas de cabeçalho descontar (padrão `1`).

---

## 4. Worker `colab-dash-api`

```bash
cd worker
npm install
npx wrangler login
npx wrangler kv namespace create STATUS        # copie o "id" e cole em wrangler.toml
npx wrangler secret put PLAUSIBLE_API_KEY      # cole a chave do passo 2
npx wrangler secret put GOOGLE_SA_JSON < ~/Downloads/chave-da-conta-de-servico.json
npx wrangler deploy
```

O `deploy` imprime a URL do Worker (`https://colab-dash-api.<seu-subdominio>.workers.dev`). Se preferir um endereço próprio, use *Workers & Pages → colab-dash-api → Settings → Domains & Routes → Add → Custom domain*, por exemplo `api.colab.meme`.

Cole a URL em **`admin-app/public/config.json`** (campo `apiBase`) e faça commit.

O cron de status começa a rodar sozinho, a cada 3 minutos. Para forçar a primeira leitura, abra o dashboard (a rota `/status` roda uma checagem quando o KV está vazio).

**Verificação:**
```bash
curl https://colab-dash-api.<subdominio>.workers.dev/health      # {"ok":true}
curl -i https://colab-dash-api.<subdominio>.workers.dev/status   # 401: exige login (correto)
```

---

## 5. Token (PAT) e e-mails autorizados

**Criar o PAT** (cada pessoa gera o seu):

1. <https://github.com/settings/personal-access-tokens/new>
2. **Resource owner:** `coLAB-UFF`. Se não aparecer, um dono da organização precisa liberar tokens *fine-grained* em *Organization settings → Personal access tokens*. Como alternativa, use um token clássico com o escopo `repo`.
3. **Repository access → Only select repositories → `museudememes`.**
4. **Permissions → Repository permissions → Contents: Read and write.**

**Autorizar um e-mail:** adicione o hash SHA-256 (em minúsculas) em `_data/admins.yml`:

```bash
printf '%s' "email@exemplo.com" | shasum -a 256
```

Seu e-mail de conta já foi incluído na lista inicial. O repositório é público, por isso só os hashes ficam versionados, nunca os endereços.

---

## 6. Publicar

```bash
git add -A && git commit -m "Área restrita: dashboard, Worker e coleções" && git push origin master
```

O workflow `deploy.yml` agora também compila o `admin-app` e o publica em `/museudememes/admin/`. O Sveltia fica em `/museudememes/admin/editor/`.

---

## 7. Checklist final

- [ ] `https://colab.meme/museudememes/admin/` mostra a tela de login.
- [ ] Entrar com e-mail autorizado e PAT leva ao dashboard.
- [ ] Os 6 contadores do site aparecem (verbetes, ensaios, exposições, equipe, thesaurus, leituras).
- [ ] Referências, Clipping, Mailing e Datasets aparecem (se algum mostrar erro, passe o mouse sobre o cartão para ver a causa).
- [ ] Estatísticas mostra `colab.meme` e `#MUSEUdeMEMES` (os dados do Plausible começam a acumular depois do snippet).
- [ ] Status lista os 14 serviços (os aliases só ficam verdes depois do passo 1).
- [ ] Clicar em "Verbetes" na sidebar abre o editor **já autenticado**. Se pedir login, use "Entrar Usando Token de Acesso" e avise-me: o formato da sessão do Sveltia é interno e foi validado apenas até a chamada ao GitHub, não com um PAT real.
- [ ] O botão "← Dashboard" volta ao painel.
- [ ] "Leituras" no editor lista as 4 leituras, e a home (`/museudememes/`) mostra os 3 cards a partir delas.

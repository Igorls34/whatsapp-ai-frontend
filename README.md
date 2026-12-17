# whatsapp-ai-frontend

Frontend estático (chat web + painel admin) do WhatsApp AI Agent.

## Estrutura

- `web/` — chat público
- `admin/` — painel administrativo
- `config.js` — define `API_BASE` e reescreve `fetch('/api/...')`
- `api-base.js` — valor padrão para desenvolvimento; o build do Netlify gera outro em `dist/`
- `netlify.toml` — configuração de build/deploy no Netlify
- `scripts/build.mjs` — monta `dist/` com os arquivos públicos

## Deploy no Netlify

1. Conecte este repo ao Netlify.
2. O `netlify.toml` já define:
   - comando: `node scripts/build.mjs`
   - publish: `dist`
   - `API_BASE` com a URL pública do ngrok.
3. Se a URL do ngrok mudar, altere em:
   `Netlify > Site settings > Environment variables > API_BASE`.
4. Publique. Um único site serve:

```text
/        -> chat (mesma página de /web/)
/web/    -> chat
/admin/  -> painel
/qr/     -> QR do WhatsApp
```

## Como a chamada chega no backend

```text
Navegador (Netlify)
  -> fetch https://<ngrok>/api/...
  -> ngrok http 8080
  -> nginx 127.0.0.1:8080 (gateway)
  -> backend Node 127.0.0.1:4000
```

As rotas nginx `/api/` e `/qr.png` são instaladas no servidor pelo repo
do backend:

```bash
cd ~/apps/whatsapp-ai-agent
bash deploy/install-nginx-route.sh
```

Elas exigem `sudo` para alterar `/etc/nginx/sites-available/thessara-gateway.conf`.

## Sobre o aviso do ngrok free

O domínio `*.ngrok-free.dev` mostra um interstitial para navegadores. O
`config.js` envia automaticamente o header `ngrok-skip-browser-warning: true`
quando `API_BASE` é um domínio ngrok. O backend já aceita esse header no CORS.

## Servir localmente

```bash
npx serve .
```

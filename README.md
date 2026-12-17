# whatsapp-ai-frontend

Frontend estático (chat web + painel admin) do WhatsApp AI Agent.

## Estrutura

- `web/` — chat público
- `admin/` — painel administrativo
- `config.js` — define `API_BASE` e reescreve `fetch('/api/...')`
- `api-base.js` — valor padrão para desenvolvimento; o build do Netlify gera outro em `dist/`
- `netlify.toml` — configuração de build/deploy no Netlify
- `scripts/build.mjs` — monta `dist/` com os arquivos públicos
- `deploy/nginx-whatsapp-ai.conf` — rotas nginx para o gateway do ngrok
- `deploy/install-nginx-route.sh` — instala essas rotas no homesrv

## Deploy no Netlify

1. Conecte este repo ao Netlify.
2. O `netlify.toml` já define:
   - comando: `node scripts/build.mjs`
   - publish: `dist`
   - `API_BASE` com a URL pública do ngrok.
3. Se a URL do ngrok mudar, altere em:
   `Netlify > Site settings > Environment variables > API_BASE`.
4. Publique. O build gera `dist/api-base.js` com `window.API_BASE="..."`.

### Como a chamada chega no backend

```text
Navegador (Netlify)
  -> fetch https://<ngrok>/api/...
  -> ngrok http 8080
  -> nginx 127.0.0.1:8080 (gateway)
  -> backend Node 127.0.0.1:4000
```

O gateway precisa das rotas `/api/`, `/qr` e `/qr.png`, que hoje ainda não
existem. Instale no servidor:

```bash
cd ~/apps/whatsapp-ai-frontend
git pull --ff-only
bash deploy/install-nginx-route.sh
```

O script faz backup do conf, valida com `nginx -t` e recarrega o nginx.

### Sobre o aviso do ngrok free

O domínio `*.ngrok-free.dev` mostra um interstitial para navegadores. O
`config.js` envia automaticamente o header `ngrok-skip-browser-warning: true`
quando `API_BASE` é um domínio ngrok. O backend já aceita esse header no CORS.

## Servir localmente / no próprio servidor

```bash
npx serve .
```

Quando servido na porta `4200` (serviço `whatsapp-ai-frontend` no homesrv), o
`config.js` aponta sozinho para `http://<host>:4000`.

## Configuração alternativa

Você também pode definir a API sem rebuild:

```html
<script>window.API_BASE='https://seu-backend.exemplo.com'</script>
<script src="/config.js"></script>
```

Ou no console: `localStorage.setItem('API_BASE','https://...')`.

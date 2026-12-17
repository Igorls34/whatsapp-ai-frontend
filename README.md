# whatsapp-ai-frontend

Frontend estático (chat web + painel admin) do WhatsApp AI Agent.

## Estrutura
- `web/` chat público
- `admin/` painel administrativo
- `config.js` define `API_BASE` (backend) para consumir a API

## Configuração
Por padrão consome a mesma origem (`/api...`). Para apontar para outro backend, defina antes do `config.js`:
```html
<script>window.API_BASE='https://seu-backend.exemplo.com'</script>
<script src="/config.js"></script>
```
Ou no console: `localStorage.setItem('API_BASE','https://...')`.

## Servir localmente
```bash
npx serve .
```

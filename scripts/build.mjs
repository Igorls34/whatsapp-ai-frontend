import { mkdirSync, cpSync, writeFileSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'dist');

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

for (const arquivo of ['index.html', 'config.js']) {
  cpSync(path.join(root, arquivo), path.join(out, arquivo));
}
for (const diretorio of ['web', 'admin', 'qr']) {
  cpSync(path.join(root, diretorio), path.join(out, diretorio), { recursive: true });
}

// Compatibilidade: admin/index.html referencia /vendor/bootstrap.min.css (raiz).
cpSync(path.join(root, 'admin', 'vendor'), path.join(out, 'vendor'), { recursive: true });

// A raiz do site abre o chat; /web/ continua disponível como alias.
cpSync(path.join(root, 'web', 'index.html'), path.join(out, 'index.html'));

const apiBase = String(process.env.API_BASE || '').trim().replace(/\/+$/, '');
writeFileSync(
  path.join(out, 'api-base.js'),
  `window.API_BASE=${JSON.stringify(apiBase)};\n`,
  'utf8'
);

console.log(`[build] dist/ pronto. API_BASE=${apiBase || '(mesma origem)'}`);

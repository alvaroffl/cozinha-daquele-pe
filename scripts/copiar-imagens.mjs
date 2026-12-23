// Copia as fotos tratadas de imagens-site/ para public/img/, onde o Next.js as serve.
// Roda sozinho antes de `npm run dev` e de `npm run build`.
import { cpSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');

for (const pasta of ['produtos', 'processo']) {
  const origem = join(raiz, 'imagens-site', pasta);
  if (existsSync(origem)) {
    cpSync(origem, join(raiz, 'public', 'img', pasta), { recursive: true });
  }
}

// Regenera binarios a partir de assets-b64/ antes do build.
// A fotografia aprovada do hero tambem e regenerada a partir de assets-b64/.
// Motivo: binarios enviados pelo conector GitHub chegam como texto Base64
// literal e corrompem (ex.: PDF a comecar por JVBER em vez de %PDF-),
// o que fazia o verify-production-assets.mjs rejeitar o deploy no Cloudflare.
// Fonte dos CVs: scripts/generate_cvs.py; depois de regenerar, atualizar os .b64.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';

const assets = [
  ['assets-b64/portrait-480.webp.b64', 'public/portrait-480-ab045874.webp'],
  ['assets-b64/portrait-640.webp.b64', 'public/portrait-640-199a5e4c.webp'],
  ['assets-b64/portrait-960.webp.b64', 'public/portrait-960-51c50c6f.webp'],
  ['assets-b64/cv-leonardo-alves-pt.pdf.b64', 'public/cv-leonardo-alves-pt.pdf'],
  ['assets-b64/cv-leonardo-alves-en.pdf.b64', 'public/cv-leonardo-alves-en.pdf'],
  ['assets-b64/painel-meteo.png.b64', 'public/screenshots/painel-meteo.png'],
  ['assets-b64/painel-meteo-en.png.b64', 'public/screenshots/painel-meteo-en.png'],
  ['assets-b64/conversor-moeda.png.b64', 'public/screenshots/conversor-moeda.png'],
  ['assets-b64/conversor-moeda-en.png.b64', 'public/screenshots/conversor-moeda-en.png'],
  ['assets-b64/gerador-palavras-passe.png.b64', 'public/screenshots/gerador-palavras-passe.png'],
  ['assets-b64/gerador-palavras-passe-en.png.b64', 'public/screenshots/gerador-palavras-passe-en.png'],
  ['assets-b64/temporizador-estudo.png.b64', 'public/screenshots/temporizador-estudo.png'],
  ['assets-b64/temporizador-estudo-en.png.b64', 'public/screenshots/temporizador-estudo-en.png'],
  ['assets-b64/todo-app.png.b64', 'public/screenshots/todo-app.png'],
  ['assets-b64/todo-app-en.png.b64', 'public/screenshots/todo-app-en.png'],
];

for (const [src, dest] of assets) {
  const b64 = readFileSync(resolve(src), 'utf8').replace(/\s+/g, '');
  const buf = Buffer.from(b64, 'base64');
  mkdirSync(dirname(resolve(dest)), { recursive: true });
  writeFileSync(resolve(dest), buf);
  console.log(`gerar-assets: ${dest} (${buf.length} bytes)`);
}

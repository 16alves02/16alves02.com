// Verifica os CVs publicados: 1 pagina, texto obrigatorio e proibido,
// e igualdade entre public/*.pdf e assets-b64/*.b64 (fonte do build).
// Sem dependencias: extrai texto dos streams FlateDecode com zlib.
import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';

function ascii85Decode(str) {
  const s = str.replace(/\s+/g, '').replace(/^<~/, '').replace(/~>$/, '');
  const bytes = [];
  let group = [];
  for (const ch of s) {
    if (ch === 'z' && group.length === 0) { bytes.push(0, 0, 0, 0); continue; }
    group.push(ch.charCodeAt(0) - 33);
    if (group.length === 5) {
      let v = 0; for (const g of group) v = v * 85 + g;
      bytes.push((v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255);
      group = [];
    }
  }
  if (group.length) {
    const n = group.length;
    while (group.length < 5) group.push(84);
    let v = 0; for (const g of group) v = v * 85 + g;
    const all = [(v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255];
    bytes.push(...all.slice(0, n - 1));
  }
  return Buffer.from(bytes);
}

function pdfText(buf) {
  const raw = buf.toString('latin1');
  let out = '';
  let pos = 0;
  while (true) {
    const start = raw.indexOf('stream\n', pos);
    if (start < 0) break;
    const end = raw.indexOf('endstream', start);
    if (end < 0) break;
    const seg = raw.slice(start + 7, end).trim();
    pos = end + 9;
    let data;
    try { data = inflateSync(ascii85Decode(seg)).toString('latin1'); }
    catch { try { data = inflateSync(Buffer.from(seg, 'latin1')).toString('latin1'); } catch { continue; } }
    // strings literais ( ... ) Tj e arrays [ (...) ] TJ
    const sre = /\(((?:\\.|[^\\()])*)\)\s*(?:Tj|TJ|'|")/g;
    let s;
    while ((s = sre.exec(data))) {
      out += s[1].replace(/\\([0-7]{1,3})/g, (_, o) => String.fromCharCode(parseInt(o, 8)))
                  .replace(/\\(.)/g, '$1') + ' ';
    }
    const are = /\[((?:\(((?:\\.|[^\\()])*)\)|-?\d+\.?\d*|\s)+)\]\s*TJ/g;
    while ((s = are.exec(data))) {
      const parts = [...s[1].matchAll(/\(((?:\\.|[^\\()])*)\)/g)].map(x => x[1]);
      out += parts.join('').replace(/\\([0-7]{1,3})/g, (_, o) => String.fromCharCode(parseInt(o, 8)))
                            .replace(/\\(.)/g, '$1') + ' ';
    }
  }
  return out.replace(/\s+/g, ' ');
}

const checks = [
  { lang: 'pt', required: ['DESENVOLVIMENTO DE SOFTWARE', '680 horas', 'fevereiro de 2027', '15 km', '16alves02.pages.dev', 'CTeSP'],
    forbidden: ['Nova Imagem', 'Website para cliente', 'ALV16', 'Engenharia de Software', '>16alves02.com'] },
  { lang: 'en', required: ['SOFTWARE DEVELOPMENT STUDENT', '680 hours', 'February 2027', '15 km', '16alves02.pages.dev', 'CTeSP'],
    forbidden: ['Nova Imagem', 'client website', 'ALV16', 'Software Engineering Student', 'GitHub pessoal'] },
];

let failed = 0;
for (const c of checks) {
  const pub = readFileSync(`public/cv-leonardo-alves-${c.lang}.pdf`);
  const b64 = Buffer.from(readFileSync(`assets-b64/cv-leonardo-alves-${c.lang}.pdf.b64`, 'utf8').replace(/\s+/g, ''), 'base64');
  const errors = [];
  if (!pub.subarray(0, 5).equals(Buffer.from('%PDF-'))) errors.push('public nao e PDF real');
  if (!pub.equals(b64)) errors.push('public difere de assets-b64');
  const pages = (pub.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
  if (pages !== 1) errors.push(`paginas=${pages}, esperado 1`);
  const text = pdfText(pub);
  for (const r of c.required) if (!text.includes(r)) errors.push(`falta: ${r}`);
  for (const f of c.forbidden) if (text.toLowerCase().includes(f.toLowerCase())) errors.push(`proibido presente: ${f}`);
  if (errors.length) { failed++; console.error(`verify-cvs ${c.lang}: FAIL ${errors.join('; ')}`); }
  else console.log(`verify-cvs ${c.lang}: OK 1 pagina, ${pub.length} bytes, texto verificado`);
}
process.exit(failed ? 1 : 0);

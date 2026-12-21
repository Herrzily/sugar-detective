import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = new Set(process.argv.slice(2));
const withFonts = !args.has('--no-fonts');
const readText = async (rel) => (await fs.readFile(path.join(root, rel), 'utf8')).replace(/^\uFEFF/, '');
const readBuf = (rel) => fs.readFile(path.join(root, rel));

function inject(html, marker, value) {
  if (!html.includes(marker)) throw new Error(`Missing marker: ${marker}`);
  return html.replace(marker, () => value);
}

const [template, css, sprites, app, qrlib, poster, publicUrlRaw] = await Promise.all([
  readText('src/template.html'),
  readText('src/styles.css'),
  readText('src/sprites.js'),
  readText('src/app.js'),
  readText('src/qrcode.js'),
  readBuf('assets/poster-crop.jpg'),
  readText('PUBLIC_URL.txt').catch(() => 'https://herrzily.github.io/sugar-detective/'),
]);
const publicUrl = publicUrlRaw.trim().replace(/\/?$/, '/');

let html = template;
html = inject(html, '<!--__FONTS__-->', '<!--__FONTS__-->');
html = inject(html, '/*__STYLES__*/', css);
html = inject(html, '/*__QR_LIB__*/', qrlib);
html = inject(html, '/*__APP_JS__*/', sprites + '\n' + app);
html = inject(html, '__POSTER_SRC__', 'data:image/jpeg;base64,' + poster.toString('base64'));
html = inject(html, '__PUBLIC_URL__', publicUrl);

/* ---------- font subsetting ---------- */
async function fetchFontRules(family, spec, chars, cache) {
  const key = family + '|' + spec + '|' + chars;
  const hash = crypto.createHash('sha1').update(key).digest('hex');
  if (cache.entries[hash]) return { rules: cache.entries[hash], cached: true, bytes: 0 };

  const params = new URLSearchParams();
  params.set('family', `${family}:${spec}`);
  params.set('display', 'swap');
  params.set('text', chars);
  const url = 'https://fonts.googleapis.com/css2?' + params.toString();
  const response = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      'Accept': 'text/css,*/*;q=0.1'
    }
  });
  if (!response.ok) throw new Error(`Google Fonts CSS ${response.status} for ${family}`);
  const cssText = await response.text();
  if (!cssText.includes('@font-face')) throw new Error(`Google Fonts CSS had no @font-face for ${family}`);
  const blocks = cssText.match(/@font-face\s*\{[^}]*\}/g) || [];
  const rules = [];
  let bytes = 0;
  for (const block of blocks) {
    const match = block.match(/url\((https:\/\/[^)]+)\)\s*format\('woff2'\)/);
    if (!match) continue;
    let fontRes = await fetch(match[1], {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36' }
    });
    if (!fontRes.ok) throw new Error(`Font file ${fontRes.status} for ${family}`);
    const fontBuf = Buffer.from(await fontRes.arrayBuffer());
    bytes += fontBuf.length;
    const dataUri = 'data:font/woff2;base64,' + fontBuf.toString('base64');
    rules.push(block.replace(match[1], dataUri));
  }
  if (!rules.length) throw new Error(`No woff2 rules for ${family}`);
  cache.entries[hash] = rules.join('\n');
  cache.dirty = true;
  return { rules: cache.entries[hash], cached: false, bytes };
}

async function embedFonts() {
  const cachePath = path.join(root, 'assets', '.font-cache.json');
  let cache = { entries: {} };
  try {
    cache = JSON.parse(await fs.readFile(cachePath, 'utf8'));
    if (!cache.entries) cache.entries = {};
  } catch { /* first build */ }

  const codePoints = new Set();
  for (const ch of html) {
    const cp = ch.codePointAt(0);
    if (cp >= 0x20 && cp !== 0x7f && cp !== 0xfeff) codePoints.add(ch);
  }
  const allChars = Array.from(codePoints).sort().join('');
  const CHUNK = 220;
  const chunks = [];
  let current = '';
  for (const ch of allChars) {
    if (current.length >= CHUNK) { chunks.push(current); current = ''; }
    current += ch;
  }
  if (current) chunks.push(current);

  const families = [
    ['Noto Serif SC', 'wght@400..900'],
    ['Noto Sans SC', 'wght@400..800']
  ];
  const styleParts = [];
  let totalBytes = 0;
  for (const [family, spec] of families) {
    for (const chunk of chunks) {
      const result = await fetchFontRules(family, spec, chunk, cache);
      totalBytes += result.bytes;
      styleParts.push(result.rules);
    }
  }
  if (cache.dirty) {
    delete cache.dirty;
    await fs.writeFile(cachePath, JSON.stringify(cache), 'utf8');
  }
  const style = '<style data-sd-fonts="Noto Serif SC, Noto Sans SC">\n/* Noto Serif SC & Noto Sans SC: SIL Open Font License 1.1. Subset and embedded for offline use. */\n' + styleParts.join('\n') + '\n</style>';
  return { style, totalBytes, chunks: chunks.length };
}

let fontReport = null;
if (withFonts) {
  try {
    const font = await embedFonts();
    html = inject(html, '<!--__FONTS__-->', font.style);
    fontReport = `embedded fonts (${font.chunks} chunks, downloaded ${(font.totalBytes / 1024).toFixed(0)} KB)`;
  } catch (error) {
    console.warn('[fonts] embedding failed, falling back to system fonts:', error.message);
    html = inject(html, '<!--__FONTS__-->', '');
  }
} else {
  html = inject(html, '<!--__FONTS__-->', '');
}

await fs.writeFile(path.join(root, 'index.html'), html, 'utf8');
console.log(`built index.html — ${(Buffer.byteLength(html) / 1024).toFixed(0)} KB${fontReport ? ', ' + fontReport : ''}`);
console.log(`public url in QR fallback: ${publicUrl}`);

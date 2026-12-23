import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const fileArg = process.argv[2] || 'handbook.html';
const description = process.argv[3] || '《血糖探案》互动游戏配套题解手册：6 条线索、15-15 原则、12 道糖尿病低血糖科普题与解析。';
const file = path.resolve(root, fileArg);
let html = await fs.readFile(file, 'utf8');

const favicon = `<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='6' fill='%23a02f24'/%3E%3Ctext x='32' y='46' font-family='serif' font-size='40' font-weight='900' text-anchor='middle' fill='%23f4e7cf'%3E探%3C/text%3E%3C/svg%3E">`;
if (!html.includes('rel="icon"')) {
  html = html.replace('</head>', favicon + '\n</head>');
}
if (!html.includes('name="description"')) {
  const desc = `<meta name="description" content="${description}">`;
  html = html.replace('</title>', '</title>\n' + desc);
}
await fs.writeFile(file, html, 'utf8');
console.log(`${fileArg} postprocess done`);

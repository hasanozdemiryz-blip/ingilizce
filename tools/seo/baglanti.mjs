// Ic baglanti denetimi: uretilmis site klasorundeki her .html'deki href="/..."
// hedefinin klasorde var olup olmadigini kontrol eder. /ingilizce/ (platform) atlanir.
//
//   node tools/seo/baglanti.mjs <site klasoru>
import fs from 'node:fs';
import path from 'node:path';

const kok = path.resolve(process.argv[2] || '../hasanozdemiryz-blip.github.io');
const html = [];
(function gez(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (e.name === '.git' || e.name === 'ingilizce' || e.name === 'node_modules') continue;
    const p = path.join(d, e.name);
    if (e.isDirectory()) gez(p);
    else if (e.name.endsWith('.html')) html.push(p);
  }
})(kok);

const var_ = (u) => {
  const yol = decodeURIComponent(u.split(/[?#]/)[0]);
  const p = path.join(kok, yol);
  return fs.existsSync(p) && (fs.statSync(p).isFile() || fs.existsSync(path.join(p, 'index.html')));
};

let toplam = 0;
const kirik = new Map();
for (const f of html) {
  const s = fs.readFileSync(f, 'utf8');
  for (const m of s.matchAll(/\b(?:href|src)="(\/[^"]*)"/g)) {
    const u = m[1].replace(/&amp;/g, '&');
    if (u.startsWith('/ingilizce/') || u.startsWith('//')) continue;
    toplam++;
    if (!var_(u)) {
      const sayfa = '/' + path.relative(kok, f).replace(/\\/g, '/').replace(/index\.html$/, '');
      if (!kirik.has(u)) kirik.set(u, new Set());
      kirik.get(u).add(sayfa);
    }
  }
}
console.log(`${html.length} sayfa, ${toplam} iç bağlantı, kırık hedef ${kirik.size}`);
for (const [u, s] of kirik) console.log(`  ${u}  ←  ${[...s].slice(0, 5).join(', ')}${s.size > 5 ? ` (+${s.size - 5})` : ''}`);
process.exitCode = kirik.size ? 1 : 0;

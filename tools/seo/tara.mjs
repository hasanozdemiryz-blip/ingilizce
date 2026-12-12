// SEO taramasi: uretilmis site klasorundeki her index.html icin
// baslik, aciklama, H1 sayisi, canonical, robots, JSON-LD turleri,
// kelime sayisi, alt'siz gorseller. Agdan degil, klasorden okur.
//
//   node tools/seo/tara.mjs ../hasanozdemiryz-blip.github.io > seo/veri/<tarih>/tarama.md
import fs from 'node:fs';
import path from 'node:path';

const kok = path.resolve(process.argv[2] || '../hasanozdemiryz-blip.github.io');
const ALAN = 'https://hafizada.com';
const ATLA = new Set(['varliklar', 'ingilizce', 'node_modules', '.git']);

function dosyalar(d, yol = '') {
  const out = [];
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (e.isDirectory()) {
      if (!ATLA.has(e.name)) out.push(...dosyalar(path.join(d, e.name), `${yol}/${e.name}`));
    } else if (e.name === 'index.html') out.push({ dosya: path.join(d, e.name), url: `${yol}/` });
  }
  return out;
}

const ac = (s) =>
  s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const meta = (h, ad) => {
  const m = h.match(new RegExp(`<meta[^>]+name="${ad}"[^>]*content="([^"]*)"`, 'i'));
  return m ? ac(m[1]) : '';
};

const satirlar = [];
for (const { dosya, url } of dosyalar(kok)) {
  const h = fs.readFileSync(dosya, 'utf8');
  if (/http-equiv="refresh"/i.test(h)) continue; // yonlendirme kabugu
  const baslik = ac((h.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || '').trim();
  const aciklama = meta(h, 'description');
  const robots = meta(h, 'robots');
  const canon = (h.match(/<link[^>]+rel="canonical"[^>]*href="([^"]*)"/i) || [])[1] || '';
  const h1 = (h.match(/<h1[\s>]/gi) || []).length;
  const ld = [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)]
    .flatMap((m) => {
      try {
        const j = JSON.parse(m[1]);
        const liste = j['@graph'] || (Array.isArray(j) ? j : [j]);
        return liste.map((x) => x['@type']);
      } catch {
        return ['HATALI'];
      }
    })
    .flat();
  const govde = (h.match(/<main[\s\S]*?<\/main>/i) || [h])[0]
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');
  const kelime = ac(govde).split(/\s+/).filter((w) => /\p{L}/u.test(w)).length;
  const altsiz = [...h.matchAll(/<img\b[^>]*>/gi)].filter((m) => !/\balt=/i.test(m[0])).length;
  const sorun = [];
  if (baslik.length > 60) sorun.push(`başlık ${baslik.length}`);
  if (!aciklama) sorun.push('açıklama yok');
  else if (aciklama.length > 155) sorun.push(`açıklama ${aciklama.length}`);
  if (h1 !== 1) sorun.push(`H1=${h1}`);
  if (!robots.includes('noindex') && canon !== ALAN + url) sorun.push('canonical');
  if (altsiz) sorun.push(`alt'sız ${altsiz}`);
  if (!robots.includes('noindex') && kelime < 300) sorun.push('ince');
  satirlar.push({ url, baslik, bu: baslik.length, au: aciklama.length, h1, robots, ld: [...new Set(ld)].join(' '), kelime, sorun: sorun.join(', ') });
}

satirlar.sort((a, b) => a.url.localeCompare(b.url));
const sorunlu = satirlar.filter((s) => s.sorun);
console.log(`# Site taraması (${new Date().toISOString().slice(0, 10)})\n`);
console.log(`Klasör: \`${path.basename(kok)}\` · ${satirlar.length} sayfa · sorunlu ${sorunlu.length}`);
console.log('Ölçüler: başlık ≤ 60, açıklama ≤ 155, tek H1, canonical = kendi adresi, dizindeki sayfada ≥ 300 kelime ("ince").\n');
console.log('| Sayfa | Başlık | B | A | H1 | Kelime | JSON-LD | robots | Sorun |');
console.log('|---|---|---|---|---|---|---|---|---|');
for (const s of satirlar)
  console.log(`| ${s.url} | ${s.baslik.replace(/\|/g, '/')} | ${s.bu} | ${s.au} | ${s.h1} | ${s.kelime} | ${s.ld} | ${s.robots} | ${s.sorun} |`);

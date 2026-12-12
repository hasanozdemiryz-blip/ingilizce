// Iki Search Console donemini karsilastirir (sorgular.csv / sayfalar.csv).
//
//   node tools/seo/karsilastir.mjs seo/veri/2026-12-baslangic seo/veri/2027-01
//
// Cikti: markdown. Toplamlar + en cok kazanan / kaybeden sayfa ve sorgular
// + yeni gorunen sorgular. Not: donem uzunluklari farkliysa (3 ay / 28 gun)
// mutlak sayilari degil siralari ve TO'yu karsilastir.
import fs from 'node:fs';
import path from 'node:path';

const [eskiK, yeniK] = process.argv.slice(2);
if (!eskiK || !yeniK) {
  console.error('kullanim: node tools/seo/karsilastir.mjs <eski klasor> <yeni klasor>');
  process.exit(1);
}

function csv(dosya) {
  if (!fs.existsSync(dosya)) return new Map();
  const [, ...sat] = fs.readFileSync(dosya, 'utf8').trim().split('\n');
  const m = new Map();
  for (const l of sat) {
    const r = l.match(/^("(?:[^"]|"")*"|[^,]*),(\d+),(\d+),([\d.]+),([\d.]+)$/);
    if (!r) continue;
    const ad = r[1].startsWith('"') ? r[1].slice(1, -1).replace(/""/g, '"') : r[1];
    m.set(ad, { t: +r[2], g: +r[3], sira: +r[5] });
  }
  return m;
}

const fmt = (n) => (n > 0 ? `+${n}` : `${n}`);
const top = (m) => [...m.values()].reduce((a, v) => ({ t: a.t + v.t, g: a.g + v.g }), { t: 0, g: 0 });

console.log(`# Karşılaştırma: ${path.basename(eskiK)} → ${path.basename(yeniK)}\n`);
for (const tur of ['sayfalar', 'sorgular']) {
  const a = csv(path.join(eskiK, `${tur}.csv`));
  const b = csv(path.join(yeniK, `${tur}.csv`));
  const ta = top(a);
  const tb = top(b);
  console.log(`## ${tur}\n`);
  console.log(`Toplam (satır toplamı): tıklama ${ta.t} → ${tb.t}, gösterim ${ta.g} → ${tb.g}\n`);
  const anahtar = new Set([...a.keys(), ...b.keys()]);
  const fark = [...anahtar].map((k) => {
    const x = a.get(k) || { t: 0, g: 0, sira: 0 };
    const y = b.get(k) || { t: 0, g: 0, sira: 0 };
    return { k, x, y, dt: y.t - x.t, dg: y.g - x.g, ds: x.sira && y.sira ? +(x.sira - y.sira).toFixed(1) : null };
  });
  const tablo = (baslik, liste) => {
    if (!liste.length) return;
    console.log(`### ${baslik}\n\n| ${tur === 'sayfalar' ? 'Sayfa' : 'Sorgu'} | Tıklama | Gösterim | Sıra (eski → yeni) |\n|---|---|---|---|`);
    for (const f of liste)
      console.log(`| ${f.k.replace('https://hafizada.com', '')} | ${f.x.t} → ${f.y.t} (${fmt(f.dt)}) | ${f.x.g} → ${f.y.g} (${fmt(f.dg)}) | ${f.x.sira || '–'} → ${f.y.sira || '–'} |`);
    console.log('');
  };
  tablo('Tıklama kazananlar', fark.filter((f) => f.dt > 0).sort((p, q) => q.dt - p.dt).slice(0, 15));
  tablo('Sırası en çok yükselenler (iki dönemde de var)', fark.filter((f) => f.ds > 0).sort((p, q) => q.ds - p.ds).slice(0, 15));
  tablo('Sırası en çok düşenler', fark.filter((f) => f.ds < 0).sort((p, q) => p.ds - q.ds).slice(0, 10));
  tablo('Yeni görünenler', fark.filter((f) => !a.has(f.k)).sort((p, q) => q.y.g - p.y.g).slice(0, 20));
}

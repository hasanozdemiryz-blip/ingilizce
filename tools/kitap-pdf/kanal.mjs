// KANAL BOLUMU: hazir kitapciklari toplar, /kanal/ ana sayfasini yazar. Diger sistemden bagimsiz.
//   node tools/kitap-pdf/hediye.mjs ; node tools/kitap-pdf/hediye.mjs 2026-12-26 ; node tools/kitap-pdf/kanal.mjs [hedef site klasoru]
// Hedefsiz: kitap-cikti/kanal-site/. site.mjs'nin URETILEN listesinde olmadigi icin site uretimi /kanal/'i silmez.
import fs from 'node:fs';
import path from 'node:path';
const KOK = path.resolve(import.meta.dirname, '../..'), C = path.join(KOK, 'kitap-cikti');
const K = path.join(process.argv[2] ?? path.join(C, 'kanal-site'), 'kanal');
fs.mkdirSync(K, { recursive: true });
const AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const gun = (t, e = 0) => { const d = new Date(Date.parse(t) + e * 864e5); return `${d.getUTCDate()} ${AY[d.getUTCMonth()]}`; };
const kopya = (a, b) => fs.cpSync(a, path.join(K, b), { recursive: true });
kopya(path.join(C, 'hediye/web'), '50-kelime');
fs.copyFileSync(path.join(import.meta.dirname, 'olcum.js'), path.join(K, 'olcum.js'));
const KANAL = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, 'kanal.json'), 'utf8')).baglanti;
const h = path.join(C, 'haftalik');
for (const t of fs.existsSync(h) ? fs.readdirSync(h) : []) kopya(path.join(h, t, 'web'), t);
const haftalar = fs.readdirSync(K).filter((x) => /^\d{4}-\d\d-\d\d$/.test(x)).sort().reverse();
const kart = (t) => {
  const s = fs.readFileSync(path.join(K, t, 'index.html'), 'utf8');
  const en = [...s.matchAll(/<em lang="en">([^<]+)</g)].map((m) => m[1]);
  const im = en.slice(0, 1).concat(en.slice(4, 5), en.slice(10, 11)).map((e) => `<img src="${t}/resim/${e}.webp" alt="" loading="lazy">`).join('');
  return `<a class="k" href="${t}/"><div class="im">${im}</div><b>${gun(t)} - ${gun(t, 6)}</b><p>${en.join(', ')}</p><span class="et">Kitapçık${s.includes('<audio') ? ' · Sesli ders' : ''} · Mini sınav</span></a>`;
};
const ACK = 'Ücretsiz İngilizce kitapçıkları, sesli dersler ve mini sınavlar.';
fs.writeFileSync(path.join(K, 'index.html'), `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Yayın kanalı dersleri | Hafızada İngilizce</title><meta name="description" content="${ACK}"><link rel="canonical" href="https://hafizada.com/kanal/"><meta property="og:title" content="Hafızada İngilizce · Ücretsiz dersler"><meta property="og:description" content="${ACK}"><meta property="og:image" content="https://hafizada.com/kanal/50-kelime/paylas.jpg"><meta property="og:url" content="https://hafizada.com/kanal/"><meta name="theme-color" content="#1B2744"><link rel="icon" href="/favicon.ico">
<style>@font-face{font-family:P;src:url(50-kelime/font/Poppins-SemiBold.ttf);font-weight:600;font-display:swap}@font-face{font-family:P;src:url(50-kelime/font/Poppins-ExtraBold.ttf);font-weight:800;font-display:swap}*{box-sizing:border-box;margin:0;padding:0}body{font:600 20px/1.45 P,system-ui,sans-serif;color:#1B2744;background:#fff}img{display:block;max-width:100%}a{color:inherit;text-decoration:none}
.ust{background:#1B2744;color:#FFF6E3;text-align:center;padding:36px 20px}.ust p{margin-top:8px}.ust h1{font-weight:800;font-size:36px;line-height:1.15}.ust h1 b{color:#FFCE3A;font-weight:800}
main{max-width:640px;margin:auto;padding:0 18px 48px}h2{font-weight:800;font-size:28px;margin:36px 0 14px}.h{display:flex;align-items:center;gap:14px;background:#FFCE3A;border-radius:22px;padding:20px}.h b{font-weight:800;font-size:72px;line-height:1}.h strong{display:block;font-weight:800;font-size:26px;line-height:1.15}.h span{font-size:18px}
.k{display:block;border:2px solid #dfe3ea;border-radius:22px;padding:16px;margin-bottom:16px}.k b{display:block;font-weight:800;font-size:26px;margin-top:12px}.k p{font-size:18px;color:#5d6880}.im{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.im img{width:100%;height:84px;object-fit:cover;object-position:30% 50%;border-radius:12px}.et{display:inline-block;margin-top:10px;background:#DDF3E6;border-radius:20px;padding:6px 14px;font-size:17px}
.a{margin-top:28px;text-align:center;font-size:17px;color:#5d6880}.kat{display:block;margin-top:18px;padding:16px;border-radius:32px;font-weight:800;font-size:21px;text-align:center;background:#FFCE3A}.alt a,.alt button{display:inline-block;padding:10px 8px;font:inherit;color:inherit;background:none;border:0;text-decoration:underline;cursor:pointer}a:focus-visible{outline:3px solid #F2B705;outline-offset:3px}</style></head><body><div class="ust"><h1>Hafızada İngilizce<br><b>Ücretsiz Dersler</b></h1><p>Kitapçıklar, sesli dersler ve mini sınavlar</p></div>
<main><h2>Buradan başlayın</h2><a class="h" href="50-kelime/"><b>50</b><div><strong>İngilizce kelime</strong><span>Resimli kitapçık, 5 günde biter</span></div></a><h2>Haftanın dersleri</h2>${haftalar.map(kart).join('')}<p class="a">Yeni dersler her cumartesi Instagram yayın kanalımızda.</p>${KANAL ? `<a class="kat" data-katil href="${KANAL}">Instagram kanalımıza katılın</a>` : ''}<p class="a alt">İsimsiz kullanım istatistiği tutuyoruz.<br><a href="/gizlilik/">Gizlilik</a> <button type="button" data-cerez-ac>Çerez tercihleri</button></p></main><script src="/kanal/olcum.js" defer></script></body></html>`);
console.log('kanal:', K, haftalar.join(' '));

// HEDIYE KITAPCIGI: 50 kelime. Kitabin duzeni, isimsiz ve kodsuz.
//   node tools/kitap-pdf/hediye.mjs 2026-12-26   -> HAFTALIK: o cumartesiden 7 gunun 14 kelimesi, kitap-cikti/haftalik/<tarih>/
//   node tools/kitap-pdf/hediye.mjs   -> kitap-cikti/hediye/ (telefon + A4 yazdirma)
// Kitle agirlikla 45+: yazilar kitaptan buyuk. Resim onbellegi uret.mjs ile ortak.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { isaretle } from '../../src/kitap/isaret.ts';
import { karistir } from './secim.mjs';

const B = import.meta.dirname, KOK = path.resolve(B, '../..');
const HAFTA = process.argv[2] ?? '';
let AD = ['En çok sevilenler', 'Mutfak', 'Ev ve eşyalar', 'İnsanlar', 'Dışarıda'];
let GRUP = `wish count fog mud iron dirt kind beg stretch tight
kitchen carrot chop recipe butter delicious cup dish fry slice
curtain pillow key wallet cash wipe wrap device bubble doll
genius advice trust brave boss meet hope early invite refuse
cliff storm dawn brake shake truck bridge tax ancient shore`.split('\n').map((s) => s.split(' '));
// Haftalik: 20:00 cagrisim videolari. c801 = 30 Kasim 2026, c901 = 30 Aralik 2026, gunde bir.
const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
let ARALIK = '';
if (HAFTA) {
  const pay = JSON.parse(fs.readFileSync(path.join(KOK, 'instagram/icerik.json'), 'utf8')).paylasimlar;
  const gun = (t) => Math.round(Date.parse(t) / 864e5), bas = gun(HAFTA);
  GRUP = [Array.from({ length: 7 }, (_, i) => {
    const d = bas + i, no = d >= gun('2026-12-30') ? 901 + d - gun('2026-12-30') : 801 + d - gun('2026-11-30');
    const p = pay.find((x) => x.id.startsWith(`c${no}-cagrisim-`));
    if (!p) throw new Error(`video yok: c${no}`);
    return p.kelimeler.map((k) => k.en);
  }).flat()];
  AD = ['Haftanın kelimeleri'];
  const yaz = (d) => { const x = new Date(d * 864e5); return `${x.getUTCDate()} ${AYLAR[x.getUTCMonth()]}`; };
  ARALIK = `${yaz(bas)} - ${yaz(bas + 6)}`;
}
const N = GRUP.flat().length, BASLIK = HAFTA ? 'Haftanın 14 Kelimesi' : '50 İngilizce Kelime';
const DOSYA = HAFTA ? `14-kelime-${HAFTA}` : '50-ingilizce-kelime', KLASOR = HAFTA ? `haftalik/${HAFTA}` : 'hediye', YOL = HAFTA ? `kanal/${HAFTA}` : 'kanal/50-kelime';
const SITE = 'https://hafizada.com/kanal/';

const j = (f) => JSON.parse(fs.readFileSync(path.join(KOK, f), 'utf8'));
const kartlar = new Map([...j('content/lgs.json').kartlar, ...j('content/cards.json')].map((c) => [c.id, c]));
const okunus = new Map();
for (const f of ['tools/okunus-ek.txt', 'tools/kelime-ek.txt'])
  for (const s of fs.readFileSync(path.join(KOK, f), 'utf8').split(/\r?\n/)) {
    const [id, ok] = s.split('|');
    if (id[0] !== '#' && ok && !okunus.has(id)) okunus.set(id, ok);
  }
const ONB = path.join(KOK, 'kitap-cikti/_resim'), CIK = path.join(KOK, 'kitap-cikti', KLASOR);
for (const d of [ONB, CIK]) fs.mkdirSync(d, { recursive: true });
const gruplar = await Promise.all(GRUP.map((ids) => Promise.all(ids.map(async (id) => {
  const k = kartlar.get(id), ok = okunus.get(id);
  const dos = ['cards', 'cards-lgs'].map((d) => path.join(KOK, 'src/assets', d, `${id}.webp`)).find(fs.existsSync);
  if (!k?.hook || !ok || !dos) throw new Error(`eksik veri: ${id}`);
  const jpg = path.join(ONB, `${id}.jpg`);
  if (!fs.existsSync(jpg)) await sharp(dos).resize(680).jpeg({ quality: 72, mozjpeg: true }).toFile(jpg);
  const { data, info } = await sharp(dos).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const orta = [0, 1, 2].map((c) => {
    const v = [];
    for (let y = 0; y < info.height; y += 4) v.push(data[(y * info.width + info.width - 2) * info.channels + c]);
    return v.sort((a, b) => a - b)[v.length >> 1];
  });
  return { ...k, ok, jpg: pathToFileURL(jpg).href, renk: `rgb(${orta})` };
}))));
const W = gruplar.flat();
if (new Set(W.map((k) => k.id)).size !== (HAFTA ? 14 : 50)) throw new Error('ayri kelime sayisi tutmuyor');

const kac = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const isaret = (k) => {
  const p = isaretle(k);
  if (!p.some((x) => x.tur === 'kanca')) console.log('sarisiz:', k.id);
  return p.map((x) => (x.tur === 'kanca' ? `<mark>${kac(x.t)}</mark>` : x.tur === 'anlam' ? `<r>${kac(x.t)}</r>` : kac(x.t))).join('');
};
const kart = (k) => `<article><div class="r" style="background:${k.renk}"><img src="${k.jpg}"></div><p class="b"><em>${k.en}</em><span class="an"><span>Anlamı:</span> ${kac(k.tr)}</span></p><p class="ok">Okunuşu: <b>${k.ok}</b></p><p class="c">${isaret(k)}</p></article>`;
const kr = (k, n) => `<div class="kr" style="background:${k.renk}"><i>${n}</i><img src="${k.jpg}"></div>`;
const say = (cls, ic, id = '') => `<section class="${cls}"${id ? ` id="${id}"` : ''}>${ic}</section>`;
const adim = (cls, ad, ac, sag) => `<div class="ad ${cls}"><div><h2>${ad}</h2><p>${ac}</p></div>${sag}</div>`;
const ust = (a, b) => `<header><b>${a}</b><span>${b}</span></header>`;
const ikili = (d) => Array.from({ length: d.length / 2 }, (_, i) => d.slice(i * 2, i * 2 + 2));
const test = gruplar.map((g, i) => karistir(g, i + 7));
const GUN = ['1. gün', '2. gün', '3. gün', '4. gün', '5. gün'];
const wish = W.find((k) => k.id === 'wish') ?? W[0];
const plan = (link) => GUN.map((g, i) => `<${link ? `a href="#b${i}"` : 'p'} class="pl"><i></i><span>${g}</span><b>${AD[i]}</b><em>10 kelime</em></${link ? 'a' : 'p'}>`).join('');
const ADIMLAR = adim('a1', 'Bakın', 'Resme, cümleye bakın.', `<img src="${wish.jpg}">`)
  + adim('a4', 'Söyleyin', 'Okunuşunu sesli söyleyin.', '')
  + adim('a3', 'Kapatın', 'Anlamını kapatın.', `<span class="kp">${wish.en} <i></i></span>`)
  + adim('a5', 'Deneyin', 'Bölüm sonunda deneyin.', '')
  + '<p class="rn2"><mark>Sarı</mark> kelimeyi hatırlatır,<br><r>kırmızı</r> anlamıdır.</p>';
const KAPAK = '<p class="ust">HAFIZA TEKNİKLERİ VE GÖRSELLERLE</p><p class="sayi">' + N + '</p><p class="alt">İNGİLİZCE KELİME</p>' + (HAFTA ? `<p class="hf">${ARALIK}</p>` : '') + '<img class="cizim" src="kapak-cizim.jpg"><p class="marka"><img src="logo-isaret-koyu.svg">Hafızada İngilizce</p>';
const NEDEN = `<h1>Çağrışımla öğrenin</h1><p class="ac">Yeni kelimeyi, sesi benzeyen ve zaten bildiğiniz bir kelimeye bağlarsınız.</p><div class="nr" style="background:${wish.renk}"><img src="${wish.jpg}"></div><p class="nk">${isaret(wish)}</p><div class="nz"><p><b>wish</b> kulağa <mark>vişne</mark> gibi gelir.</p><p>Vişne yiyen kızı hatırlayın, <r>dilek</r> aklınıza gelsin.</p></div><p class="nn">Çağrışım hatırlamak içindir. Doğru söyleyiş için “Okunuşu” satırına bakın.</p>`;
const SON = `<h1>50 kelime bitti!</h1><p class="ac">Hepsini hatırlamanız gerekmez. Takıldığınız bölüme dönün, bir daha bakın.</p>`;
const hat = (i) => [...gruplar[i - 1]].sort((x, y) => x.en.length - y.en.length).slice(0, 5);

const telefon = HAFTA ? '' : [
  say('kapak', KAPAK),
  say('neden', NEDEN),
  say('nasil', '<h1>Nasıl çalışılır?</h1>' + ADIMLAR),
  say('plan', `<h1>5 günde 50 kelime</h1><p class="ac">Günde bir bölüm yeter. Gitmek için üstüne dokunun.</p>${plan(true)}<p class="nn">Bir gün kaçırırsanız sorun değil, kaldığınız yerden devam edin.</p>`, 'plan'),
  ...gruplar.flatMap((g, i) => {
    const bas = (t) => ust(`<a href="#plan">${i + 1}. ${AD[i]}</a>`, t);
    return [
      say('acilis', `<p class="bl">BÖLÜM</p><p class="no">${i + 1}</p><p class="on2">${AD[i]}</p><div class="kc">${g.slice(0, 9).map((k) => `<div class="kr" style="background:${k.renk}"><img src="${k.jpg}"></div>`).join('')}</div><a class="basla" href="#${i ? `h${i}` : `s${i}`}">Başlayın</a><p class="tk">10 kelime</p>`, `b${i}`),
      ...(i ? [say('hat', `${bas('Önce hatırlayın')}<h1>Hatırlayın</h1><p class="ac">Dünkü kelimeler. Okuyun, anlamını söyleyin, sonra bakın.</p>${hat(i).map((k) => `<div class="hk"><div class="kr" style="background:${k.renk}"><img src="${k.jpg}"></div><div><p class="hw">${k.en}</p><p class="ha"><span>Anlamı:</span> ${kac(k.tr)}</p></div></div>`).join('')}`, `h${i}`)] : []),
      ...ikili(g).map((c, n) => say('sade', bas(`${i * 10 + n * 2 + 2} / 50`) + c.map(kart).join(''), n ? '' : `s${i}`)),
      say('dene', `${bas('Kendinizi deneyin 1 / 2')}<h1>Resme bakın</h1><p class="ac">İngilizcesini söyleyin ya da yazın.</p><div class="iz">${test[i].map((k, n) => kr(k, n + 1)).join('')}</div><div class="dg"><a class="on" href="#c${i}">Cevapları görün</a></div>`),
      say('dene', `${bas('Kendinizi deneyin 2 / 2')}<h1>Kelimeyi okuyun</h1><p class="ac">Türkçesini söyleyin ya da yazın.</p><div class="iz">${test[i].map((k, n) => `<div class="kl"><i>${n + 1}</i>${k.en}</div>`).join('')}</div><div class="dg"><a class="on" href="#c${i}">Cevapları görün</a></div>`),
      say('cevap', `${bas('Cevaplar')}<h1>Cevaplar</h1><p class="ac">İki test için de aynı.</p><div class="ct">${test[i].map((k, n) => `<p><i>${n + 1}</i><b>${k.en}</b><r>${kac(k.tr)}</r></p>`).join('')}</div>${i < 4 ? `<a class="basla2" href="#b${i + 1}">${i + 2}. bölüme geçin</a>` : ''}`, `c${i}`),
    ];
  }),
  say('bitti', `${SON}<div class="bk">${[3, 15, 22, 31, 41, 44].map((n) => `<div class="kr" style="background:${W[n].renk}"><img src="${W[n].jpg}"></div>`).join('')}</div><div class="nz"><p><b>Her hafta yeni kelimeler</b><br>Instagram yayın kanalımızda.</p></div><a class="basla2" href="${SITE}">Kanal sayfası</a><a class="geri3" href="#plan">Plana dönün</a>`),
].join('');

const haftalik = () => {
  const g = gruplar[0], t = test[0], bas = (x) => ust(BASLIK, x);
  return [
    say('kapak', KAPAK),
    say('nasil', '<h1>Nasıl çalışılır?</h1>' + ADIMLAR.replace('Bölüm sonunda', 'En sonda')),
    ...ikili(g).map((c, n) => say('sade', bas(`${n * 2 + 2} / 14`) + c.map(kart).join(''))),
    say('dene sik', `${bas('Kendinizi deneyin 1 / 2')}<h1>Resme bakın</h1><p class="ac">İngilizcesini söyleyin ya da yazın.</p><div class="iz">${t.map((k, n) => kr(k, n + 1)).join('')}</div>`),
    say('dene sik', `${bas('Kendinizi deneyin 2 / 2')}<h1>Kelimeyi okuyun</h1><p class="ac">Türkçesini söyleyin ya da yazın.</p><div class="iz">${t.map((k, n) => `<div class="kl"><i>${n + 1}</i>${k.en}</div>`).join('')}</div>`),
    say('cevap sik', `${bas('Cevaplar')}<h1>Cevaplar</h1><div class="ct">${t.map((k, n) => `<p><i>${n + 1}</i><b>${k.en}</b><r>${kac(k.tr)}</r></p>`).join('')}</div>`),
    say('bitti', `<h1>Bu hafta bitti!</h1><p class="ac">Takıldığınız kelimelere bir daha bakın. Haftaya 14 yeni kelime yayın kanalımızda.</p><div class="bk">${[0, 2, 4, 8, 10, 12].map((n) => kr(g[n], '').replace('<i></i>', '')).join('')}</div><a class="basla2" href="${SITE}">Kanal sayfası</a>`),
  ].join('');
};
const A4BAS = (n) => `<header><b>${BASLIK}</b><span>Hafızada İngilizce · hafizada.com · ${n} / ${HAFTA ? 3 : 11}</span></header>`;
const SAY6 = Math.ceil(N / 6);
const altili = Array.from({ length: SAY6 }, (_, i) => W.slice(i * 6, i * 6 + 6));
const a4 = (HAFTA ? '' : say('a4 kapak', KAPAK)
  + say('a4 giris', `${A4BAS(2)}<div class="ikis"><div>${NEDEN}</div><div class="nasil2"><h1>Nasıl çalışılır?</h1>${ADIMLAR}</div></div><h1>5 günde 50 kelime</h1><p class="ac">Günde 10 kelime. Bitirdiğiniz günü işaretleyin.</p>${plan(false)}`))
  + altili.map((s, i) => say('a4', `${A4BAS(i + (HAFTA ? 1 : 3))}<div class="iki">${s.map(kart).join('')}</div>${i < SAY6 - 1 ? '' : `<h1>Kendinizi deneyin</h1><p class="ac">Türkçesini yanına yazın. Cevaplar kartlarda.</p><div class="yaz">${karistir(W, 3).map((k) => `<p>${k.en}<i></i></p>`).join('')}</div>`}`)).join('');

const EK_ORT = `.kapak .hf{top:57mm;font-weight:700;font-size:15pt;color:#FFCE3A}.sik .iz>div{height:17.6mm}.sik .kl{font-size:13pt;padding-left:7mm}.sik .ct p{font-size:13.5pt;padding:1.25mm 0}
.neden{padding-top:9mm}.nr{border-radius:4mm;overflow:hidden;height:52mm;display:flex;justify-content:center;margin-top:4mm}.nr img{height:100%}.nk{font-weight:800;font-size:17pt;line-height:1.25;margin:3mm 0}.nz{background:#FFF0B8;border-radius:4mm;padding:3mm 4mm;font-weight:600;font-size:13pt;line-height:1.4}.nn{font-size:11.5pt;line-height:1.4;margin-top:3mm;color:#5d6880}
.pl{display:flex;align-items:center;gap:3mm;height:17mm;border-radius:4mm;background:#F2F4F9;padding:0 4mm;margin-bottom:2.6mm;font-size:12pt}.pl i{width:7mm;height:7mm;border:.6mm solid #1B2744;border-radius:1.6mm;background:#fff;flex:none}.pl span{font-weight:600;color:#5d6880;white-space:nowrap}.pl b{font-weight:800;font-size:14pt;flex:1;line-height:1.1}.pl em{display:none}.plan{padding-top:10mm}.plan .ac{margin:2mm 0 5mm}
`;
const EK_TEL = EK_ORT + `.acilis .kc .kr{height:22mm}.acilis .on2{font-size:20pt}.acilis .tk{font-size:13pt}.hk{height:27mm}.hw{font-size:19pt}.ha{font-size:14pt}.ha span{font-size:11pt}.hat .ac{font-size:12pt}.kl{font-size:17pt}.ct{margin-top:3mm}.ct p{display:flex;align-items:baseline;font-size:14.5pt;padding:1.7mm 0;border-bottom:.25mm solid #dfe3ea}.ct i{width:9mm;color:#5d6880;font-size:11pt}.ct b{flex:1;font-weight:800}.ct r{font-weight:700;text-align:right}.basla2{font-size:15pt;margin-top:5mm}.bitti{padding-top:12mm}.bitti .ac{margin:2mm 0 5mm}.bk{display:grid;grid-template-columns:1fr 1fr 1fr;gap:2mm;margin-bottom:5mm}.bk .kr{height:22mm}.geri3{display:block;text-align:center;font-weight:700;font-size:13pt;text-decoration:underline;margin-top:4mm}
.sade article{height:82mm}.sade .r{height:47mm}.ok{font-size:12pt;margin-top:1mm}.ok b{color:#1B2744;font-weight:700}.sade .c{font-size:13.5pt;margin-top:1.6mm}.sade .an{font-size:16pt}.sade .an span{font-size:11pt}
header{font-size:10pt}.sade{padding-top:10mm}.nasil .ad{height:27mm;margin-bottom:3mm}.nasil .a1 img{height:27mm}.nasil .ad h2{font-size:23pt}.nasil .ad p{font-size:12.5pt}.nasil .a3 p{font-size:11.5pt}.kp{font-size:14pt}.rn2{font-size:14pt;margin-top:5mm}
.iz{margin-top:2.5mm}.iz>div{height:23.5mm}.iz i{min-width:7mm;height:7mm;line-height:7mm;border-radius:4mm;font-size:11pt}.dg a{font-size:14pt;border-radius:7mm;padding:2mm}
.cevap h2{font-size:14pt;margin-top:2.5mm}.cevap h2 a{font-size:11pt}.cl{grid-template-rows:repeat(5,auto)}.cl p{font-size:13pt;padding:.55mm 0}.cl i{font-size:11pt}.son{margin-top:8mm}.son b{font-size:18pt}.son span{font-size:13pt;line-height:1.35}.son .geri2{font-size:15pt;padding:2.4mm;border-radius:8mm}`;
const EK_A4 = EK_ORT + `section.a4{background:#fff}section.a4.kapak{background:#1B2744}.a4.kapak{padding:0}.a4.kapak>*{left:0;right:0}.a4.kapak .ust{top:24mm;font-size:20pt}.a4.kapak .sayi{top:28mm;font-size:170pt}.a4.kapak .alt{top:92mm;font-size:44pt}.a4.kapak .cizim{top:122mm;left:25mm;width:160mm}.a4.kapak .marka{top:274mm;font-size:18pt}.ikis{display:grid;grid-template-columns:1fr 1fr;gap:10mm}.nasil2 .ad{height:29mm;margin:3mm 0}.nasil2 .ad h2{font-size:20pt}.nasil2 .ad p{font-size:10.5pt}.nasil2 .a1 img{height:29mm}.nasil2 .kp{font-size:12pt}.nasil2 .kp i{width:8mm}.nasil2 .rn2{font-size:13pt}.giris>.ac{margin-bottom:3mm}.giris .pl{height:14mm;margin-bottom:2mm}
@page{size:210mm 297mm;margin:0}section.a4{width:210mm;height:297mm;padding:15mm 10mm 0}.a4 header{left:10mm;right:10mm;top:6.5mm;font-size:11pt}
.iki{display:grid;grid-template-columns:1fr 1fr;column-gap:9mm;row-gap:3mm}.a4 article{height:90mm}.a4 .r{height:54mm;justify-content:center}.a4 .b{justify-content:space-between;margin-top:2mm}.a4 .b em{font-size:22pt}.a4 .an{margin:0;font-size:17pt;text-align:right}.a4 .an span{font-size:11pt}.a4 .ok{font-size:13pt;margin-top:1mm}.ok b{color:#1B2744}.a4 .c{font-size:14pt;margin-top:1.4mm;line-height:1.25}
.a4 h1{margin-top:4mm}.yaz{display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(17,auto);grid-auto-flow:column;column-gap:8mm;margin-top:3mm}.yaz p{display:flex;align-items:flex-end;gap:2mm;height:9mm;font-weight:700;font-size:13.5pt;line-height:1.1}.yaz i{flex:1;border-bottom:.3mm solid #5d6880}`;
// Uzun anlam/cumle kuculur; kalan tasma data-kotu'ya yazilir.
const SIGDIR = `<script>addEventListener('load',async()=>{await document.fonts.ready;const kotu=[];const f=e=>parseFloat(getComputedStyle(e).fontSize);
const kucult=(e,t,m,ad)=>{let x=f(e);while(t()&&x>m)e.style.fontSize=(x-=.5)+'px';if(t())kotu.push(ad+':'+e.textContent)};
for(const a of document.querySelectorAll('article')){const em=a.querySelector('em'),an=a.querySelector('.an'),c=a.querySelector('.c');em.style.whiteSpace='nowrap';
{const uzun=()=>an.offsetHeight>em.offsetHeight*1.15;let x=f(an),y=f(em);while(uzun()&&(x>17||y>20)){if(x>17)an.style.fontSize=(x-=.5)+'px';if(y>20)em.style.fontSize=(y-=.5)+'px'}}
kucult(an,()=>an.offsetHeight>an.parentElement.querySelector('em').offsetHeight*1.15,17,'anlam');kucult(c,()=>c.getBoundingClientRect().bottom>a.getBoundingClientRect().bottom-2,15,'cumle')}
for(const s of document.querySelectorAll('section'))for(const c of s.children)if(c.getBoundingClientRect().bottom>s.getBoundingClientRect().bottom-4||(!c.classList.contains("ad")&&c.scrollWidth>c.clientWidth+2))kotu.push('tasma:'+s.className+':'+c.className);
document.body.dataset.rapor='sayfa '+document.querySelectorAll('section').length+' resim hatasi '+[...document.images].filter(i=>!i.naturalWidth).length+' sigmayan '+kotu.length+' '+kotu.join(' ; ')})</script>`;

const CHROME = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome'].find((x) => x && fs.existsSync(x));
for (const [ad, govde, ek] of [[DOSYA, HAFTA ? haftalik() : telefon, EK_TEL], [`${DOSYA}-yazdir`, a4, EK_A4 + (HAFTA ? '.yaz{grid-template-columns:1fr 1fr!important;grid-template-rows:repeat(7,auto)!important}.yaz p{height:13mm!important}' : '')]]) {
  const html = path.join(CIK, `_${ad}.html`), pdf = path.join(CIK, `${ad}.pdf`), url = pathToFileURL(html).href;
  fs.writeFileSync(html, `<!doctype html><html lang="tr"><meta charset="utf-8"><title>${BASLIK} · Hafızada İngilizce</title><link rel="stylesheet" href="${pathToFileURL(B).href}/kitap.css"><style>${ek}</style><body>${govde}${SIGDIR}</body></html>`.replace(/src="(?!file:|data:|https?:)/g, `src="${pathToFileURL(B).href}/`)); // <base> YOK: olursa ic baglantilar PDF'e yerel dosya yolu olarak yazilir
  const profil = fs.mkdtempSync(path.join(os.tmpdir(), 'hediye-'));
  const cr = (...a) => execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--allow-file-access-from-files', `--user-data-dir=${profil}`, '--virtual-time-budget=15000', ...a, url], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26, timeout: 90000 });
  console.log(ad, '·', cr('--dump-dom').match(/data-rapor="([^"]*)"/)?.[1] ?? 'RAPOR YOK');
  cr('--no-pdf-header-footer', `--print-to-pdf=${pdf}`);
  if (/file:\/\/|Users/.test(fs.readFileSync(pdf, 'latin1'))) throw new Error(`PDF icinde yerel yol var: ${ad}`);
  console.log(`  ${(fs.statSync(pdf).size / 1e6).toFixed(1)} MB`);
  if (process.env.TASLAK) fs.copyFileSync(html, path.join(process.env.TASLAK, `${ad}.html`));
  fs.rmSync(html);
  fs.rmSync(profil, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
}

// WEB SAYFASI: kitap-cikti/hediye/web/ -> site deposunda /hediye/ (Instagram icinde PDF inmezse burada okunur)
const WEB = path.join(CIK, 'web');
fs.rmSync(WEB, { recursive: true, force: true });
fs.mkdirSync(path.join(WEB, 'resim'), { recursive: true });
for (const k of W) await sharp(path.join(ONB, `${k.id}.jpg`)).webp({ quality: 78 }).toFile(path.join(WEB, 'resim', `${k.id}.webp`));
await sharp(path.join(B, 'kapak-cizim.jpg')).resize(900).webp({ quality: 80 }).toFile(path.join(WEB, 'resim/kapak.webp'));
for (const a of [DOSYA, `${DOSYA}-yazdir`]) fs.copyFileSync(path.join(CIK, `${a}.pdf`), path.join(WEB, `${a}.pdf`));
const SESK = path.join(KOK, `instagram/varliklar/seslendirme/ders-${HAFTA}/ders.mp3`), SES = HAFTA && fs.existsSync(SESK);
if (SES) fs.copyFileSync(SESK, path.join(WEB, 'ders.mp3'));
// 14 soru: 7 EN->TR, 7 TR->EN, dort secenek. Siklar sayfada her acilista karisir.
const SORU = HAFTA ? W.map((k) => ({ en: k.en, tr: k.tr, id: k.id, c: isaret(k), r: k.renk })) : [];
const BOLUM = HAFTA ? `<section id="dinle">${SES ? '<h2>Dinleyin</h2><p>Kelimeleri dinleyin, boşluklarda sesli tekrar edin. Yaklaşık 7 dakika.</p><audio controls preload="metadata" src="ders.mp3"></audio><div class="hz"><button type="button" data-geri>10 sn geri</button><button type="button" data-hiz>Hız: normal</button></div><a class="d k" href="ders.mp3" download="hafizada-ingilizce-sesli-ders.mp3">Sesi indirin (MP3)</a><p class="kucuk">Ekran kapanınca ses durursa dosyayı indirip dinleyin.</p>' : ''}</section><section id="sinav"><h2>Mini sınav</h2><div class="sv" aria-live="polite"><p>14 soru, yaklaşık 3 dakika. Üye olmanız gerekmez.</p><button type="button" class="d" data-basla>Sınava başlayın</button></div></section>` : '';
const KANAL = JSON.parse(fs.readFileSync(path.join(B, 'kanal.json'), 'utf8')).baglanti;
const KATIL = KANAL ? `<a class="d" data-katil href="${KANAL}">Instagram kanalımıza katılın</a>` : '';
const TANIM = N + ' İngilizce kelime, resimleri ve çağrışımlarıyla. Telefonunuzdan okuyun ya da PDF olarak indirin.';
fs.writeFileSync(path.join(WEB, 'index.html'), `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${BASLIK} | Hafızada İngilizce</title><meta name="description" content="${TANIM}"><link rel="canonical" href="https://hafizada.com/${YOL}/">
<meta property="og:title" content="${BASLIK} · Ücretsiz kitapçık"><meta property="og:description" content="${TANIM}"><meta property="og:image" content="https://hafizada.com/${YOL}/paylas.jpg"><meta property="og:url" content="https://hafizada.com/${YOL}/"><meta name="theme-color" content="#1B2744"><link rel="icon" href="/favicon.ico">
<style>@font-face{font-family:P;src:url(font/Poppins-SemiBold.woff2);font-weight:600;font-display:swap}@font-face{font-family:P;src:url(font/Poppins-ExtraBold.woff2);font-weight:800;font-display:swap}
*{box-sizing:border-box;margin:0;padding:0}html{scroll-behavior:smooth}body{font:600 20px/1.45 P,system-ui,sans-serif;color:#1B2744;background:#fff}img{display:block;max-width:100%}a{color:inherit}
.ust{background:#1B2744;color:#FFF6E3;text-align:center;padding:28px 20px 32px}.ust p{font-size:17px}.ust h1{font-weight:800;font-size:34px;line-height:1.1}.ust h1 b{display:block;font-size:104px;line-height:1;color:#FFCE3A}.ust img{width:min(100%,420px);margin:18px auto}
.d{display:block;max-width:420px;margin:12px auto 0;padding:16px;border-radius:32px;font-weight:800;font-size:21px;text-align:center;text-decoration:none;background:#FFCE3A;color:#1B2744}.d.b{background:none;border:2px solid #FFF6E3;color:#FFF6E3}.d.k{background:#1B2744;color:#fff}
main{max-width:1000px;margin:auto;padding:0 18px 40px}h2{font-weight:800;font-size:30px;line-height:1.2;margin:48px 0 18px}.g{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:34px 28px}
.r{border-radius:16px;overflow:hidden}.r img{height:230px;object-fit:contain;object-position:left}.b2{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:0 14px;margin-top:10px}.b2 em{font-style:normal;font-weight:800;font-size:33px}.an{font-weight:800;font-size:25px;color:#C8281E}.an span{font-weight:600;font-size:17px;color:#5d6880}.ok{font-size:18px;color:#5d6880}.ok b{color:#1B2744}.c{font-size:21px;margin-top:4px}mark{background:#FFDD70;color:inherit;border-radius:3px;padding:0 3px}r{color:#C8281E}
.nas{background:#FFF0B8;border-radius:18px;padding:20px;margin-top:24px}.nas b{font-weight:800}
.dene{background:#EEF1F7;border-radius:20px;padding:22px 16px;margin-top:34px}.dene h3{font-weight:800;font-size:25px}.dg{display:grid;grid-template-columns:repeat(auto-fill,minmax(145px,1fr));gap:12px;margin-top:14px}.dg button{font:800 21px P,system-ui,sans-serif;color:#1B2744;background:#fff;border:0;border-radius:14px;overflow:hidden;cursor:pointer}.dg .rr{display:flex;justify-content:center;height:112px}.dg .rr img{height:100%}.dg span{display:block;padding:9px 4px;font-size:18px}.dg .ac span{background:#FFCE3A;font-size:22px}
.pl{display:flex;gap:14px;align-items:center;background:#EEF1F7;border-radius:14px;padding:15px 18px;margin-bottom:10px;text-decoration:none}.pl b{font-weight:800}.pl span{color:#5d6880}.son{text-align:center;margin-top:48px}.son p{margin-top:12px}.kucuk{font-size:17px;color:#5d6880}audio{width:100%;margin-top:16px;height:56px}.hz{display:flex;gap:10px;margin-top:12px}.hz button,.sk button{flex:1;font:800 20px P,system-ui,sans-serif;color:#1B2744;background:#EEF1F7;border:2px solid transparent;border-radius:16px;padding:15px 12px;cursor:pointer}.sv{background:#FFF0B8;border-radius:20px;padding:20px 16px}.sv .d{border:0;width:100%;font-family:inherit;cursor:pointer}.say{font-size:18px;color:#5d6880}.sor{font-weight:800;font-size:38px;line-height:1.15;margin:4px 0 2px}.sk{display:grid;gap:10px;margin-top:14px}.sk button{background:#fff;font-size:22px;text-align:left;padding:16px 18px}.sk .dg2{background:#DDF3E6;border-color:#2E9E62}.sk .yn{background:#FDE3E0;border-color:#C8281E}.ac2{margin-top:14px;background:#fff;border-radius:16px;padding:14px;display:flex;gap:14px;align-items:center}.ac2 .kk{flex:none;width:96px;height:80px;border-radius:12px;overflow:hidden;display:flex;justify-content:center}.ac2 .kk img{height:100%}.ac2 b{font-weight:800}.alt a,.alt button{display:inline-block;padding:10px 8px;font:inherit;color:inherit;background:none;border:0;text-decoration:underline;cursor:pointer}button:focus-visible,a:focus-visible{outline:3px solid #F2B705;outline-offset:3px}</style></head><body>
<div class="ust"><p>Resimlerle ve çağrışımlarla</p><h1><b>${N}</b>İngilizce Kelime</h1>${HAFTA ? `<p>${ARALIK}</p>` : ''}<img src="resim/kapak.webp" alt="" width="900"><a class="d" href="#oku">Okumaya başlayın</a><a class="d b" href="${DOSYA}.pdf" download>PDF olarak indirin</a>${SES ? '<a class="d b" href="#dinle">Sesli dersi dinleyin</a>' : ''}${HAFTA ? '<a class="d b" href="#sinav">Mini sınavı çözün</a>' : ''}</div>
<main id="oku"><h2>Çağrışımla öğrenin</h2><div class="r" style="background:${wish.renk}"><img src="resim/${wish.id}.webp" alt="" height="230"></div><p class="c">${isaret(wish)}</p><p>wish kulağa <mark>vişne</mark> gibi gelir. Vişne yiyen kızı hatırlayın, <r>dilek</r> aklınıza gelsin.</p><p class="kucuk">Çağrışım hatırlamak içindir. Doğru söyleyiş için “Okunuşu” satırına bakın.</p><div class="nas"><b>Nasıl çalışılır?</b> Resme bakın, cümleyi okuyun, kelimeyi sesli söyleyin. <mark>Sarı</mark> yer kelimeyi hatırlatır, <r>kırmızı</r> yer anlamıdır.</div>${HAFTA ? '' : `<h2 id="plan">5 günde 50 kelime</h2>`}${HAFTA ? '' : AD.map((a, i) => `<a class="pl" href="#b${i}"><span>${GUN[i]}</span><b>${a}</b></a>`).join('')}
${gruplar.map((g, i) => `<section id="b${i}"><h2>${HAFTA ? '' : `${i + 1}. `}${AD[i]}</h2><div class="g">${g.map((k, n) => `<article><div class="r" style="background:${k.renk}"><img src="resim/${k.id}.webp" alt="${kac(k.tr)}" height="230"${i || n > 1 ? ' loading="lazy"' : ''}></div><div class="b2"><em lang="en">${k.en}</em><span class="an"><span>Anlamı:</span> ${kac(k.tr)}</span></div><p class="ok">Okunuşu: <b>${k.ok}</b></p><p class="c">${isaret(k)}</p></article>`).join('')}</div>
<div class="dene"><h3>Kendinizi deneyin</h3><p>İngilizcesini söyleyin, sonra resme dokunun.</p><div class="dg">${test[i].map((k) => `<button type="button" data-en="${k.en}"><div class="rr" style="background:${k.renk}"><img src="resim/${k.id}.webp" alt="${kac(k.tr)}" loading="lazy"></div><span>Cevabı görün</span></button>`).join('')}</div></div></section>`).join('')}
${BOLUM}<div class="son"><h2>${N} kelime bitti!</h2><p>Her hafta yeni kelimeler Instagram yayın kanalımızda.</p>${KATIL}<a class="d k" href="/kanal/">Diğer dersler</a><a class="d" href="${DOSYA}-yazdir.pdf" download>Yazdırmak için A4 PDF</a><p class="kucuk">PDF inmiyorsa Instagram'da sağ üstteki üç noktaya dokunun, sayfayı tarayıcıda açıp oradan indirin.</p><p class="kucuk alt">İsimsiz kullanım istatistiği tutuyoruz.<br><a href="/gizlilik/">Gizlilik</a> <button type="button" data-cerez-ac>Çerez tercihleri</button></p></div></main>
<script>document.addEventListener('click',e=>{const b=e.target.closest('[data-en]');if(b){b.classList.add('ac');b.lastElementChild.textContent=b.dataset.en}})${HAFTA ? `
const Q=${JSON.stringify(SORU)},sv=document.querySelector('.sv'),kar=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};let L,n,ynl;
const kutu=q=>'<div class="ac2"><div class="kk" style="background:'+q.r+'"><img src="resim/'+q.id+'.webp" alt=""></div><p><b>'+q.en+'</b> = '+q.tr+'<br>'+q.c+'</p></div>';
const olay=(a,v)=>window.olc&&olc(a,v);function basla(){olay('sinav_basla');L=kar(Q).map((q,i)=>({q,yon:i%2}));L=kar(L);n=0;ynl=[];sor()}
function sor(){const {q,yon}=L[n],a=yon?'tr':'en',b=yon?'en':'tr',sk=kar([q,...kar(Q.filter(x=>x!==q)).slice(0,3)]);
sv.innerHTML='<p class="say">Soru '+(n+1)+' / '+L.length+'</p><p class="sor">'+q[a]+'</p><p>'+(yon?'İngilizcesi hangisi?':'Türkçesi hangisi?')+'</p><div class="sk">'+sk.map(x=>'<button type="button" data-s="'+x.id+'">'+x[b]+'</button>').join('')+'</div><div class="snc"></div>';if(n)sv.parentElement.scrollIntoView({block:'start'})}
function cevap(b){if(sv.querySelector('.dg2'))return;const q=L[n].q,ok=b.dataset.s===q.id;sv.querySelectorAll('[data-s]').forEach(x=>{x.disabled=true;if(x.dataset.s===q.id)x.className='dg2'});if(!ok){b.className='yn';ynl.push(q)}
sv.querySelector('.snc').innerHTML='<p style="margin-top:14px"><b>'+(ok?'Doğru!':'Doğrusu: '+q.en+' = '+q.tr)+'</b></p>'+(ok?'':kutu(q))+'<button type="button" class="d" data-ileri>'+(n<L.length-1?'Sıradaki soru':'Sonucu görün')+'</button>';sv.querySelector('[data-ileri]').scrollIntoView({block:'nearest'})}
function bitir(){const d=L.length-ynl.length;olay('sinav_bitti',{dogru:d,toplam:L.length});sv.innerHTML='<p class="say">Sonucunuz</p><p class="sor">'+d+' / '+L.length+'</p><p>'+(ynl.length?'Bu kelimelere bir daha bakın:':'Hepsini bildiniz, tebrikler!')+'</p>'+ynl.map(kutu).join('')+'<button type="button" class="d" data-basla>Yeniden çözün</button>';sv.parentElement.scrollIntoView({block:'start'})}
sv.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if('basla' in b.dataset)basla();else if(b.dataset.s)cevap(b);else if('ileri' in b.dataset){n++;n<L.length?sor():bitir()}});
const au=document.querySelector('audio');if(au){if('mediaSession' in navigator)navigator.mediaSession.metadata=new MediaMetadata({title:'Haftanın 14 kelimesi',artist:'Hafızada İngilizce',artwork:[{src:'/varliklar/apple-touch-icon.png',sizes:'180x180',type:'image/png'}]});document.querySelector('[data-geri]').onclick=()=>{au.currentTime=Math.max(0,au.currentTime-10)};const h=document.querySelector('[data-hiz]');h.onclick=()=>{const y=au.playbackRate===1;au.playbackRate=y?.85:1;h.textContent=y?'Hız: yavaş':'Hız: normal'}}` : ''}</script><script src="/kanal/olcum.js" defer></script></body></html>`);
fs.mkdirSync(path.join(WEB, 'font'), { recursive: true });
for (const f of ['SemiBold', 'ExtraBold']) fs.copyFileSync(path.join(B, `font/Poppins-${f}.ttf`), path.join(WEB, `font/Poppins-${f}.ttf`));
{ const f = path.join(WEB, 'index.html'); fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replaceAll('.woff2)', '.ttf)')); }

// GORSELLER: kanal mesaji (4:5), story (9:16), link onizlemesi
const logo = pathToFileURL(path.join(B, 'logo-isaret-koyu.svg')).href, ciz = pathToFileURL(path.join(B, 'kapak-cizim.jpg')).href;
for (const [ad, w, h, ic] of [
  ['kanal-gorseli', 1080, 1350, `<p style="font-size:46px;margin-top:70px">${HAFTA ? `Haftanın kelimeleri · ${ARALIK}` : 'Ücretsiz kitapçık'}</p><b style="font-size:330px">${N}</b><h1 style="font-size:100px">İngilizce Kelime</h1><img src="${ciz}" style="width:740px;margin-top:20px">`],
  ['story', 1080, 1920, `<p style="font-size:58px;margin-top:250px">${HAFTA ? 'Haftanın kelimeleri' : 'Yayın kanalımız açıldı'}</p><b style="font-size:330px">${N}</b><h1 style="font-size:100px">İngilizce Kelime</h1><p style="font-size:50px;margin-top:14px">Ücretsiz kitapçık kanalda</p><img src="${ciz}" style="width:800px;margin-top:30px">`],
  ...(HAFTA ? [] : [['kanal-duzeni', 1080, 1350, `<h1 style="font-size:82px;margin:56px 0 34px">Bu kanalda neler var?</h1>${[['Pazartesi', 'Çalışma tavsiyesi'], ['Çarşamba', 'Anket: siz seçin'], ['Cumartesi', '14 kelimelik kitapçık'], ['Pazar sabahı', 'Sesli tekrar'], ['Pazar akşamı', 'Mini sınav']].map(([a, b], i) => `<div style="margin:0 60px 20px;padding:24px 40px;border-radius:34px;text-align:left;color:#1B2744;background:${['#DDF3E6', '#FFF0B8', '#FFCE3A', '#DDF3E6', '#FFF0B8'][i]}"><span style="display:block;font-size:34px;font-weight:600;line-height:1.25">${a}</span><span style="display:block;font-size:58px;font-weight:800;line-height:1.2">${b}</span></div>`).join('')}<p style="font-size:44px;color:#FFCE3A;margin-top:30px">Hepsi ücretsiz</p>`]]),
  ['web/paylas', 1200, 630, `<img src="${ciz}" style="position:absolute;right:40px;top:60px;width:570px"><div style="position:absolute;left:50px;top:80px;width:540px"><b style="font-size:250px">${N}</b><h1 style="font-size:66px">İngilizce Kelime</h1><p style="font-size:34px;margin-top:14px">Ücretsiz kitapçık</p></div>`],
]) {
  const html = path.join(CIK, '_g.html'), png = path.join(CIK, '_g.png'), profil = fs.mkdtempSync(path.join(os.tmpdir(), 'hediye-'));
  fs.writeFileSync(html, `<!doctype html><meta charset="utf-8"><base href="${pathToFileURL(B).href}/"><link rel="stylesheet" href="kitap.css"><style>body{display:flow-root;width:${w}px;height:${h}px;background:#1B2744;color:#FFF6E3;text-align:center;overflow:hidden;position:relative;font-weight:700}b{display:block;font-weight:900;line-height:1;color:#FFCE3A}h1{font-weight:800;line-height:1.1}img{display:inline-block}.m{position:absolute;bottom:${h === 1920 ? 230 : 40}px;left:0;right:0;font-size:${h === 630 ? 0 : 42}px;display:flex;justify-content:center;align-items:center;gap:18px}.m img{width:${h === 630 ? 0 : 64}px}</style><body>${ic}<div class="m"><img src="${logo}">Hafızada İngilizce</div></body>`);
  execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--allow-file-access-from-files', '--hide-scrollbars', `--user-data-dir=${profil}`, `--window-size=${w},${h}`, '--virtual-time-budget=8000', `--screenshot=${png}`, pathToFileURL(html).href], { stdio: 'ignore', timeout: 90000 });
  await sharp(png).extract({ left: 0, top: 0, width: w, height: h }).jpeg({ quality: 90 }).toFile(path.join(CIK, `${ad}.jpg`));
  fs.rmSync(html); fs.rmSync(png); fs.rmSync(profil, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
}

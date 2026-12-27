// KITAP PDF'I (telefon boyu, 90x178 mm). 117 bolumun tamami, isme ozel.
//   node tools/kitap-pdf/uret.mjs "Ad Soyad"            -> kitap-cikti/<ad-soyad>/...pdf
//   node tools/kitap-pdf/uret.mjs "Ad Soyad" --bolum 1-4  -> yalniz o bolumler (deneme)
//   --png 5,40   -> verilen sayfa numaralarini goruntu olarak da yazar
// Sira: content/kitap.json (uygulamayla ortak). Okunus: kelime-ek.txt + okunus-ek.txt.
// kitap-cikti/ depoya GIRMEZ (depo herkese acik).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { isaretle } from '../../src/kitap/isaret.ts';
import { hatirlaSec, karistir } from './secim.mjs';

const B = import.meta.dirname;
const KOK = path.resolve(B, '../..');
const arg = process.argv.slice(2);
const secenek = (ad) => { const i = arg.indexOf(ad); return i < 0 ? null : arg[i + 1]; };
const AD = arg[0];
if (!AD || AD.startsWith('--')) { console.error('Kullanim: node tools/kitap-pdf/uret.mjs "Ad Soyad"'); process.exit(1); }
const kac = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const dosyaAdi = (ad) => ad.toLocaleLowerCase('tr').replace(/[çğıöşü]/g, (c) => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' })[c]).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'okur';

/* ---------- veri */
const j = (f) => JSON.parse(fs.readFileSync(path.join(KOK, f), 'utf8'));
const kartlar = new Map([...j('content/lgs.json').kartlar, ...j('content/cards.json')].map((c) => [c.id, c]));
const okunus = new Map();
for (const f of ['tools/okunus-ek.txt', 'tools/kelime-ek.txt'])
  for (const s of fs.readFileSync(path.join(KOK, f), 'utf8').split(/\r?\n/)) {
    if (!s || s[0] === '#') continue;
    const [id, ok] = s.split('|');
    if (ok && !okunus.has(id)) okunus.set(id, ok);
  }
const resimYolu = (id) => ['cards', 'cards-lgs'].map((d) => path.join(KOK, 'src/assets', d, `${id}.webp`)).find(fs.existsSync);
const bolumler = j('content/kitap.json').bolumler.map((ids) => ids.map((id) => {
  const k = kartlar.get(id), dos = resimYolu(id), ok = okunus.get(id);
  if (!k || !dos || !ok || !k.sentence) throw new Error(`eksik veri: ${id}`);
  return { ...k, hook: k.hook ?? '', ok, dos };
}));
const TOPLAM = bolumler.length;
const [bas, son] = (secenek('--bolum') ?? `1-${TOPLAM}`).split('-').map(Number);
const secilen = Array.from({ length: (son ?? bas) - bas + 1 }, (_, i) => bas + i);

/* ---------- resimler: kucuk jpg + kenar rengi, onbellekte */
const ONB = path.join(KOK, 'kitap-cikti/_resim');
fs.mkdirSync(ONB, { recursive: true });
const RENK_D = path.join(ONB, 'renk.json');
const renk = fs.existsSync(RENK_D) ? JSON.parse(fs.readFileSync(RENK_D, 'utf8')) : {};
const hepsi = bolumler.flat();
{
  const sira = [...hepsi];
  await Promise.all(Array.from({ length: 4 }, async () => {
    for (let k; (k = sira.pop()); ) {
      const cik = path.join(ONB, `${k.id}.jpg`);
      if (renk[k.id] && fs.existsSync(cik) && fs.statSync(cik).mtimeMs >= fs.statSync(k.dos).mtimeMs) continue;
      await sharp(k.dos).resize(680).jpeg({ quality: 72, mozjpeg: true }).toFile(cik);
      const { data, info } = await sharp(k.dos).removeAlpha().raw().toBuffer({ resolveWithObject: true });
      const orta = [0, 1, 2].map((c) => {
        const v = [];
        for (let y = 0; y < info.height; y += 4) v.push(data[(y * info.width + info.width - 2) * info.channels + c]);
        return v.sort((a, b) => a - b)[v.length >> 1];
      });
      renk[k.id] = `rgb(${orta.join(',')})`;
    }
  }));
  fs.writeFileSync(RENK_D, JSON.stringify(renk));
}

/* ---------- parcalar (gorunum: instagram/kitap/telefon Bolum 1 ornegi) */
const isaretsiz = [];
const isaret = (k) => {
  const p = isaretle(k);
  if (k.hook.trim() && !p.some((x) => x.tur === 'kanca')) isaretsiz.push(k.id);
  return p.map((x) => (x.tur === 'kanca' ? `<mark>${kac(x.t)}</mark>` : x.tur === 'anlam' ? `<r>${kac(x.t)}</r>` : kac(x.t))).join('');
};
const kelime = (k) => {
  const i = k.yol?.includes('yaz') && k.hook ? k.en.indexOf(k.hook) : -1;
  return i < 0 ? kac(k.en) : `${kac(k.en.slice(0, i))}<u>${kac(k.hook)}</u>${kac(k.en.slice(i + k.hook.length))}`;
};
const jpg = (k) => pathToFileURL(path.join(ONB, `${k.id}.jpg`)).href;
const SES = '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4.5v-15L8 9z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const FT = `<footer>Bu kopya <b>${kac(AD)}</b> için hazırlandı</footer>`;
const say = (cls, ic, id = '', ft = FT) => `<section class="${cls}"${id ? ` id="${id}"` : ''}>${ic}${ft}</section>`;
const kr = (k, ek = '') => `<div class="kr" style="background:${renk[k.id]}">${ek}<img src="${jpg(k)}"></div>`;
const ust = (n, sag) => `<header><a href="#bolumler">Bölüm ${n}</a><span>${sag}</span></header>`;
const web = (n) => `https://hafizada.com/ingilizce/?k=${n}`;
const kart = (k) => `<article><div class="r" style="background:${renk[k.id]}"><img src="${jpg(k)}"></div><p class="b"><em>${kelime(k)}</em><span class="an"><span>Anlamı:</span> ${kac(k.tr)}</span></p><p class="ok">[${k.ok}]</p><p class="c">${isaret(k)}</p></article>`;
const adim = (cls, ad, ac, sag) => `<div class="ad ${cls}"><div><h2>${ad}</h2><p>${ac}</p></div>${sag}</div>`;
const ALIS = [['Eşleştirme', 'Kelimeyi anlamıyla eşle'], ['Ters seçmeli', 'Türkçeyi gör, İngilizcesini seç'], ['Yazma', 'Kelimeyi kendin yaz'], ['Dinleme', 'Sesi dinle, yaz']];

const SAYI = { 1: 'e', 2: 'ye', 3: 'e', 4: 'e', 5: 'e', 6: 'ya', 7: 'ye', 8: 'e', 9: 'a' };
const ON = { 10: 'a', 20: 'ye', 30: 'a', 40: 'a', 50: 'ye', 60: 'a', 70: 'e', 80: 'e', 90: 'a' };
const yonelme = (n) => `${n}’${n % 10 ? SAYI[n % 10] : n % 100 ? ON[n % 100] : 'e'}`;
const DEN = { 1: 'den', 2: 'den', 3: 'ten', 4: 'ten', 5: 'ten', 6: 'dan', 7: 'den', 8: 'den', 9: 'dan' };
const DENON = { 10: 'dan', 20: 'den', 30: 'dan', 40: 'tan', 50: 'den', 60: 'tan', 70: 'ten', 80: 'den', 90: 'dan' };
const ayrilma = (n) => `${n}’${n % 10 ? DEN[n % 10] : n % 100 ? DENON[n % 100] : 'den'}`;

const onSayfalar = () => [
  say('kapak', '<p class="ust">HAFIZA TEKNİKLERİ VE GÖRSELLERLE</p><p class="sayi">1.400</p><p class="alt">İNGİLİZCE KELİME</p><img class="cizim" src="kapak-cizim.jpg"><p class="marka"><img src="logo-isaret-koyu.svg">Hafızada İngilizce</p>', '', ''),
  say('nasil', '<h1>Nasıl çalışılır?</h1>'
    + adim('a1', 'Bak', 'Resme ve cümleye bak.', `<img src="${jpg(bolumler[0][0])}">`)
    + adim('a2', 'Dinle', 'Bölümün seslerini aç, sen de söyle.', `<span class="im">${SES}</span>`)
    + adim('a3', 'Kapat', 'Anlamını kapat, hatırla.', `<span class="kp">${kac(bolumler[0][0].en)} <i></i></span>`)
    + adim('a4', 'Dene', 'Bölüm sonunda kendini dene.', '<span class="im"><svg viewBox="0 0 24 24"><path d="M4.5 12.5l5 5 10-11" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span>')
    + adim('a5', 'Hatırla', '3 bölümde bir, 9 eski kelime.', '<span class="im"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.6"/><path d="M4 3.5v5.1h5.1"/><path d="M12 7.5V12l3 2"/></svg></span>')
    + '<p class="rn2"><mark>Sarı</mark> İngilizcesini hatırlatır, <r>kırmızı</r> anlamıdır.</p><p class="not2">Online alıştırma ve takip isteğe bağlı.<br>Sonraki iki sayfada.</p>', 'nasil'),
  say('onl', '<h1>Online alıştırmalar</h1><p class="ac">Her bölümün sonunda 4 alıştırma. İstediğini yap. Telefonunda açılır, indirmen gerekmez.</p>'
    + `<div class="al">${ALIS.map(([a, b]) => `<p><b>${a}</b>${b}</p>`).join('')}</div>`
    + '<ol class="ad3"><li><b>Düğmeye bas</b>Bölüm sonundaki “Online” düğmesine.</li><li><b>Kodunla gir</b>İlk seferde bir kez. Kod satın alınca gelir.</li><li><b>Çöz</b>Doğru ve yanlışların kaydedilir.</li></ol><p class="not2">İstersen yalnız online da çalışabilirsin: her bölümün kartları orada da var.</p>', 'onl'),
  say('takip', `<h1>İlerlemeni takip et</h1><p class="ac">Hangi bölümdesin, bugün ne var, neyi bilemedin. Hepsi tek ekranda.</p><div class="ek"><div class="bg"><span>Bugün</span><b>Bölüm 10’u çalış</b><p>Önce hatırla: <i>Bölüm 7-9</i></p></div>${[['Bölüm 7', 'd2', '4/4'], ['Bölüm 8', 'd2', '2/4'], ['Bölüm 9', 'd2', '0/4'], ['Bölüm 10', 'd0', '']].map(([a, c, n]) => `<p class="sr"><i class="${c}"></i>${a}<span>${n ? `${n} alıştırma` : 'Sırada'}</span></p>`).join('')}<p class="sr bl2">Bilemediklerim<span>14 kelime ›</span></p></div><p class="kck">Örnek ekran</p><div class="drm"><p><i class="d2"></i><b>Çalıştım</b>Bölüm sonunda işaretle.</p><p><span class="sy">2/4</span><b>Alıştırma</b>Kaçını yaptığın.</p></div>`, 'takip'),
  ...[[1, 60], [61, TOPLAM]].map(([a, b], i) => say('liste', `<h1>Bölümler</h1><p class="ac">${i ? 'Bölüm adına basınca buraya dönersin.' : 'Numaraya bas, bölüme git. Sayfaların üstündeki bölüm adı seni buraya getirir.'}</p><div class="lz">${Array.from({ length: b - a + 1 }, (_, x) => a + x).map((n) => `<a href="#b${n}">${n}</a>`).join('')}</div>`, i ? 'bolumler2' : 'bolumler')),
];

const bolumSayfalari = (n) => {
  const W = bolumler[n - 1], A = W.length;
  const D1 = karistir(W, n * 2), D2 = karistir(W, n * 2 + 1);
  const ciftler = Array.from({ length: Math.ceil(A / 2) }, (_, i) => W.slice(i * 2, i * 2 + 2));
  const hat = hatirlaSec(bolumler, n);
  const dene = (t, b, ac, ic) => say('dene', `${ust(n, `Kendini dene ${t} / 2`)}<h1>${b}</h1><p class="ac">${ac}</p><div class="dg"><a class="on" href="${web(n)}">Online çöz</a><a class="cv" href="#c${n}">Cevapları gör</a></div><div class="iz">${ic}</div>`, `d${n}-${t}`);
  const cev = (t, D, f) => `<h2>Kendini dene ${t}<a href="#d${n}-${t}">Teste dön</a></h2><div class="cl">${D.map((k, i) => `<p><i>${i + 1}</i><span>${kac(f(k))}</span></p>`).join('')}</div>`;
  const not = n < 4 ? 'İlk “Hatırla” sayfası Bölüm 4’ten önce.' : hat.length ? 'Önceki iki sayfada 9 eski kelimeyi hatırladın.' : '';
  return [
    ...(hat.length ? [[0, 4], [4, 9]].map(([a, b], i) => say('hat', `${ust(n, `Bölüm ${ayrilma(n)} önce · ${i + 1} / 2`)}${i ? '' : '<h1>Hatırla</h1><p class="ac">Kelimeyi oku, anlamını söyle,<br>sonra bak.</p>'}${hat.slice(a, b).map(({ bolum, kart: k }) => `<div class="hk">${kr(k)}<div><p class="hb2">Bölüm ${bolum}</p><p class="hw">${kelime(k)}</p><p class="ha"><span>Anlamı:</span> ${kac(k.tr)}</p><p class="hs">${isaret(k)}</p></div></div>`).join('')}${i ? `<a class="basla2" href="#bb${n}">Hatırladım, Bölüm ${yonelme(n)} geç</a>` : ''}`, i ? '' : `b${n}`)) : []),
    say('acilis', `<p class="bl">BÖLÜM</p><p class="no">${n}</p><p class="on2">${A} kelime</p><div class="kc">${W.map((k) => kr(k)).join('')}</div><a class="basla" href="#s${n}">Başla</a><a class="ses" href="${web(n)}">${SES}Bölümün seslerini dinle</a>${not ? `<p class="tk">${not}</p>` : ''}`, hat.length ? `bb${n}` : `b${n}`),
    ...ciftler.map((c, i) => say('sade', `${ust(n, `${i + 1} / ${ciftler.length}`)}${c.map(kart).join('')}`, i ? '' : `s${n}`)),
    dene(1, 'Resme bak', 'İngilizcesini söyle.', D1.map((k, i) => kr(k, `<i>${i + 1}</i>`)).join('')),
    dene(2, 'Kelimeye bak', 'Türkçesini söyle.', D2.map((k, i) => `<div class="kl"><i>${i + 1}</i><span>${kac(k.en)}</span></div>`).join('')),
    say('cevap', `${ust(n, 'Cevaplar')}<h1>Cevaplar</h1>${cev(1, D1, (k) => k.en)}${cev(2, D2, (k) => k.tr)}<div class="son"><b>Bölüm ${n} bitti.</b><span>Bilemediğin kelimelere bir daha bak.</span><a class="geri2" href="#${hat.length ? 'bb' : 'b'}${n}">Bölümün başına dön</a></div>`, `c${n}`),
    say('onb', `${ust(n, 'Online')}<h1>Online alıştır</h1><p class="ac">İstersen bölümü online da çalış.<br>Hepsi isteğe bağlı.</p><a class="tek" href="${web(n)}"><span>Tek düğme, hepsi içinde</span><b>Bölüm ${n} online ›</b></a><div class="icd">${[['Kartlar ve sesler', `${A} kelime, sesleriyle`], ...ALIS, ['Hatırla', 'Eski bölümlerin kartları']].map(([a, b]) => `<p><b>${a}</b>${b}</p>`).join('')}</div><a class="isr2" href="${web(n)}">Çalıştım, işaretle</a><p class="kck2">Kitaptan çalıştıysan da işaretle, takibin tutsun.</p>`),
  ];
};

/* ---------- html */
const govde = [...onSayfalar(), ...secilen.flatMap(bolumSayfalari)];
const KLASOR = path.join(KOK, 'kitap-cikti', dosyaAdi(AD));
fs.mkdirSync(KLASOR, { recursive: true });
const HTML = path.join(KLASOR, '_kitap.html');
fs.writeFileSync(HTML, `<!doctype html><html lang="tr"><meta charset="utf-8"><base href="${pathToFileURL(B).href}/"><title>1.400 İngilizce Kelime - ${kac(AD)}</title><link rel="stylesheet" href="kitap.css"><body>${govde.join('')}</body></html>`
  // <base> varken "#x" baglantisi baska dosyaya gider; ic baglantilar tam adresle yazilir.
  .replaceAll('href="#', `href="${pathToFileURL(HTML).href}#`));

/* ---------- chrome (CDP) */
const CHROME = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find((x) => x && fs.existsSync(x));
const profil = fs.mkdtempSync(path.join(os.tmpdir(), 'kitappdf-'));
const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--allow-file-access-from-files', `--user-data-dir=${profil}`, '--remote-debugging-port=0', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const wsAdres = await new Promise((ok, hata) => {
  let m = '';
  chrome.stderr.on('data', (d) => { m += d; const e = m.match(/DevTools listening on (ws:\S+)/); if (e) ok(e[1]); });
  setTimeout(() => hata(new Error('Chrome acilmadi')), 20000).unref();
});
const port = new URL(wsAdres).port;
const hedef = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === 'page');
const ws = new WebSocket(hedef.webSocketDebuggerUrl);
await new Promise((ok) => ws.addEventListener('open', ok, { once: true }));
let no = 0;
const bekleyen = new Map(), olay = new Map();
ws.addEventListener('message', ({ data }) => {
  const m = JSON.parse(data);
  if (m.id) { const { ok, hata } = bekleyen.get(m.id); bekleyen.delete(m.id); m.error ? hata(new Error(m.error.message)) : ok(m.result); }
  else olay.get(m.method)?.(m.params);
});
const cdp = (method, params = {}) => new Promise((ok, hata) => { bekleyen.set(++no, { ok, hata }); ws.send(JSON.stringify({ id: no, method, params })); });
const js = async (ifade) => {
  const r = await cdp('Runtime.evaluate', { expression: ifade, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? 'js hatasi');
  return r.result.value;
};
try {
  await cdp('Page.enable');
  const yuklendi = new Promise((ok) => olay.set('Page.loadEventFired', ok));
  await cdp('Page.navigate', { url: pathToFileURL(HTML).href });
  await yuklendi;
  // Sigdirma: uzun kalip ve anlamlar kuculur; hala tasan varsa raporlanir.
  const rapor = await js(`(async()=>{await document.fonts.ready;
    const px=e=>parseFloat(getComputedStyle(e).fontSize);
    const kucult=(e,tasar,enAz)=>{let f=px(e);while(tasar()&&f>enAz){f-=.5;e.style.fontSize=f+'px'}return tasar()};
    const satir=e=>{const r=document.createRange();r.selectNodeContents(e);return new Set([...r.getClientRects()].map(x=>Math.round(x.bottom/6))).size};
    const kotu=[];const not=(e,n)=>kotu.push(n+': '+e.textContent.trim().slice(0,60));
    for(const b of document.querySelectorAll('.sade .b')){const em=b.children[0],an=b.children[1];
      if(em.offsetWidth>b.clientWidth*.58)kucult(em,()=>em.offsetWidth>b.clientWidth*.58,15);
      if(an.offsetHeight>30&&kucult(an,()=>an.offsetHeight>30,16))an.style.fontSize='';
      if(kucult(an,()=>an.offsetHeight>50||an.scrollWidth>an.clientWidth+1,11))not(b,'anlam')}
    for(const a of document.querySelectorAll('.sade article')){const c=a.querySelector('.c');
      const t=()=>c.getBoundingClientRect().bottom>a.getBoundingClientRect().bottom-3;if(t()){c.style.marginTop='1mm';a.querySelector('.b').style.marginTop='1.4mm';a.querySelector('.ok').style.marginTop='.4mm';if(kucult(c,t,12.5))not(a,'cumle')}}
    for(const k of document.querySelectorAll('.kl')){const s=k.children[1];s.style.cssText='text-align:center;line-height:1.1;max-width:'+(k.clientWidth-44)+'px';const t=()=>s.scrollWidth>s.clientWidth+1||s.offsetHeight>k.clientHeight-6;if(kucult(s,t,11))not(k,'dene')}
    for(const p of document.querySelectorAll('.cl p')){const s=p.children[1];const t=()=>s.offsetHeight>27;if(t()){s.style.lineHeight='1.1';if(kucult(s,t,10))not(p,'cevap')}}
    for(const s of document.querySelectorAll('.cevap')){const f=s.querySelector('footer');if(s.querySelector('.son').getBoundingClientRect().bottom>f.getBoundingClientRect().top)s.classList.add('sik')}
    for(const h of document.querySelectorAll('.hk')){const d=h.lastElementChild,s=d.querySelector('.hs'),w=d.querySelector('.ha');const t=()=>d.offsetHeight>h.clientHeight-2;if(t())kucult(s,t,10.5);if(t()&&kucult(w,t,10.5))not(h,'hatirla')}
    for(const s of document.querySelectorAll('section')){const f=s.querySelector('footer');if(!f)continue;const ust=f.getBoundingClientRect().top;
      for(const c of s.children)if(c!==f&&c.getBoundingClientRect().bottom>ust+1){not(s,'sayfa tasmasi '+s.className);break}}
    const kirik=[...document.images].filter(i=>!i.naturalWidth).length;
    const kopuk=[...document.querySelectorAll('a[href*="#"]')].filter(a=>!document.getElementById(a.hash.slice(1))).length;
    return {sayfa:document.querySelectorAll('section').length,kotu,kirik,kopuk}})()`);
  console.log(`sayfa ${rapor.sayfa} · resim hatasi ${rapor.kirik} · hedefsiz baglanti ${rapor.kopuk} · sigmayan ${rapor.kotu.length} · sarisi bulunmayan cumle ${new Set(isaretsiz).size}`);
  if (rapor.kotu.length) console.log(rapor.kotu.slice(0, 40).join('\n'));
  if (isaretsiz.length) console.log('sarisiz:', [...new Set(isaretsiz)].join(' '));
  for (const s of (secenek('--png') ?? '').split(',').filter(Boolean).map(Number)) {
    const k = await js(`(()=>{const r=document.querySelectorAll('section')[${s - 1}].getBoundingClientRect();return {x:r.x+scrollX,y:r.y+scrollY,width:r.width,height:r.height}})()`);
    const { data } = await cdp('Page.captureScreenshot', { clip: { ...k, scale: 2 }, captureBeyondViewport: true });
    fs.writeFileSync(path.join(KLASOR, `_s${s}.png`), Buffer.from(data, 'base64'));
  }
  if (!arg.includes('--pdfsiz')) {
    const { stream } = await cdp('Page.printToPDF', { printBackground: true, preferCSSPageSize: true, transferMode: 'ReturnAsStream' });
    const cikti = path.join(KLASOR, secilen.length === TOPLAM ? `1400-ingilizce-kelime-${dosyaAdi(AD)}.pdf` : `deneme-bolum-${bas}-${son ?? bas}.pdf`);
    const fd = fs.openSync(cikti, 'w');
    for (;;) {
      const p = await cdp('IO.read', { handle: stream, size: 4 << 20 });
      fs.writeSync(fd, Buffer.from(p.data, p.base64Encoded ? 'base64' : 'utf8'));
      if (p.eof) break;
    }
    fs.closeSync(fd);
    console.log(`${path.relative(KOK, cikti)} · ${(fs.statSync(cikti).size / 1e6).toFixed(1)} MB`);
    fs.rmSync(HTML);
  }
} finally {
  await cdp('Browser.close').catch(() => {});
  ws.close();
  await new Promise((ok) => (chrome.exitCode === null ? chrome.once('exit', ok) : ok()));
  fs.rmSync(profil, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
}

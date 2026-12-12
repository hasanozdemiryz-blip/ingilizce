// Google sonuc sayfasini okur, sonra kuyruktaki siradaki aramaya gecer.
// chrome-devtools evaluate_script sourcePath ile calisir (google.com sekmesinde).
// Kuyruk: localStorage.seoKuyruk = JSON [{q, ai}] ; son gecis: localStorage.seoSon.
// En az 60 sn arayla gecer. Captcha (/sorry/) gorurse durur, gecmez.
async () => {
  const w = (ms) => new Promise((r) => setTimeout(r, ms));
  const metin = (e) => (e ? e.innerText.replace(/\s+\n/g, '\n').trim() : '');
  const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };
  const out = { url: location.href, q: new URLSearchParams(location.search).get('q'), ai: /udm=50/.test(location.href) };
  if (/\/sorry\//.test(location.pathname) || /olağandışı trafik|unusual traffic/i.test(document.body.innerText)) {
    out.captcha = true;
    return out;
  }
  if (out.q) {
    await w(out.ai ? 20000 : 2500);
    const govde = document.body.innerText;
    if (out.ai) {
      const ana = document.querySelector('main') || document.body;
      out.cevap = metin(ana).slice(0, 5000);
      out.kaynaklar = [...new Set([...ana.querySelectorAll('a[href^="http"]')].map((a) => host(a.href)).filter((h) => h && !/google\./.test(h)))].slice(0, 25);
    } else {
      out.sonuclar = [...document.querySelectorAll('#search a:has(h3)')].map((a) => ({ site: host(a.href), url: a.href, baslik: metin(a.querySelector('h3')) })).filter((r) => r.site && !/google\./.test(r.site)).slice(0, 12);
      const aiBas = [...document.querySelectorAll('h1,h2,div,span')].find((e) => e.children.length === 0 && /^(Yapay Zeka.{0,25}Genel Bakış|AI Overview|Yapay zekaya genel bakış)/i.test(e.textContent.trim()));
      if (aiBas) {
        let k = aiBas;
        while (k.parentElement && metin(k).length < 400) k = k.parentElement;
        out.aio = metin(k).slice(0, 2500);
        out.aioKaynak = [...new Set([...k.querySelectorAll('a[href^="http"]')].map((a) => host(a.href)).filter((h) => h && !/google\./.test(h)))];
      } else out.aio = null;
      out.paa = [...new Set([...document.querySelectorAll('[data-q]')].map((e) => e.getAttribute('data-q')))].slice(0, 8);
      const ilgiliBas = [...document.querySelectorAll('div,span,h2')].find((e) => e.children.length === 0 && /^(İlgili aramalar|Diğer kullanıcılar şunları da aradı|Şunları da arayın)/.test(e.textContent.trim()));
      out.ilgili = ilgiliBas ? metin(ilgiliBas.closest('div[data-hveid]') || ilgiliBas.parentElement.parentElement).split('\n').slice(1, 12) : [];
      out.kutular = ['Sözlük', 'Çeviri', 'Videolar', 'Kısa videolar', 'Görseller', 'Diğer kullanıcılar şunları da sordu', 'Öne çıkan snippet'].filter((t) => govde.includes(t));
      out.biz = (out.sonuclar || []).findIndex((r) => r.site === 'hafizada.com') + 1 || null;
    }
  }
  const kuyruk = JSON.parse(localStorage.seoKuyruk || '[]');
  const sonraki = kuyruk.shift();
  localStorage.seoKuyruk = JSON.stringify(kuyruk);
  out.kalan = kuyruk.length;
  if (sonraki) {
    const bekle = 60000 - (Date.now() - +(localStorage.seoSon || 0));
    if (bekle > 0) await w(bekle + Math.random() * 8000);
    localStorage.seoSon = Date.now();
    const u = `https://www.google.com/search?q=${encodeURIComponent(sonraki.q)}&hl=tr&gl=tr${sonraki.ai ? '&udm=50' : ''}`;
    out.sonraki = sonraki.q + (sonraki.ai ? ' [AI Mode]' : '');
    setTimeout(() => location.assign(u), 50);
  } else out.sonraki = null;
  return out;
}

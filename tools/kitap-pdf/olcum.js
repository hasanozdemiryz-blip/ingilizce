/* KANAL SAYFALARI OLCUMU. Isimsiz olaylar Supabase `olaylar` tablosuna (platform 'kanal', yalniz ekleme yetkisi),
   hareket kaydi Microsoft Clarity'ye. Sitenin cerez kurali aynen: "Reddet" denirse ikisi de calismaz.
   Anahtar herkese acik anahtardir, gizli degildir. Okuma: tools/kitap-pdf/olcum.sql */
(function () {
  var ADRES = 'https://safbupshatjmfxdviwvp.supabase.co/rest/v1/olaylar', ANAHTAR = 'sb_publishable_fW7Vbbcnbk0BBcHpehIHLA_2XsveRhg', CLARITY = 'z6e5yzcie8';
  var CANLI = location.hostname === 'hafizada.com', CEREZ = 'hafizada-cerez';
  var al = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var yaz = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };
  var izin = function () { return al(CEREZ) !== 'hayir'; };
  var kimlik = null, bugun = new Date().toISOString().slice(0, 10), sayfa = location.pathname.replace(/^\/kanal\/|\/$/g, '') || 'ana';
  var gonder = function (ad, veri) {
    if (!izin()) return;
    if (!kimlik) { kimlik = al('hafizada-kanal-no') || ('k-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 12)); yaz('hafizada-kanal-no', kimlik); }
    veri = veri || {}; veri.sayfa = sayfa;
    var o = { olustu: new Date().toISOString(), kimlik: kimlik, ad: 'kanal_' + ad, veri: veri, surum: '1', platform: 'kanal' };
    if (!CANLI) { (window.__olcum = window.__olcum || []).push(o); return; }
    try { fetch(ADRES, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json', apikey: ANAHTAR, Prefer: 'return=minimal' }, body: JSON.stringify(o) }).catch(function () {}); } catch (e) {}
  };
  window.olc = gonder;

  // Ziyaret: tekrar = bu cihaz daha once BASKA bir gun gelmis
  if (izin()) {
    var ilk = al('hafizada-kanal-ilk'); if (!ilk) yaz('hafizada-kanal-ilk', bugun);
    var kay = ''; try { kay = document.referrer ? new URL(document.referrer).hostname : ''; } catch (e) {}
    var q = new URLSearchParams(location.search);
    gonder('ziyaret', { tekrar: !!ilk && ilk !== bugun, gelis: kay, kaynak: (q.get('k') || q.get('utm_source') || '').slice(0, 30), instagram: /Instagram/i.test(navigator.userAgent) });
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a) return; var h = a.getAttribute('href');
    if (/\.pdf$/.test(h)) gonder('pdf', { dosya: h }); else if (/\.mp3$/.test(h)) gonder('mp3'); else if ('katil' in a.dataset) gonder('katil');
  }, true);

  // Ses: gercekten dinlenen saniye (ileri sarma sayilmaz); parca parca gider, toplanir
  var au = document.querySelector('audio');
  if (au) {
    var son = null, sn = 0, basladi = false;
    var bosalt = function () { var n = Math.round(sn); if (n > 0) { sn -= n; gonder('ses', { sn: n }); } };
    au.addEventListener('play', function () { son = au.currentTime; if (!basladi) { basladi = true; gonder('ses_basla'); } });
    au.addEventListener('timeupdate', function () { var f = au.currentTime - (son === null ? au.currentTime : son); son = au.currentTime; if (!au.seeking && f > 0 && f < 3) sn += f; if (sn >= 60) bosalt(); });
    au.addEventListener('seeking', function () { son = null; });
    au.addEventListener('pause', bosalt);
    au.addEventListener('ended', function () { gonder('ses_bitti'); });
    addEventListener('pagehide', bosalt);
    document.addEventListener('visibilitychange', function () { if (document.hidden) bosalt(); });
  }

  // Cerez seridi + Clarity
  var yukle = function () {
    if (!CANLI || window.clarity) return;
    window.clarity = function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
    var s = document.createElement('script'); s.async = true; s.src = 'https://www.clarity.ms/tag/' + CLARITY; document.head.appendChild(s);
    window.clarity('set', 'alan', 'kanal');
  };
  var st = document.createElement('style');
  st.textContent = '#cerez{position:fixed;left:8px;right:8px;bottom:8px;z-index:9;max-width:560px;margin:auto;background:#fff;color:#1B2744;border:2px solid #1B2744;border-radius:16px;padding:12px;font-size:16px;line-height:1.35}#cerez[hidden]{display:none}#cerez div{display:flex;gap:10px;margin-top:10px}#cerez button{flex:1;min-height:48px;font:800 17px P,system-ui,sans-serif;border:2px solid #1B2744;border-radius:24px;background:#fff;color:#1B2744;cursor:pointer}#cerez button+button{background:#1B2744;color:#fff}body.cz{padding-bottom:150px}';
  document.head.appendChild(st);
  var c = document.createElement('div'); c.id = 'cerez'; c.hidden = true; c.setAttribute('role', 'dialog'); c.setAttribute('aria-label', 'Çerez tercihleri');
  c.innerHTML = 'Size daha iyi bir deneyim sunmak için çerezler kullanıyoruz. <a href="/gizlilik/#cerezler">Çerez Politikası</a><div><button type="button" data-c="hayir">Reddet</button><button type="button" data-c="evet">Kabul et</button></div>';
  document.body.appendChild(c);
  var goster = function (v) { c.hidden = !v; document.body.classList.toggle('cz', v); };
  c.addEventListener('click', function (e) { var v = e.target.dataset.c; if (!v) return; yaz(CEREZ, v); goster(false); if (v === 'evet') yukle(); });
  document.querySelectorAll('[data-cerez-ac]').forEach(function (b) { b.addEventListener('click', function () { goster(true); }); });
  if (izin()) yukle();
  if (al(CEREZ) !== 'evet' && al(CEREZ) !== 'hayir') setTimeout(function () { if (al(CEREZ) !== 'evet' && al(CEREZ) !== 'hayir') goster(true); }, 30000);
})();

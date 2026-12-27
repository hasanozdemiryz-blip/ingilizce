// Genel konu sayfalari (SEO, 13 Ara 2026; seo/PLAN.md D grubu).
// "mutfak esyalari ingilizce", "hayvanlar ingilizce turkce" gibi aramalar icin.
// KARARLAR 10 ("her seyi verme"): liste + Turkce + mini test acik; cagrisim karti
// yalniz sitede sayfasi olan kelimelerden, en fazla 3 (VITRIN). Gerisi platformda.
// tools/site.mjs cagiriyor; ortak yardimcilar `c` (baglam) ile geliyor.

const VITRIN = 3;

/**
 * Konu anahtari (tools/site-veri.mjs KONU_ADI) → sayfa. `ad` cumle icinde,
 * `giris` sayfanin ilk paragrafi (dogrudan cevap), `ipucu` akilda tutma notu.
 */
export const KONU_SAYFALARI = [
  { konu: 'mutfak', soru: 'Mutfak eşyalarının İngilizce isimleri nelerdir?', yol: '/kelimeler/mutfak-ve-yemek/', ad: 'mutfak ve yemek', baslik: (n) => `Mutfak Eşyaları ve Yiyecekler İngilizce: ${n} Kelime`,
    giris: 'Mutfakta en sık geçen İngilizce kelimeler: çatal, bıçak, tabak, kâse gibi eşyalar, tuz, şeker, peynir gibi yiyecekler ve pişirmeyle ilgili birkaç fiil. Her kelimenin Türkçe anlamı yanında; okunuşunu dinleyebilirsin.',
    ipucu: 'Mutfak kelimelerini sofrada çalış: tuzu uzatırken salt, çatalı alırken fork de. Eşyaya dokunup İngilizcesini söylemek kelimeyi bir yere bağlar.' },
  { konu: 'ev', soru: 'Ev eşyalarının İngilizce isimleri nelerdir?', yol: '/kelimeler/ev-esyalari/', ad: 'ev eşyaları', baslik: (n) => `Ev Eşyaları İngilizce: ${n} Kelime ve Türkçe Anlamları`,
    giris: 'Evde her gün gördüğün eşyaların İngilizcesi: kapı, pencere, masa, sandalye, yatak, yastık, havlu, ayna ve daha fazlası. Her kelimenin Türkçe anlamı yanında; okunuşunu dinleyebilirsin.',
    ipucu: 'Odadan odaya gezerek çalış: kapıda door, pencerede window de. Aynı eşyayı her gün görmek, tekrarı kendiliğinden yaptırır.' },
  { konu: 'hayvan', soru: 'İngilizce hayvan isimleri nelerdir?', yol: '/kelimeler/hayvanlar/', ad: 'hayvanlar', baslik: (n) => `Hayvanlar İngilizce: ${n} Kelime, Türkçe Anlamları`,
    giris: 'İngilizce hayvan isimleri ve hayvanlarla ilgili kelimeler: köpek, inek, at, koyun, tilki, baykuş gibi hayvanlar; kanat, kuyruk, kafes gibi yakın kelimeler. Her kelimenin Türkçe anlamı yanında.',
    ipucu: 'Hayvan kelimelerini sesle birleştir: hayvanın sesini çıkar, sonra İngilizce adını söyle. Ses ve görüntü birlikte daha kalıcı iz bırakır.' },
  { konu: 'vucut', soru: 'Vücudun bölümleri İngilizce nasıl söylenir?', yol: '/kelimeler/vucut/', ad: 'vücut ve sağlık', baslik: (n) => `Vücudumuzun Bölümleri İngilizce: ${n} Kelime`,
    giris: 'Vücudun bölümleri ve sağlıkla ilgili İngilizce kelimeler: göz, ayak, kol, bacak, el, yüz, diş, saç; hasta, aç gibi durumlar. Her kelimenin Türkçe anlamı yanında; okunuşunu dinleyebilirsin.',
    ipucu: 'Vücut kelimelerini dokunarak çalış: gözüne dokun, eye de; koluna dokun, arm de. Hareket eklemek hatırlamayı kolaylaştırır.' },
  { konu: 'giyim', soru: 'Kıyafetlerin İngilizce isimleri nelerdir?', yol: '/kelimeler/kiyafetler/', ad: 'kıyafetler ve aksesuarlar', baslik: (n) => `Kıyafetler ve Aksesuarlar İngilizce: ${n} Kelime`,
    giris: 'Giyim ve aksesuarla ilgili İngilizce kelimeler: ceket, elbise, çorap, atkı, şapka, kemer, çanta, yüzük, çizme ve daha fazlası. Her kelimenin Türkçe anlamı yanında; okunuşunu dinleyebilirsin.',
    ipucu: 'Sabah giyinirken her parçanın İngilizcesini söyle: önce sock, sonra coat. Günlük rutine bağlanan kelime kolay unutulmaz.' },
  { konu: 'doga', soru: 'Hava durumu ve doğa kelimeleri İngilizce nelerdir?', yol: '/kelimeler/doga-ve-hava/', ad: 'doğa ve hava', baslik: (n) => `Doğa ve Hava Durumu İngilizce: ${n} Kelime`,
    giris: 'Doğa ve hava durumu kelimeleri İngilizce: güneş, ay, yağmur, sis, fırtına, gök gürültüsü, göl, tepe, vadi, kum, kaya ve daha fazlası. Her kelimenin Türkçe anlamı yanında.',
    ipucu: 'Pencereden bakıp havayı İngilizce söyle: rain, fog, storm. Her gün değişen hava, kelimeleri doğal olarak tekrar ettirir.' },
  { konu: 'ulasim', soru: 'Taşıtların İngilizce isimleri nelerdir?', yol: '/kelimeler/ulasim/', ad: 'ulaşım ve taşıtlar', baslik: (n) => `Ulaşım ve Taşıtlar İngilizce: ${n} Kelime`,
    giris: 'Ulaşım ve taşıtlarla ilgili İngilizce kelimeler: araba, otobüs, kamyon, tekne, yol, köprü, tünel, liman, fren, vites ve daha fazlası. Her kelimenin Türkçe anlamı yanında.',
    ipucu: 'Yolda gördüklerini İngilizce say: bir bus, bir truck, bir bridge. Yolculuk sırasında yapılan bu küçük oyun, kelimeleri gerçek görüntülere bağlar.' },
  { konu: 'okul', soru: 'Okul eşyalarının İngilizce isimleri nelerdir?', yol: '/kelimeler/okul/', ad: 'okul ve sınıf', baslik: (n) => `Okul Eşyaları ve Sınıf İngilizce: ${n} Kelime`,
    giris: 'Okulda ve derste geçen İngilizce kelimeler: kitap, sayfa, kurşun kalem, tahta, tebeşir, sınıf, kısa sınav, dönem, not ve daha fazlası. Her kelimenin Türkçe anlamı yanında.',
    ipucu: 'Çantandaki eşyalara İngilizce etiket yapıştır: book, pencil, folder. Her açışında kelimeyi görürsün.' },
  { konu: 'spor', soru: 'Spor kelimeleri İngilizce nelerdir?', yol: '/kelimeler/spor/', ad: 'spor', baslik: (n) => `Spor Kelimeleri İngilizce: ${n} Kelime ve Anlamları`,
    giris: 'Spor ve oyunla ilgili İngilizce kelimeler: top, gol, skor, yarış, madalya, kupa, hakem, pist, spor salonu ve daha fazlası. Her kelimenin Türkçe anlamı yanında; okunuşunu dinleyebilirsin.',
    ipucu: 'Maç izlerken anlatıcının İngilizce kelimelerini yakala: goal, score, referee. Heyecanlı anlarda duyulan kelime daha iyi akılda kalır.' },
  { konu: 'nitelik', soru: 'En çok kullanılan İngilizce sıfatlar nelerdir?', yol: '/kelimeler/sifatlar/', ad: 'sıfatlar', baslik: (n) => `İngilizce Sıfatlar: ${n} Sık Kullanılan Sıfat ve Anlamı`,
    giris: 'Sık kullanılan İngilizce sıfatlar: uzak, kötü, karanlık, dolu, güvenli, kısa, soğuk, sakin, cesur, ağır, hızlı ve daha fazlası. Her sıfatın Türkçe anlamı yanında; okunuşunu dinleyebilirsin.',
    ipucu: 'Sıfatları zıt çiftlerle çalış: fast ve slow, heavy ve light. Biri akla gelince öteki de gelir.' },
  { konu: 'eylem', soru: 'En çok kullanılan İngilizce fiiller nelerdir?', yol: '/kelimeler/fiiller/', ad: 'fiiller', baslik: (n) => `İngilizce Fiiller: ${n} Sık Kullanılan Fiil ve Anlamı`,
    giris: 'Günlük hayatta en çok kullanılan İngilizce fiiller: satmak, satın almak, oturmak, çekmek, itmek, yıkamak, buluşmak, kesmek, bulmak, uyumak ve daha fazlası. Her fiilin Türkçe anlamı yanında.',
    ipucu: 'Fiilleri hareketle çalış: push derken it, pull derken çek. Bedenle yapılan hareket, kelimeyi kaslarına da kaydeder.' },
];

/** Tablodaki her satirin "Dinle" dugmesi (tarayicinin Ingilizce sesi). */
const DINLE_COK_JS = `<script>
(function () {
  if (!('speechSynthesis' in window)) { document.querySelectorAll('[data-dinle]').forEach(function (b) { b.hidden = true; }); return; }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-dinle]');
    if (!b) return;
    var u = new SpeechSynthesisUtterance(b.getAttribute('data-dinle'));
    u.lang = 'en-US'; u.rate = 0.85;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  });
})();
</script>`;

function karistir(dizi, tohum) {
  const a = [...dizi];
  let s = tohum;
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const konuYolu = (konu) => KONU_SAYFALARI.find((k) => k.konu === konu)?.yol;

export function konuSayfalari(c) {
  return KONU_SAYFALARI.map((t, i) => {
    const liste = c.tumKartlar.filter((k) => c.konu.get(k.id) === t.konu).sort((a, b) => a.en.localeCompare(b.en, 'en'));
    const n = liste.length;
    const baslik = t.baslik(n);
    const sayfali = liste.filter((k) => c.kartlar.has(k.en));
    const vitrin = sayfali.slice(0, VITRIN).map((k) => c.kartlar.get(k.en));
    const sorular = karistir(liste, (i + 3) * 17).slice(0, 8).map((k, j) => ({
      soru: `<b>${c.esc(k.en)}</b> ne demek?`,
      secenekler: [k.tr, ...karistir(liste.filter((x) => x.tr !== k.tr).map((x) => x.tr), j * 13 + 5).slice(0, 3)],
      dogru: k.tr,
    }));
    const ornek = liste.slice(0, 6).map((k) => `${k.en} (${k.tr})`).join(', ');
    const sss = [
      [t.soru, `Bu sayfada ${n} kelime var. Bazıları: ${c.esc(ornek)}. Bütün liste Türkçe anlamlarıyla yukarıdaki tabloda.`],
      [`${t.ad.charAt(0).toLocaleUpperCase('tr') + t.ad.slice(1)} kelimeleri nasıl kolay ezberlenir?`, `${c.esc(t.ipucu)} Hafızada'da her kelime bir Türkçe çağrışıma ve tek bir sahneye bağlanıyor; tekrarlar da unutmadan hemen önce geliyor.`],
      ['Bu kelimelerin okunuşunu nereden dinlerim?', 'Tablodaki her satırda <b>Dinle</b> düğmesi var; tarayıcının İngilizce sesiyle okunur. ' + (process.env.SITE_KITAP === '0' ? 'Platformda her kelimenin kayıtlı doğru okunuşu var.' : 'Hafızada İngilizce kitabının online sayfalarında her kelimenin sesi var.')],
    ];
    const satir = (k) => {
      const s = c.kartlar.get(k.en);
      return `<tr><td class="en">${s ? `<a href="/kelime/${s.id}/">${c.esc(k.en)}</a>` : c.esc(k.en)}</td><td>${c.esc(k.tr)}</td><td><button class="dinle-kucuk" type="button" data-dinle="${c.esc(k.en)}" aria-label="${c.esc(k.en)} dinle">🔊</button></td></tr>`;
    };
    const kart = (v) => `<a class="hk" href="/kelime/${v.id}/">
        <img src="${v.sayfaResmi}" alt="${c.esc(v.sentence)}" width="400" height="300" loading="lazy">
        <span class="hk-alt"><span class="en">${c.esc(v.en)}</span> <span class="tr">${c.esc(v.tr)}</span>
        <span class="kanca-rozet">${c.esc(v.en)} ≈ ${c.esc(v.hook)}</span>
        <span class="cumle">“${c.esc(v.sentence)}”</span></span></a>`;
    const digerleri = KONU_SAYFALARI.filter((x) => x !== t);
    return {
      yol: t.yol,
      baslik,
      aciklama: `${t.giris.split(': ')[0]}: ${n} kelime, Türkçe anlamları, okunuşu ve mini test.`.slice(0, 155),
      ogTur: 'article',
      icerik:
        c.altBaslik(baslik, c.esc(t.giris), [
          ['Kelimeler', '/kelimeler/'],
          [t.ad.charAt(0).toLocaleUpperCase('tr') + t.ad.slice(1), t.yol],
        ]) +
        `<div class="kap lgs-unite konu-sayfa">
  ${vitrin.length ? `<section><h2>Örnek çağrışımlar</h2>
  <p class="ust-not">Kelimenin sesi Türkçe bir kelimeyi çağrıştırıyor; çağrışımı ve sahneyi hatırla, anlam da gelsin. ${process.env.SITE_KITAP === '0' ? 'Bu konunun bütün çağrışımları ve görselleri platformda.' : ''}</p>
  <div class="hk-izgara">${vitrin.map(kart).join('\n')}</div></section>` : ''}
  <section><div class="baslik-satir"><h2>${n} kelime: İngilizce ve Türkçe</h2><button class="btn btn-beyaz yazdir" type="button" onclick="window.print()">Yazdır / PDF</button></div>
  <div class="tablo-kap"><table class="kelime-tablo">
    <thead><tr><th>İngilizce</th><th>Türkçe</th><th>Dinle</th></tr></thead>
    <tbody>
${liste.map(satir).join('\n')}
    </tbody>
  </table></div>
  <p class="kucuk">Altı çizili kelimelerin ayrı sayfası var: okunuşu, örnek cümleleri ve çağrışımıyla.</p></section>
  <section><h2>Nasıl akılda tutulur?</h2><p>${c.esc(t.ipucu)}</p><p>Daha fazlası için: <a href="/blog/ingilizce-kelime-nasil-ezberlenir/">İngilizce kelime nasıl ezberlenir?</a></p></section>
  <section class="test-bolum"><h2>Mini test</h2>
  <div class="mini-test" data-test="${c.esc(JSON.stringify(sorular))}"><p>Mini test için JavaScript gerekiyor.</p></div></section>
  <nav class="konu-gecis" aria-label="Diğer konular"><h2>Diğer konular</h2>
    ${digerleri.map((x) => `<a href="${x.yol}">${x.ad.charAt(0).toLocaleUpperCase('tr') + x.ad.slice(1)}</a>`).join('\n    ')}
  </nav>
</div>
${c.sssHtml(sss)}
<div class="kap lgs-unite">
  <div class="cagri">${process.env.SITE_KITAP === '0' ? `<p>Bu kelimeler ve daha fazlası platformda: çağrışım, görsel ve doğru okunuşla. Ücretsiz.</p><a class="btn btn-lacivert" href="${c.baslaYol('genel')}" data-basla>Hemen başla</a>` : `<p>Hafıza teknikleri ve görsellerle 1.400 İngilizce kelime: resimli kelime kitabı. Bölüm 1'i ücretsiz dene.</p><a class="btn btn-lacivert" href="/">Kitabı incele</a>`}</div>
</div>`,
      script: c.TEST_JS + DINLE_COK_JS,
      ld: c.jsonld(
        c.kirinti([['Ana sayfa', '/'], ['Kelimeler', '/kelimeler/'], [baslik, t.yol]]),
        {
          '@context': 'https://schema.org',
          '@type': 'DefinedTermSet',
          name: baslik,
          url: `${c.ALAN}${t.yol}`,
          inLanguage: 'en',
          hasDefinedTerm: liste.map((k) => ({ '@type': 'DefinedTerm', name: k.en, description: k.tr })),
        },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: sss.map(([s, cv]) => ({ '@type': 'Question', name: s, acceptedAnswer: { '@type': 'Answer', text: cv.replace(/<[^>]+>/g, '') } })),
        },
      ),
    };
  });
}

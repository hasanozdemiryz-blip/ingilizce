// hafizada.com sitesini (portal deposu) bastan uretir.
//
//   node tools/site.mjs ../hasanozdemiryz-blip.github.io
//
// NEDEN BURADA. Portal deposunda derleme adimi yok; GitHub Pages ham HTML
// servis ediyor. Kaynak (site/) ve uretici bu depoda, cikti portal deposuna
// yaziliyor ve orada commit ediliyor.
//
// NEDEN TEK KABUK. Bir sure yalnizca ana sayfa vardi; yasal sayfalar ayri,
// menusuz ve baska renkteydi — kullanici "ayri bir site gibi" dedi. Simdi her
// sayfa `site/kabuk.html`i kullaniyor: ayni ust menu, ayni footer, ayni stil.
//
// NEDEN GORSELLER DOSYA. Tek sayfa varken gorseller data URI olarak
// gomuluyordu (ek istek olmasin diye). Sayfa sayisi artinca ayni logo her
// sayfada yeniden iniyordu; ayrica gomulu gorsel Google Gorseller'de cikmiyor.

import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { kelimeEk, konular, KONU_ADI, lgsKelimeleri, UNITELER } from './site-veri.mjs';
import { KONU_SAYFALARI, konuSayfalari, konuYolu } from './site-konular.mjs';

/** Microsoft Clarity proje kimligi — platformla ortak dosya (31 Ekim). */
const CLARITY_ID = JSON.parse(fs.readFileSync(new URL('../clarity.config.json', import.meta.url), 'utf8')).id || '';
const PIXEL_ID = JSON.parse(fs.readFileSync(new URL('../meta-pixel.config.json', import.meta.url), 'utf8')).id || '';
import { lgsSayfalari, cocukSayfalari, LGS_TARIH } from './site-bolumler.mjs';

const KOK = path.resolve(import.meta.dirname, '..');
const SITE = path.join(KOK, 'site');
const ALAN = 'https://hafizada.com';
const SUPABASE = 'https://safbupshatjmfxdviwvp.supabase.co';

/**
 * Iletisim formu acik mi. Sunucu tarafi 5 Ekim'de kuruldu (tablo + islev);
 * acil bir durumda `ILETISIM_HAZIR=0` ile formun yerine e-posta baglantisi
 * konabiliyor.
 */
const ILETISIM_HAZIR = process.env.ILETISIM_HAZIR !== '0';

const oku = (p) => fs.readFileSync(path.join(SITE, p), 'utf8');
const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * KITAP (21/27 Ara): SITE_KITAP=0 eski ucretsiz platform sitesini uretir. Varsayilan
 * kitap sitesi: menu "Kitabı al", footer kitap, /en/ kapali (ucretsiz uygulamayi
 * anlatiyordu; kitap Turkce bilenler icin) -> ana sayfaya yonlenir.
 */
const KITAP_SITE = process.env.SITE_KITAP !== '0';
/** Ust menu — masaustunde yatay, telefonda acilir liste. */
const MENU = [
  ['/#yontem', 'Nasıl çalışıyor?'],
  ['/kelimeler/', 'Kelimeler'],
  ['/blog/', 'Blog'],
  ['/#sss', 'SSS'],
  ['/iletisim/', 'İletişim'],
];

/**
 * UC SEKME (18 Ekim): Genel · LGS · Cocuk. Tek uygulama; sekme yalnizca
 * hangi kelimelerin gelecegini belirliyor. Her sekmenin kendi menusu, marka
 * alt yazisi ve rengi var (stil.css `body[data-bolum]`). Ust serit
 * tidalcolors.com'daki marka sekmelerinden: kucuk "HAFIZADA" + bolum adi.
 */
/**
 * COCUK YAYINDA DEGIL (4 Kasim): kod ve sayfalar duruyor, canlida gorunmuyor.
 * false iken: serit/menu/altbilgi/ana sayfa kartinda yok, /cocuk/ sayfalari
 * uretilmiyor, eski /cocuk/ adresleri ana sayfaya yonleniyor. Acmak icin true.
 */
const COCUK_YAYINDA = false;
/**
 * LGS YAYINDA DEGIL (21 Ara, Hasan: "LGS kismi simdilik kalkacak"). Kitap sitesinde
 * (SITE_KITAP acik) /lgs/ sayfalari ve LGS blog yazilari uretilmiyor, eski adresleri
 * yonleniyor (sayfalar -> /, yazilar -> /blog/), ust sekme seridi yok. Kaynaklar duruyor;
 * LGS kitabi gelince LGS_YAYINDA = true. SITE_KITAP=0 (eski site) LGS'yi acik birakir.
 */
const LGS_YAYINDA = process.env.SITE_KITAP === '0';
const TUM_BOLUMLER = {
  genel: { ad: 'Genel', en: 'General', marka: 'İngilizce', ana: '/' },
  lgs: { ad: 'LGS', en: 'LGS', marka: 'LGS İngilizce', ana: '/lgs/' },
  cocuk: { ad: 'Çocuk', en: 'Kids', marka: 'Çocuklar için', ana: '/cocuk/' },
};
const BOLUMLER = {
  genel: TUM_BOLUMLER.genel,
  ...(LGS_YAYINDA ? { lgs: TUM_BOLUMLER.lgs } : {}),
  ...(COCUK_YAYINDA ? { cocuk: TUM_BOLUMLER.cocuk } : {}),
};
/** Uygulamaya gecis: bolum parametresi uygulama sekmeleri gelince (Faz 3) okunacak. */
// Bolum her zaman adreste: platformda bolum gecisi yok, hangi sekmeden girildiyse o acilir (31 Ekim).
const baslaYol = (bolum) => `/ingilizce/?basla=1&amp;bolum=${bolum || 'genel'}`;

const MENU_LGS = [
  ['/lgs/#uniteler', 'Üniteler'],
  ['/lgs/ornek-kelimeler/', 'Örnekler'],
  ['/lgs/cikmis-sorulardaki-kelimeler/', 'Çıkmış kelimeler'],
  ['/lgs/#yontem', 'Nasıl çalışıyor?'],
  ['/lgs/#veli', 'Veliler için'],
  ['/lgs/#sss', 'SSS'],
];
const MENU_COCUK = [
  ['/cocuk/#siniflar', 'Sınıflar'],
  ['/cocuk/#yontem', 'Nasıl çalışıyor?'],
  ['/cocuk/#veli', 'Veliler için'],
  ['/cocuk/#sss', 'SSS'],
];

function bolumSeridi(aktif, dil) {
  const en = dil === 'en';
  // Tek bolum kaldiysa (LGS kapali) sekme seridi anlamsiz.
  if (Object.keys(BOLUMLER).length < 2) return '';
  return `<nav class="bolum-serit" aria-label="${en ? 'Sections' : 'Bölümler'}">
  <div class="kap">
${Object.entries(BOLUMLER)
  .map(
    ([k, b]) =>
      `    <a class="sekme sekme-${k}" href="${b.ana}"${k === aktif ? ' aria-current="page"' : ''}><span class="ust">HAFIZADA</span><span class="ad">${en ? b.en : b.ad}</span></a>`,
  )
  .join('\n')}
  </div>
</nav>`;
}

/** Footer'daki "Ogren" sutunu. */
const OGREN = [
  ['/kelimeler/', 'Kelime listesi'],
  ...(LGS_YAYINDA ? [['/lgs/', 'LGS kelimeleri']] : []),
  ...(COCUK_YAYINDA ? [['/cocuk/', 'Çocuklar için']] : []),
  ['/blog/turkceye-benzeyen-ingilizce-kelimeler/', 'Türkçeye benzeyen kelimeler'],
  ['/blog/ses-kancasi-yontemi/', 'Çağrışım yöntemi'],
  ['/blog/', 'Blog'],
];

/**
 * INGILIZCE ANA SAYFA (/en/). Yalnizca ana sayfanin Ingilizcesi var: blog,
 * kelime sayfalari ve yasal metinler Turkce kitle icin. Ingilizce menu bu
 * yuzden sayfa ici bolumlere gidiyor; Turkce sayfalara giden baglantilar
 * "(Turkish)" diye isaretli — tiklayan neyle karsilasacagini bilsin.
 */
const MENU_EN = [
  ['/en/#yontem', 'How it works'],
  ['/en/#neden', 'Why it works'],
  ['/en/#sss', 'FAQ'],
  ['/en/#iletisim', 'Contact'],
];
const OGREN_EN = [
  ['/en/#kancalar', 'Hook examples'],
  ['/en/#sss', 'FAQ'],
  ['/kelimeler/', 'Word list (Turkish)'],
  ['/blog/', 'Blog (Turkish)'],
];

/** Kabugun (ust menu, footer) metinleri — `__K_<AD>__`. */
const KABUK = {
  tr: {
    GIRIS: 'Giriş yap',
    ANA: '/',
    ANA_ARIA: 'Hafızada İngilizce ana sayfa',
    ANA_MENU: 'Ana menü',
    BASLA: 'Hemen başla',
    MENU: 'Menü',
    ALT_TANIM:
      'Görselleştirilmiş hafıza tekniğiyle İngilizce: her kelimeyi sesiyle ya da yazılışıyla bir Türkçe kelimeye bağla. Ezber yok, reklam yok, ücretsiz.',
    UYGULAMA: 'Platform',
    NASIL: 'Nasıl çalışıyor?',
    NEDEN: 'Neden işe yarıyor?',
    NEDEN_YOL: '/blog/ses-kancasi-yontemi/',
    OGREN: 'Öğren',
    YARDIM: 'Yardım',
    ILETISIM_YOL: '/iletisim/',
    ILETISIM: 'İletişim',
    GIZLILIK: 'Gizlilik Politikası',
    KOSULLAR: 'Kullanım Koşulları',
    KVKK: 'KVKK Aydınlatma Metni',
    CEREZ: 'Çerez tercihleri',
    CEREZ_METIN: 'Size daha iyi bir deneyim sunmak için çerezler kullanıyoruz.',
    CEREZ_AYRINTI: 'Çerez Politikası',
    CEREZ_RET: 'Reddet',
    CEREZ_KABUL: 'Kabul et',
    ALT_SLOGAN: 'Ücretsiz · Reklamsız · Telefonda ve bilgisayarda',
  },
  en: {
    GIRIS: 'Log in',
    ANA: '/en/',
    ANA_ARIA: 'Hafızada İngilizce home',
    ANA_MENU: 'Main menu',
    BASLA: 'Get started',
    MENU: 'Menu',
    ALT_TANIM:
      'Learn English words by linking them to similar-sounding Turkish words. No rote learning, no ads, free.',
    UYGULAMA: 'Platform',
    NASIL: 'How it works',
    NEDEN: 'Why it works',
    NEDEN_YOL: '/en/#neden',
    OGREN: 'Learn',
    YARDIM: 'Help',
    ILETISIM_YOL: '/en/#iletisim',
    ILETISIM: 'Contact',
    GIZLILIK: 'Privacy Policy (Turkish)',
    KOSULLAR: 'Terms of Use (Turkish)',
    KVKK: 'KVKK Notice (Turkish)',
    CEREZ: 'Cookie preferences',
    CEREZ_METIN: 'We use cookies to give you a better experience.',
    CEREZ_AYRINTI: 'Cookie Policy',
    CEREZ_RET: 'Decline',
    CEREZ_KABUL: 'Accept',
    ALT_SLOGAN: 'Free · No ads · On your phone and computer',
  },
};

if (KITAP_SITE) {
  Object.assign(KABUK.tr, {
    BASLA: 'Kitabı al',
    UYGULAMA: 'Kitap',
    NASIL: 'Nasıl çalışılır?',
    NEDEN: 'Çağrışım yöntemi',
    ALT_TANIM: 'Hafıza teknikleri ve görsellerle 1.400 İngilizce kelime. Telefonda açılan resimli kelime kitabı ve online alıştırmaları.',
    ALT_SLOGAN: 'Ödeme Shopier ile · Bölüm 1 ücretsiz',
  });
}

const DUNYA =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19"/><path d="M12 2.5c2.6 2.7 3.9 5.9 3.9 9.5s-1.3 6.8-3.9 9.5c-2.6-2.7-3.9-5.9-3.9-9.5s1.3-6.8 3.9-9.5z"/></svg>';

/**
 * Dil secici (lacivert menu; telefonda acilir menude). Ingilizcesi olmayan Turkce sayfada EN, Ingilizce
 * ana sayfaya gidiyor. Tiklaninca secim uygulamaya da yaziliyor (kabuk.html).
 */
function dilSecici(dil, trYol, enYol) {
  if (KITAP_SITE) return '';
  const bag = (kod, yol, ad, baslik) =>
    `<a href="${yol}" hreflang="${kod}" lang="${kod}" title="${baslik}" data-dil="${kod}"${dil === kod ? ' aria-current="true"' : ''}>${ad}</a>`;
  return `    <div class="dil" role="group" aria-label="Dil / Language">
      ${DUNYA}
      <span class="dil-kutu">${bag('tr', trYol, 'TR', 'Türkçe')}${bag('en', enYol, 'EN', 'English')}</span>
    </div>`;
}

/** Ana sayfanin iki dili birbirini gosteriyor; Google dogru olani sunsun. */
const HREFLANG = [
  `<link rel="alternate" hreflang="tr" href="${ALAN}/">`,
  `<link rel="alternate" hreflang="en" href="${ALAN}/en/">`,
  `<link rel="alternate" hreflang="x-default" href="${ALAN}/">`,
].join('\n');

/**
 * Sik sorulan sorular. Ana sayfada acilir liste, ayni metin Google'a
 * FAQPage yapisal verisi olarak da gidiyor — iki kopya ayrismasin diye tek yer.
 */
const SSS_ESKI = [
  [
    'Hafızada İngilizce nedir?',
    'Görselleştirilmiş hafıza tekniğiyle İngilizce kelime öğreten ücretsiz bir online eğitim platformu. Her kelimeyi sesiyle ya da yazılışıyla bir Türkçe kelimeye ve tek bir sahneye bağlıyorsun; ezberlemiyorsun.',
  ],
  [
    'Çağrışım ne demek?',
    'İngilizce kelimenin aklına getirdiği Türkçe kelime. Sesten gelebilir: sell (satmak) ≈ sel, “Sel gelmeden evini sattı.” Yazılıştan da gelebilir: delicious kelimesinin içinde “deli” yazıyor, “Deli aşçının yemeği lezzetli çıktı.” Sahneyi hatırlayınca anlam da geliyor.',
  ],
  [
    'Ücretli mi?',
    'Hayır. Hafızada İngilizce ücretsiz ve reklamsız.',
  ],
  [
    'Üye olmam gerekiyor mu?',
    'Hayır, üye olmadan hemen başlayabilirsin. Üye olursan ilerlemen hesabında saklanır; telefonda başlayıp bilgisayarda kaldığın yerden devam edersin.',
  ],
  [
    'Telaffuzu da öğrenebilir miyim?',
    'Evet. Çağrışım anlamı hatırlatır, telaffuzu değil; o yüzden her kelimenin doğru sesini dinlersin ve son basamakta kelimeyi yalnızca duyarak tanırsın.',
  ],
  [
    'Günde ne kadar zaman ayırmalıyım?',
    'Günde 5, 10 ya da 15 yeni kelime seçebilirsin. Bir ders birkaç dakika sürer. Günlük hedef dolunca yeni kelimeler ertesi gün açılır; istersen Egzersiz’de dilediğin kadar çalışırsın.',
  ],
  [
    'Hangi seviyeler var?',
    'Genel İngilizce iki seviyeli: Başlangıç (A1–A2) ve Orta (B1 ve üstü). Seviye, kelimenin Oxford 3000/5000 listesindeki CEFR düzeyine göre belirleniyor.',
  ],
  [
    'Hangi cihazlarda çalışıyor?',
    'Telefonun ve bilgisayarının tarayıcısında çalışır. Ana ekrana ekleyip uygulama gibi kullanabilirsin; internet yokken de açılır.',
  ],
  /* 14 Ara: "LGS için de var mı?" cikti — Genel ana sayfasinda LGS yok (ust sekme yeter). */
];

/** SSS'nin Ingilizcesi — sira ve kapsam ayni. */
/*
  KITAP (21 Ara, Hasan): ana sayfa kitap satis sayfasi (site/sayfalar/kitap.html).
  SITE_KITAP=0 ile eski ana sayfa uretilir. Satis gunu Shopier baglantisi
  KITAP_AL'a yazilir; bos kalirsa dugme sayfadaki "Kitabi al" bolumune iner.
*/
const SHOPIER_DOSYA = path.join(SITE, 'shopier.txt');
const KITAP_AL = process.env.KITAP_AL || (fs.existsSync(SHOPIER_DOSYA) ? fs.readFileSync(SHOPIER_DOSYA, 'utf8').trim() : '') || '#satin-al';
if (KITAP_AL !== '#satin-al' && !/^https:\/\/(www\.)?shopier\.com\/\S+$/i.test(KITAP_AL)) throw new Error(`Shopier baglantisi hatali: ${KITAP_AL}`);
const SSS_KITAP = [
  [
    'Kitap nedir?',
    'Telefonda okunmak için hazırlanmış bir PDF: hafıza teknikleri ve görsellerle 1.400 İngilizce kelime. Her kelimede büyük bir resim, okunuşu, anlamı ve kısa bir Türkçe cümle var; 550’den fazla kelimede cümle, kelimeyi bildiğin bir Türkçe kelimeye de bağlıyor. Bölümler 12 kelimelik.',
  ],
  [
    'Çağrışım ne demek?',
    'İngilizce kelimenin aklına getirdiği Türkçe kelime. Örnek: dirt (kir) kulağa “dert” gibi geliyor, cümlesi “Kir dert oldu.” Kitapta sarı İngilizcesini hatırlatır, kırmızı anlamıdır. Her kelimenin böyle bir benzeri yok; olmayanlarda resim ve cümle anlamı gösterir.',
  ],
  [
    'Kitap bana nasıl gelir?',
    'Ödemeden sonra senin adına hazırlanan PDF ve online erişim kodun sana gönderilir.',
  ],
  [
    'Online kısım ne işe yarıyor? Zorunlu mu?',
    'Zorunlu değil. Her bölümün online sayfasında kelimelerin sesleri, 4 alıştırma (eşleştirme, ters seçmeli, yazma, dinleme), çalıştığın bölümler ve bilemediğin kelimeler var. İstersen yalnız kitaptan, istersen yalnız online çalışırsın.',
  ],
  [
    'Erişim kodu nasıl çalışır?',
    'Kod tek kullanımlık. Uygulamada hesabınla girip kodu yazarsın; kitap o hesaba süresiz bağlanır. Aynı hesapla başka cihazdan da açılır.',
  ],
  [
    'Satın almadan önce deneyebilir miyim?',
    'Evet. Bölüm 1 online olarak herkese açık: 12 kelime, sesleri ve 4 alıştırma.',
  ],
  [
    'Tablette ya da bilgisayarda okunur mu?',
    'Kitap telefon ekranına göre tasarlandı; tablette de rahat okunur. Online sayfalar telefonda da bilgisayarda da açılır.',
  ],
  [
    'İade var mı?',
    'Ödeme Shopier ile yapılır; iade Shopier’in koşullarına göre işler.',
  ],
  [
    'LGS kelimeleri de var mı?',
    'Bu kitap günlük İngilizce için. LGS kelime kitabı ayrı olarak hazırlanıyor.',
  ],
];
const SSS = KITAP_SITE ? SSS_KITAP : SSS_ESKI;

const SSS_EN = [
  [
    'What is Hafızada İngilizce?',
    'A free app that teaches English words by linking each one to a similar-sounding Turkish word and a single image. You don’t memorize the word; you attach it to a sound and a scene.',
  ],
  [
    'What is a sound hook?',
    'A Turkish word that sounds like the English word. For example, sell ≈ sel (flood): “He sold his house before the flood came.” Remember the scene and the meaning comes with it.',
  ],
  ['Is it paid?', 'No. Hafızada İngilizce is free and has no ads.'],
  [
    'Do I need an account?',
    'No, you can start right away without one. With an account your progress is saved, so you can start on your phone and continue on your computer.',
  ],
  [
    'Can I learn pronunciation too?',
    'Yes. The hook reminds you of the meaning, not the pronunciation, so you hear the correct sound of every word, and in the last step you recognize the word by sound alone.',
  ],
  [
    'How much time should I spend a day?',
    'Choose 5, 10 or 15 new words a day. A lesson takes a few minutes, and the app brings each review back just before you’d forget it.',
  ],
  [
    'Which levels are there?',
    'General English has two levels: Beginner (A1–A2) and Intermediate (B1 and up). A word’s level follows its CEFR level in the Oxford 3000/5000 lists.',
  ],
  [
    'Which devices does it work on?',
    'It runs in the browser on your phone and computer. Add it to your home screen to use it like an app; it opens even without internet.',
  ],
  [
    COCUK_YAYINDA ? 'Is there something for exams and kids?' : 'Is there something for exams?',
    COCUK_YAYINDA ? 'Yes. The LGS tab covers the 8th-grade national exam vocabulary unit by unit, and the Kids tab is being prepared for grades 2–6 (both in Turkish).' : 'Yes. The LGS tab covers the 8th-grade national exam vocabulary unit by unit (in Turkish).',
  ],
];

/** Kahraman slider: urun degil INSAN (bkz. NOTLAR). */
const KISILER = [
  { dosya: 'otobus', an: 'Otobüste dört dakika', sure: 'Bir durak arası beş kelime',
    en: { an: 'Four minutes on the bus', sure: 'Five words between two stops' } },
  { dosya: 'kahve', an: 'Kahve molasında', sure: 'Ezber yok. Bağlıyorsun, kalıyor.',
    en: { an: 'On a coffee break', sure: 'No memorizing. You link it, it stays.' } },
  { dosya: 'ogrenci', an: 'Sırada beklerken', sure: 'Telefon açık, çağrışım hazır',
    en: { an: 'Waiting in line', sure: 'Phone out, hook ready' } },
  { dosya: 'kanepe', an: 'Akşam kanepede', sure: 'Günlük hedef dolunca gün kapanıyor',
    en: { an: 'On the couch at night', sure: 'Hit your daily goal and the day is done' } },
];

/**
 * KELIME SAYFALARI: setin TAMAMI (18 Ekim; once yalnizca 20 "vitrin" kelime).
 *
 * 5 Ekim'de iki cekince vardi: cagrisimlar urunun degeri, toplu acmak
 * kopyalanmayi kolaylastirir; ayni sablondan yuzlerce ince sayfa Google'in
 * "toplu uretilmis" saydigi turden olabilir. Search Console (18 Ekim) kelime
 * sayfalarinin gosterim aldigini ama tiklanmadigini gosterdi: "X ne demek"
 * aramasini Google kendi kutusuyla yanitliyor, sayfa da inceydi. Kullanici
 * hepsini acmayi onayladi; ince olmasin diye her sayfaya okunus, Ingilizce
 * ornek cumle + ceviri, konu, LGS unitesi ve mini test eklendi
 * (tools/kelime-ek.txt). Eski 20 adres degismedi.
 *
 * 19 Ekim: "her seyi verme" — yalniz 50 sayfa. Yayindaki 20 (Search
 * Console'da gosterim aliyorlar) + siklik, mufredat ve Google onerisiyle
 * secilen 30 (tools/arama-sinyal.json). Gerisi platformda.
 */
const SAYFA_KELIMELERI = [
  'far', 'sell', 'door', 'salt', 'dust', 'sick', 'bad', 'car', 'eye', 'fish',
  'dark', 'deep', 'cup', 'coat', 'boat', 'box', 'brother', 'foot', 'full', 'safe',
  'put', 'bowl', 'branch', 'lead', 'short', 'table', 'cut', 'gate', 'jam', 'feed',
  'crack', 'pass', 'wash', 'meet', 'belt', 'rule', 'pillow', 'thunder', 'storm', 'hook',
  'bag', 'fork', 'cap', 'season', 'freeze', 'towel', 'spin', 'arm', 'lamp', 'torch',
];

/**
 * Kanca bolumunun havuzu: kancasi en net anlasilan dokuz kart — YALNIZCA
 * sitede sayfasi olan (VITRIN) kelimelerden. Disaridan bir kelime ana
 * sayfada donerse, sakladigimiz kancalari orada gostermis oluruz;
 * derleme bu durumda durur (bkz. `derle`).
 */
// 11 Ara: basit kelimeler (sell, car, fish) yerine Instagram'da tutan / cagrisimi guclu olanlar.
const HAVUZ = ['storm', 'pillow', 'thunder', 'torch', 'freeze', 'towel', 'branch', 'crack', 'sell'];

/** Ana sayfadaki mini ders: uc kart, sonra ILKININ sorusu. Havuzdan. */
const DENEME = ['storm', 'pillow', 'thunder'];
const DENEME_METIN = {
  tr: {
    etiket: 'Kendin dene',
    sonraki: 'Sonraki',
    simdiSen: 'Şimdi sen',
    kayboldu: 'Kart kayboldu.',
    soru: '{en} ne demekti?',
    dogruBaslik: 'Hatırladın.',
    dogruMetin: 'Ezberlemedin, bağladın. Platformda her gün yeni kelimeler böyle geliyor.',
    yanlisBaslik: 'Doğrusu: {tr}',
    yanlisMetin: 'Çağrışım: {en} ≈ {hook}. Birkaç tekrarda oturuyor.',
    devam: 'Devam et',
  },
  en: {
    etiket: 'Try it',
    sonraki: 'Next',
    simdiSen: 'Your turn',
    kayboldu: 'The card is gone.',
    soru: 'What did {en} mean?',
    dogruBaslik: 'You remembered.',
    dogruMetin: 'No memorizing, just a link. The app brings new words like this every day.',
    yanlisBaslik: 'It means: {tr}',
    yanlisMetin: 'Memory hook: {en} ≈ {hook}. It settles in after a few reviews.',
    devam: 'Keep going',
  },
};
const GORUNEN = 3;

/** Bolum cizimleri: brand/anasayfa/<ad>.png */
const CIZIMLER = { telaffuz: 'IK_TELAFFUZ', merdiven: 'IK_MERDIVEN' };
/**
 * "Neden ise yariyor"un ilk karti: yontemin kendisi, snake karti. Cizim
 * degil kart gorseli — "baglanti" fikrini en iyi bu sahne anlatiyor.
 */
const NEDEN_KART = 'snake';

/** Yasal sayfalar: kaynak site/yasal/, eski adres uygulama deposunda yonlendirme. */
const YASAL = [
  {
    dosya: 'gizlilik',
    baslik: 'Gizlilik Politikası',
    aciklama: 'Hafızada İngilizce hangi verileri tutar, nerede saklar ve nasıl silersin.',
  },
  {
    dosya: 'kullanim-kosullari',
    baslik: 'Kullanım Koşulları',
    aciklama: 'Hafızada İngilizce platformunun kullanım koşulları.',
  },
  {
    dosya: 'kvkk',
    baslik: 'KVKK Aydınlatma Metni',
    aciklama: '6698 sayılı KVKK kapsamında Hafızada İngilizce aydınlatma metni.',
  },
];

/**
 * Iletisim bolumu, form ve ana sayfa betiginin Ingilizcesi. Bu parcalar
 * kucuk ve iki dilde ayni yapida; ayri dosya yerine metin degistirme.
 * Eslesmeyen bir metin derlemeyi durduruyor (bkz. `enParcaDenetle`) —
 * Turkce dosyada metin degisirse burasi da guncellensin, sessizce Turkce
 * kalmasin.
 */
const EN_PARCA = [
  [
    'Bir öneri, bir hata ya da aklına takılan bir kelime… Mesajın doğrudan bize ulaşır, en kısa sürede dönüş yaparız.',
    'A suggestion, a bug or a word on your mind… Your message comes straight to us, and we’ll get back to you soon.',
  ],
  ["Instagram'dan da yazabilirsin:", 'You can also reach us on Instagram:'],
  ['<label>Adın', '<label>Your name'],
  ['<label>E-posta adresin', '<label>Your email'],
  ['<label>Mesajın', '<label>Your message'],
  ['Bu alanı boş bırak', 'Leave this field empty'],
  ['type="submit">Gönder</button>', 'type="submit">Send</button>'],
  ["'Adını ve mesajını yazman gerekiyor.'", "'Please enter your name and message.'"],
  ["'E-posta adresin geçerli görünmüyor.'", "'Your email address doesn’t look valid.'"],
  ["'Gönderiliyor…'", "'Sending…'"],
  [
    "'Teşekkürler, mesajın bize ulaştı. En kısa sürede dönüş yapacağız.'",
    "'Thanks, we got your message. We’ll get back to you soon.'",
  ],
  [
    "'Kısa sürede çok mesaj gönderildi. Biraz sonra tekrar dene.'",
    "'Too many messages in a short time. Please try again shortly.'",
  ],
  [
    "'Mesaj gönderilemedi. Biraz sonra tekrar dene ya da Instagram\\'dan yaz.'",
    "'Your message couldn’t be sent. Try again shortly or message us on Instagram.'",
  ],
  ["dugme.textContent = 'Gönder';", "dugme.textContent = 'Send';"],
  ["(n + 1) + '. görsel'", "'Slide ' + (n + 1)"],
  ['<h2>Sık sorulan sorular</h2>', '<h2>Frequently asked questions</h2>'],
];
/** Yalnizca e-posta yedegi acikken (ILETISIM_HAZIR=0) gecen parcalar. */
const EN_PARCA_YEDEK = [
  [
    'Mesajını e-postayla gönderebilirsin; doğrudan bize ulaşır.',
    'You can send your message by email; it comes straight to us.',
  ],
  ['>E-posta gönder</a>', '>Send an email</a>'],
];

function ingilizceye(metin) {
  let s = metin;
  for (const [tr, en] of [...EN_PARCA, ...EN_PARCA_YEDEK]) s = s.split(tr).join(en);
  return s;
}

/** Her Ingilizce parca kaynakta bulundu mu — bulunmadiysa Turkce metin degismis. */
function enParcaDenetle(kaynaklar) {
  const birlesik = kaynaklar.join('\n');
  const eksik = EN_PARCA.filter(([tr]) => !birlesik.includes(tr)).map(([tr]) => tr);
  if (eksik.length) {
    throw new Error(`Ingilizceye cevrilemeyen parca (Turkce metin degismis): ${eksik.join(' | ')}`);
  }
}

// --- Yardimcilar ------------------------------------------------------------

async function zeminTonu(dosya) {
  const { data } = await sharp(dosya)
    .extract({ left: 4, top: 4, width: 8, height: 8 })
    .raw()
    .toBuffer({ resolveWithObject: true });
  const kanal = (i) =>
    Math.round([...Array(64).keys()].reduce((t, k) => t + data[k * 3 + i], 0) / 64);
  return `#${[kanal(0), kanal(1), kanal(2)].map((x) => x.toString(16).padStart(2, '0')).join('')}`;
}

function yaz(hedef, yol, icerik) {
  const tam = path.join(hedef, yol);
  fs.mkdirSync(path.dirname(tam), { recursive: true });
  fs.writeFileSync(tam, icerik);
}

async function webpYaz(hedef, yol, kaynak, g, y, fit = 'cover') {
  const tam = path.join(hedef, yol);
  fs.mkdirSync(path.dirname(tam), { recursive: true });
  await sharp(kaynak).resize(g, y, { fit }).webp({ quality: 82 }).toFile(tam);
  return `/${yol}`;
}

const jsonld = (...nesneler) =>
  nesneler
    .map((n) => `<script type="application/ld+json">${JSON.stringify(n)}</script>`)
    .join('\n');

const KURULUS = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Hafızada İngilizce',
  url: `${ALAN}/`,
  logo: `${ALAN}/varliklar/logo-512.png`,
  sameAs: ['https://www.instagram.com/hafizadaingilizce'],
};

const kirinti = (sayfalar) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: sayfalar.map(([ad, yol], i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: ad,
    item: `${ALAN}${yol}`,
  })),
});

const menuHtml = (liste, girinti) =>
  liste.map(([href, ad]) => `${girinti}<a href="${href}">${ad}</a>`).join('\n');

const buyukHarf = (s) => s.charAt(0).toLocaleUpperCase('tr') + s.slice(1);
const enBuyuk = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/** LGS kapaliyken /lgs/ ve gizli yazilara giden baglantilar duz metin olur (bos adres birakmasin). */
function lgsBagSok(html, gizliYazilar) {
  if (LGS_YAYINDA) return html;
  const hedef = `(?:/lgs/[^"]*|/blog/(?:${gizliYazilar.join('|') || '-'})/)`;
  return html
    // "Ay ay plan: <a>...</a>" gibi yalniz baglanti icin kurulmus cumle tumden gider
    .replace(new RegExp(`\\s*(?:\\d+\\.\\s)?[^.!?>"]*:\\s*<a href="${hedef}">[^<]*</a>\\.?`, 'g'), '')
    .replace(/<a href="\/lgs\/[^"]*">(.*?)<\/a>/g, '$1')
    .replace(/<a href="\/blog\/([^/"]+)\/">(.*?)<\/a>/g, (tam, k, ic) => (gizliYazilar.includes(k) ? ic : tam));
}

/**
 * Blog yazilari: site/blog/<kisa-ad>.html. Ilk satirdaki HTML yorumu
 * yazinin kunyesi (JSON): baslik, aciklama, tarih, ozet. Istege bagli (31 Ekim, SEO):
 * seoBaslik (<title>, ~60 harf), guncelleme (dateModified), sss [[soru, cevap]...]
 * (yazinin sonunda SSS + FAQPage), bolum: 'lgs' (cagri LGS'ye, sekme LGS), ilgili [kisa...].
 */
function blogYazilari() {
  const klasor = path.join(SITE, 'blog');
  return fs
    .readdirSync(klasor)
    .filter((f) => f.endsWith('.html'))
    .map((f) => {
      const ham = fs.readFileSync(path.join(klasor, f), 'utf8');
      const m = ham.match(/^<!--(\{.*?\})-->\n/s);
      if (!m) throw new Error(`${f}: kunye yorumu yok`);
      return { kisa: f.replace(/\.html$/, ''), ...JSON.parse(m[1]), govde: ham.slice(m[0].length) };
    })
    // `sira` kunyede elle veriliyor: ayni gun yazilan yazilarin okunma sirasi.
    .sort((a, b) => (a.tarih < b.tarih ? 1 : a.tarih > b.tarih ? -1 : (a.sira ?? 99) - (b.sira ?? 99)));
}

/** "Dinle": tarayicinin kendi Ingilizce sesi. Desteklenmiyorsa dugme gizleniyor. */
const DINLE_JS = `<script>
(function () {
  var b = document.querySelector('[data-dinle]');
  if (!b) return;
  if (!('speechSynthesis' in window)) { b.hidden = true; return; }
  b.addEventListener('click', function () {
    var u = new SpeechSynthesisUtterance(b.getAttribute('data-dinle'));
    u.lang = 'en-US';
    u.rate = 0.85;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  });
})();
</script>`;

const HOPARLOR =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>';

/**
 * Kelime sayfasinin aciklama metni. Kanca kelimenin kendisiyse (basket,
 * bitter) "dilimize gecmis" anlatimi; degilse ses benzerligi + sahne.
 */
function kelimeAciklama(k) {
  const En = enBuyuk(k.en);
  const ayni = k.hook.toLocaleLowerCase('tr') === k.en.toLowerCase();
  const bag = ayni
    ? `<p><b>${k.en}</b> kelimesi Türkçede de kullanılıyor; tanıdık geldiyse sebebi bu. Akılda tutmak için sahneyi hatırla: <i>“${esc(k.sentence)}”</i></p>`
    : `<p><b>${k.en}</b> kulağa Türkçedeki <b>${esc(k.hook)}</b> gibi geliyor. Bu benzerliği anlamla birleştiren sahneyi gözünün önüne getir: <i>“${esc(k.sentence)}”</i> ${En} sesini bir dahaki duyuşunda aklına önce ${esc(k.hook)}, hemen ardından <b>${esc(k.tr)}</b> gelecek.</p>`;
  return `<div class="aciklama">
      <h2>${En} nasıl akılda kalır?</h2>
      ${bag}
      <p>Kelimenin sesiyle ya da yazılışıyla bir Türkçe kelime arasında kurulan bu bağa <a href="/blog/ses-kancasi-yontemi/">çağrışım</a> diyoruz; yöntemin adı görselleştirilmiş hafıza tekniği. Çağrışım anlamı hatırlatır; doğru okunuş için <b>Dinle</b> düğmesine bas.</p>
    </div>`;
}

// --- Uretim ------------------------------------------------------------------

/**
 * MINI TEST (kelime ve unite sayfalari): `data-test` icinde soru listesi —
 * {soru (HTML), secenekler, dogru}. Secenekler tarayicida karisiyor; ilk
 * secenek her zaman dogrusu oldugu icin sunucuda sira verilmiyor.
 */
const TEST_JS = `<script>
(function () {
  function karistir(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  document.querySelectorAll('[data-test]').forEach(function (kutu) {
    var sorular = JSON.parse(kutu.getAttribute('data-test'));
    var i = 0, dogru = 0;
    function goster() {
      kutu.innerHTML = '';
      if (i >= sorular.length) {
        var s = document.createElement('p'); s.className = 'test-sonuc';
        s.innerHTML = '<b>' + dogru + ' / ' + sorular.length + '</b> doğru. ' + (dogru === sorular.length ? 'Harika!' : 'Kaçırdıklarına yukarıdan bir daha bak.');
        var t = document.createElement('button'); t.type = 'button'; t.className = 'btn btn-beyaz'; t.textContent = 'Tekrar çöz';
        t.onclick = function () { i = 0; dogru = 0; goster(); };
        kutu.appendChild(s); kutu.appendChild(t); return;
      }
      var q = sorular[i];
      var sira = document.createElement('p'); sira.className = 'test-sira'; sira.textContent = 'Soru ' + (i + 1) + ' / ' + sorular.length;
      var soru = document.createElement('p'); soru.className = 'test-soru'; soru.innerHTML = q.soru;
      var izgara = document.createElement('div'); izgara.className = 'test-secenekler';
      var geri = document.createElement('p'); geri.className = 'test-geri'; geri.setAttribute('aria-live', 'polite');
      karistir(q.secenekler).forEach(function (yazi) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'secenek'; b.textContent = yazi;
        b.onclick = function () {
          var bildi = yazi === q.dogru;
          if (bildi) dogru++;
          izgara.querySelectorAll('button').forEach(function (d) {
            d.disabled = true;
            if (d.textContent === q.dogru) d.classList.add('dogru');
          });
          if (!bildi) b.classList.add('yanlis');
          geri.textContent = bildi ? 'Doğru!' : 'Doğrusu: ' + q.dogru;
          var ileri = document.createElement('button'); ileri.type = 'button'; ileri.className = 'btn btn-sari';
          ileri.textContent = i + 1 < sorular.length ? 'Sonraki' : 'Sonucu gör';
          ileri.onclick = function () { i++; goster(); };
          kutu.appendChild(ileri); ileri.focus();
        };
        izgara.appendChild(b);
      });
      kutu.appendChild(sira); kutu.appendChild(soru); kutu.appendChild(izgara); kutu.appendChild(geri);
    }
    goster();
  });
})();
</script>`;

/** Ornek cumlede kelimeyi bosluga cevir (cekimli halleri de: shoot → shot degil, shoots/shooting evet). */
function bosluklu(cumle, en) {
  // Kelimeler yalnizca harf: kacis gerekmiyor. Ikinci harf tekrarli cekim (stopped) de.
  const re = new RegExp(`\\b${en}(?:${en.at(-1)})?(?:s|es|ed|d|ing)?\\b`, 'i');
  return re.test(cumle) ? cumle.replace(re, '……') : null;
}

/**
 * 18 Ekim guvenlik turunda cumlesi/kancasi degisen kartlar (bkz.
 * tools/guvenlik-cumleleri.mjs). Gorselleri hala ESKI sahne (ornegin gun:
 * silahli siluet); yeniden uretilene kadar sitede sayfalari yok. Gorsel
 * gelince listeden cikar.
 */
const GORSEL_YENILENECEK = ['rob'];

/** Uretilen klasorler — her derlemede bastan yaziliyor, eskisi kalmasin. */
const URETILEN = ['varliklar', 'kelime', 'kelimeler', 'blog', 'iletisim', 'gizlilik', 'kullanim-kosullari', 'kvkk', 'en', 'lgs', 'cocuk'];

async function derle(hedef) {
  for (const k of URETILEN) fs.rmSync(path.join(hedef, k), { recursive: true, force: true });
  const surum = Date.now().toString(36);
  const kabuk = oku('kabuk.html');
  const kartlar = JSON.parse(fs.readFileSync(path.join(KOK, 'content/cards.json'), 'utf8'));
  const tumKartlar = kartlar.cards || kartlar;

  // Varliklar
  yaz(hedef, 'varliklar/site.css', oku('stil.css'));
  fs.copyFileSync(path.join(KOK, 'brand/logo-isaret.svg'), path.join(hedef, 'varliklar/logo.svg'));
  // Ana sayfa "Nasil calisiyor?" sessiz dongu (instagram/varliklar/nasil-kullanilir/yap.mjs, 12 Ara)
  for (const f of ['nasil-dongu.mp4', 'nasil-dongu.webp']) fs.copyFileSync(path.join(KOK, 'site/medya', f), path.join(hedef, 'varliklar', f));
  // Kitap satis sayfasi: ornek sayfalar + Poppins (21 Ara)
  fs.mkdirSync(path.join(hedef, 'varliklar/kitap'), { recursive: true });
  for (const f of fs.readdirSync(path.join(KOK, 'site/medya/kitap'))) fs.copyFileSync(path.join(KOK, 'site/medya/kitap', f), path.join(hedef, 'varliklar/kitap', f));
  for (const w of [400, 600, 800, 900]) fs.copyFileSync(path.join(KOK, `public/fonts/poppins-${w}.woff`), path.join(hedef, `varliklar/kitap/poppins-${w}.woff`));
  fs.copyFileSync(
    path.join(KOK, 'brand/logo-isaret-koyu.svg'),
    path.join(hedef, 'varliklar/logo-koyu.svg'),
  );
  fs.copyFileSync(
    path.join(KOK, 'public/apple-touch-icon.png'),
    path.join(hedef, 'varliklar/apple-touch-icon.png'),
  );
  await sharp(path.join(KOK, 'public/icon-512.png')).toFile(path.join(hedef, 'varliklar/logo-512.png'));
  // Favicon (bkz. make-icons.mjs). `.ico` KOKTE: tarayicilar ve Google
  // etiket olmasa da `/favicon.ico`yu soruyor.
  fs.copyFileSync(path.join(KOK, 'public/favicon.ico'), path.join(hedef, 'favicon.ico'));
  fs.copyFileSync(
    path.join(KOK, 'public/favicon-96x96.png'),
    path.join(hedef, 'varliklar/favicon-96x96.png'),
  );

  /*
    Paylasim gorseli (1200x630): kilit + snake karti. Yazi SVG ile
    cizilmiyor — sunucuda Nunito yok, yedek font markayi bozuyordu.
  */
  const kilit = await sharp(path.join(KOK, 'brand/kilit.png')).resize(620).toBuffer();
  const kart = await sharp(path.join(KOK, 'src/assets/cards/snake.webp'))
    .resize(440, 330)
    .toBuffer();
  await sharp({
    create: { width: 1200, height: 630, channels: 3, background: '#fffaf0' },
  })
    .composite([
      { input: kilit, left: 50, top: 222 },
      { input: kart, left: 710, top: 150 },
    ])
    .png()
    .toFile(path.join(hedef, 'varliklar/og.png'));
  const OG = `${ALAN}/varliklar/og.png`;

  // --- Ana sayfa gorselleri ---
  const kanca = async (id) => {
    const k = tumKartlar.find((x) => x.id === id);
    if (!k) throw new Error(`kart bulunamadi: ${id}`);
    return {
      en: k.en,
      tr: k.tr,
      hook: k.hook,
      sentence: k.sentence,
      img: await webpYaz(
        hedef,
        `varliklar/kancalar/${id}.webp`,
        path.join(KOK, 'src/assets/cards', `${id}.webp`),
        520,
        390,
      ),
    };
  };
  const havuz = await Promise.all(HAVUZ.map(kanca));
  const kartGovde = (k) => `
            <div class="resim"><img src="${k.img}" alt="${esc(k.sentence)}" width="520" height="390" loading="lazy"></div>
            <div class="alt">
              <div class="satir">
                <span class="en">${k.en}</span>
                <span class="tr">${k.tr}</span>
                <span class="kanca-rozet">≈ ${k.hook}</span>
              </div>
              <p class="cumle">"${esc(k.sentence)}"</p>
            </div>`;

  const kisiResimleri = await Promise.all(
    KISILER.map((p) =>
      webpYaz(
        hedef,
        `varliklar/kisiler/${p.dosya}.webp`,
        path.join(KOK, 'brand/anasayfa/kisiler', `${p.dosya}.png`),
        960,
        540,
      ),
    ),
  );
  const kisiler = (dil) =>
    KISILER.map((p, i) => {
      const { an, sure } = dil === 'en' ? p.en : p;
      // Ilk sahne hemen gorunuyor: tembel yukleme onu geciktirirdi.
      return `
          <article class="slayt">
            <div class="resim"><img src="${kisiResimleri[i]}" alt="${an}" width="960" height="540"${i ? ' loading="lazy"' : ''}></div>
            <div class="bilgi">
              <p class="an">${an}</p>
              <p class="sure">${sure}</p>
            </div>
          </article>`;
    });

  const formHtml = ILETISIM_HAZIR ? oku('sayfalar/form.html') : oku('sayfalar/form-yerine.html');
  const formJs = ILETISIM_HAZIR
    ? oku('sayfalar/form.js.html').replace('__ILETISIM_ADRESI__', `${SUPABASE}/functions/v1/iletisim`)
    : '';
  const iletisimBolum = (baslik) =>
    oku('sayfalar/iletisim-bolum.html')
      .replace('__ILETISIM_BASLIK__', baslik)
      .replace('__FORM__', formHtml);

  const sssHtml = (sorular) =>
    oku('sayfalar/sss.html').replace(
      '__SSS_MADDELER__',
      sorular
        .map(
          ([s, c]) => `      <details>
        <summary>${s}</summary>
        <p>${c}</p>
      </details>`,
        )
        .join('\n'),
    );

  const cizimler = {};
  for (const [ad, anahtar] of Object.entries(CIZIMLER)) {
    const dosya = path.join(KOK, 'brand/anasayfa', `${ad}.png`);
    cizimler[anahtar] = await webpYaz(hedef, `varliklar/cizimler/${ad}.webp`, dosya, 360, 360);
    cizimler[`ZEMIN_${anahtar.replace('IK_', '')}`] = await zeminTonu(dosya);
  }
  // Gorsel kutuyu kaplamiyor (cizimler gibi ortada); kalan yer onun zemini.
  cizimler.ZEMIN_KANCA = await zeminTonu(path.join(KOK, 'src/assets/cards', `${NEDEN_KART}.webp`));
  cizimler.IK_KANCA = await webpYaz(
    hedef,
    `varliklar/cizimler/kanca.webp`,
    path.join(KOK, 'src/assets/cards', `${NEDEN_KART}.webp`),
    520,
    390,
  );

  /** Ana sayfa govdesi; Ingilizcesi ayni parcalardan, kendi dosyasiyla. */
  /**
   * MINI DERS — kahramanda, sitenin icinde. Ana sayfada uygulamanin tek bir
   * ekrani yoktu; ziyaretci yontemi okuyordu ama yasamiyordu. Uc kart,
   * ardindan ilk kartin sorusu: "haa, hatirladim" ani sitede yasaniyor.
   * Ilk kart sunucuda cizili (sayfa betik olmadan da tam); gerisini
   * anasayfa.js.html suruyor.
   */
  const denemeKartlari = DENEME.map((id) => {
    const k = havuz.find((x) => x.en === id);
    if (!k) throw new Error(`mini ders kelimesi kanca havuzunda yok: ${id}`);
    return k;
  });
  const deneme = (dil) => {
    const m = DENEME_METIN[dil];
    const [ilk, ikinci, ucuncu] = denemeKartlari;
    const veri = {
      kartlar: denemeKartlari,
      secenekler: [ikinci.tr, ilk.tr, ilk.hook, ucuncu.tr],
      dogru: ilk.tr,
      m,
    };
    const noktalar = denemeKartlari
      .map((_, i) => `<span${i === 0 ? ' class="dolu"' : ''}></span>`)
      .join('') + '<span></span>';
    return `<div class="deneme" id="deneme" data-veri="${esc(JSON.stringify(veri))}">
      <span class="etiket">${m.etiket}</span>
      <div class="cerceve" id="deneme-ic">
        <div class="resim"><img src="${ilk.img}" alt="${esc(ilk.sentence)}" width="520" height="390"></div>
        <div class="govde">
          <div class="satir"><span class="en">${ilk.en}</span><span class="tr">${esc(ilk.tr)}</span><span class="kanca-rozet">${ilk.en} ≈ ${esc(ilk.hook)}</span></div>
          <p class="cumle">“${esc(ilk.sentence)}”</p>
          <div class="alt-satir"><div class="adim-nokta">${noktalar}</div><button class="btn btn-sari" type="button" data-ileri>${m.sonraki}</button></div>
        </div>
      </div>
    </div>`;
  };

  /**
   * AFIS — ana sayfanin ilk ekrani (14 Ara, Hasan). Dort slayt; "Hemen basla"
   * slaytlarin DISINDA. Kaydirma #ray/#noktalar/#ileri/#geri ile
   * anasayfa.js.html'deki slider kodunu kullaniyor (EN sayfadaki "anlar" ile ayni).
   * Gorseller eldekiler: kanca kartlari, uygulama ikonlari, kisi sahnesi.
   */
  const AFIS_IKON = [
    ['ogren', 'Tanış'], ['eslestirme', 'Eşleştir'], ['secmeli', 'Anlamını seç'], ['ters', 'İngilizcesini bul'],
    ['harf', 'Harflerini diz'], ['yazma', 'Baştan yaz'], ['ses', 'Dinle, yaz'], ['kartlar', 'Cümlede kullan'],
  ];
  const afisIkon = {};
  for (const [ad] of AFIS_IKON) {
    afisIkon[ad] = await webpYaz(hedef, `varliklar/ikonlar/${ad}.webp`, path.join(KOK, 'src/assets/ikonlar', `${ad}.png`), 96, 96, 'contain');
  }
  const yelpaze = havuz.filter((k) => ['towel', 'branch', 'crack'].includes(k.en));
  const afis = () => {
    const slayt = (sinif, gorsel, baslik, metin, ilk = false) => `
          <article class="slayt afis-slayt ${sinif}">
            <div class="afis-gorsel">${gorsel}</div>
            <div class="afis-metin"><h2>${baslik}</h2><p>${metin}</p></div>
          </article>`;
    const kartlar = yelpaze
      .map((k, i) => `<figure class="yelpaze-kart y${i}"><img src="${k.img}" alt="${esc(k.sentence)}" width="520" height="390"${i ? ' loading="lazy"' : ''}><figcaption><b>${k.en}</b> ≈ ${esc(k.hook)}</figcaption></figure>`)
      .join('');
    const asamalar = AFIS_IKON.map(([ad, yazi], i) => `<li><img src="${afisIkon[ad]}" alt="" width="48" height="48" loading="lazy"><span><i>${i + 1}</i>${yazi}</span></li>`).join('');
    const harf = (dizi, cls) => dizi.split('').map((h) => `<span class="${cls}">${h}</span>`).join('');
    const hata = `<div class="hata-kutu"><p class="hata-etiket">Hatalarını düzelt · 2</p>
              <p class="hata-satir">${harf('dwan', 'karo yanlis')}<em>✕</em></p>
              <p class="hata-satir">${harf('dawn', 'karo dogru')}<em class="ok">✓</em></p>
              <p class="hata-alt">şafak · harf dizme</p></div>`;
    const kolay = `<div class="kolay"><img src="${kisiResimleri[0]}" alt="Otobüste telefondan ders" width="960" height="540" loading="lazy"><p class="kolay-sayi"><b>10</b><span>kelime<br>günde</span></p></div>`;
    return `<div class="gosteri afis" aria-roledescription="slayt gösterisi">
      <div class="cerceve">
        <div class="ray" id="ray">${[
          slayt('s-cagrisim', `<div class="yelpaze">${kartlar}</div>`, 'İngilizce kelimeyi bildiğin bir Türkçe kelimeye bağla.', 'Her kelimenin sesinden ya da yazılışından gelen bir Türkçe çağrışımı ve onu anlatan bir resmi var. Ezber yok, bağ kuruyorsun.', true),
          slayt('s-asama', `<ol class="asamalar">${asamalar}</ol>`, 'Bir kelime, 8 farklı yoldan.', 'Tanış, eşleştir, seç, bul, diz, yaz, dinle, cümlede kullan. Çağrışım her adımda yanında; kelime aklına yerleşiyor.'),
          slayt('s-hata', hata, 'Hata yaptığın yer, tekrar önüne gelir.', 'Hangi kelimede, hangi aşamada zorlandığını biliyoruz. Hatalarını düzeltirken kelime pekişiyor.'),
          slayt('s-kolay', kolay, 'Günde 10 kelime, birkaç dakika.', 'Ücretsiz, reklamsız. Telefondan, üye olmadan hemen başla.'),
        ].join('')}
        </div>
      </div>
      <div class="oklar">
        <button type="button" id="geri" aria-label="Önceki">‹</button>
        <button type="button" id="ileri" aria-label="Sonraki">›</button>
      </div>
      <div class="noktalar" id="noktalar"></div>
    </div>`;
  };

  /** Ana sayfadaki "Kimin icin?" — uc sekmenin kapisi (ic baglanti da). */
  const lgsSayi = lgsKelimeleri().length;
  /** Genel destesi (platform content.ts genelDestesi ile ayni kural): gorselli eski kartlar + Genel'e uygun gorselli LGS kartlari. */
  const genelSayi = (() => {
    const var_ = (k, id) => fs.existsSync(path.join(KOK, k, `${id}.webp`));
    const lgsJson = JSON.parse(fs.readFileSync(path.join(KOK, 'content/lgs.json'), 'utf8'));
    return tumKartlar.filter((k) => var_('src/assets/cards', k.id)).length + lgsJson.kartlar.filter((k) => k.genel && var_('src/assets/cards-lgs', k.id)).length;
  })();
  const binlik = (n) => n.toLocaleString('tr-TR');
  const bolumKartlari = (dil) => {
    const en = dil === 'en';
    if (!LGS_YAYINDA) return ''; // tek bolum kaldi: "Kimin icin" kartlari anlamsiz
    const kart = (b, baslik, metin, alt) =>
      `<a class="bolum-kart bolum-kart-${b}" href="${BOLUMLER[b].ana}"><span class="ust">HAFIZADA</span><span class="ad">${en ? BOLUMLER[b].en : BOLUMLER[b].ad}</span><h3>${baslik}</h3><p>${metin}</p><span class="devam">${alt} →</span></a>`;
    return `<section class="kimin-icin" id="kimin-icin">
  <div class="kap">
    <h2>${en ? 'Who is it for?' : 'Kimin için?'}</h2>
    <p class="ust">${en ? (COCUK_YAYINDA ? 'One method, three tabs. Pick yours at the top of the page.' : 'One method, two tabs. Pick yours at the top of the page.') : (COCUK_YAYINDA ? 'Tek yöntem, üç sekme. Sayfanın en üstünden seçebilirsin.' : 'Tek yöntem, iki sekme. Sayfanın en üstünden seçebilirsin.')}</p>
    <div class="bolum-kartlar">
      ${kart('genel', en ? 'Everyday English' : 'Günlük İngilizce', en ? `${genelSayi} everyday English words with Turkish memory hooks, beginner and intermediate.` : `${binlik(genelSayi)} günlük İngilizce kelime, Başlangıç ve Orta seviye; çağrışımları ve görselleriyle.`, en ? 'You are here' : 'Buradasın')}
      ${kart('lgs', en ? '8th grade national exam' : '8. sınıf, LGS', en ? `${lgsSayi} words in 10 units, the most frequent exam words, mini tests.` : `10 ünitede ${binlik(lgsSayi)} kelime ve kalıp; sesli diyaloglar, ünite testleri, LGS'de çıkan kelimeler.`, en ? 'LGS words (Turkish)' : 'LGS kelimeleri')}
      ${!COCUK_YAYINDA ? '' : kart('cocuk', en ? 'Kids, grades 2–6' : 'Çocuklar, 2–6. sınıf', en ? 'School-curriculum words with pictures. Coming soon.' : 'Okul müfredatına uygun, resimli kelimeler. Hazırlanıyor.', en ? 'For parents (Turkish)' : 'Veliler için')}
    </div>
  </div>
</section>`;
  };

  const anaSayfa = (dil) => {
    const en = dil === 'en';
    const yerine = {
      DENEME: deneme(dil),
      AFIS: en ? '' : afis(),
      KISILER: kisiler(dil).join(''),
      KANCA_KARTLARI: havuz
        .slice(0, GORUNEN)
        .map((k) => `<article class="kanca-kart">${kartGovde(k)}</article>`)
        .join(''),
      BOLUM_KARTLARI: bolumKartlari(dil),
      GENEL_SAYI: binlik(genelSayi),
      LGS_SAYI: binlik(lgsSayi),
      LGS_TARIH,
      SSS: en ? ingilizceye(sssHtml(SSS_EN)) : sssHtml(SSS),
      ILETISIM: en ? ingilizceye(iletisimBolum('Write to us')) : iletisimBolum('Bize yaz'),
      ...cizimler,
    };
    // Kaynaktaki bas yorum (bakim notu) ciktiya gitmesin.
    const kaynak = en ? 'sayfalar/anasayfa.en.html' : KITAP_SITE ? 'sayfalar/kitap.html' : 'sayfalar/anasayfa.html';
    yerine.KITAP_AL = KITAP_AL;
    let govde = oku(kaynak).replace(/^<!--[\s\S]*?-->\r?\n/, '');
    for (const [k, d] of Object.entries(yerine)) govde = govde.split(`__${k}__`).join(d);
    return govde;
  };
  const anaGovde = anaSayfa('tr');
  const anaJs = oku('sayfalar/anasayfa.js.html').replace('__KANCA_HAVUZ__', JSON.stringify(havuz));
  // E-posta yedegi acikken form metinleri yok; denetim yalnizca formla.
  if (ILETISIM_HAZIR) {
    enParcaDenetle([oku('sayfalar/iletisim-bolum.html'), formHtml, formJs, anaJs, oku('sayfalar/sss.html')]);
  }

  // --- Kelimeler: gorseli olan kartlarin hepsi (uygulamadaki set) ---
  const setKartlari = tumKartlar
    .filter((k) => fs.existsSync(path.join(KOK, 'src/assets/cards', `${k.id}.webp`)))
    .filter((k) => !GORSEL_YENILENECEK.includes(k.id))
    .sort((a, b) => a.order - b.order);
  const kelimeler = setKartlari.filter((k) => SAYFA_KELIMELERI.includes(k.id));
  if (kelimeler.length !== SAYFA_KELIMELERI.length) {
    throw new Error(`sayfa kelimesi sette yok: ${SAYFA_KELIMELERI.filter((id) => !kelimeler.some((k) => k.id === id)).join(', ')}`);
  }
  const yayinda = new Set(kelimeler.map((k) => k.id));
  const disarida = HAVUZ.filter((id) => !yayinda.has(id));
  if (disarida.length) throw new Error(`kanca havuzunda yayinda olmayan kelime: ${disarida.join(', ')}`);
  for (const k of kelimeler) {
    k.sayfaResmi = await webpYaz(
      hedef,
      `varliklar/kelimeler/${k.id}.webp`,
      path.join(KOK, 'src/assets/cards', `${k.id}.webp`),
      800,
      600,
    );
  }
  const ekler = kelimeEk();
  const konu = konular();
  // SEO zenginlestirme (13 Ara): diger anlamlar, kaliplar, ek ornekler, sik karisan, SSS.
  const zengin = JSON.parse(fs.readFileSync(path.join(KOK, 'tools/kelime-zengin.json'), 'utf8'));
  const eksikZ = kelimeler.filter((k) => !zengin[k.id]).map((k) => k.id);
  if (eksikZ.length) throw new Error(`tools/kelime-zengin.json eksik: ${eksikZ.join(', ')}`);
  /** Kelime sayfasinin SSS'si: Search Console'daki uzun aramalar (okunus, yazilis, ters ceviri). */
  const kelimeSss = (k, ek, z) => {
    const Tr = buyukHarf(k.tr);
    const harf = k.en.toUpperCase().split('').join('-');
    return [
      [`${Tr} İngilizce ne demek?`, `${Tr} İngilizcede <b>${k.en}</b> demek. Örnek: <i lang="en">${esc(ek.ornek)}</i> (${esc(ek.ornekTr)})`],
      [`${enBuyuk(k.en)} nasıl okunur?`, `Türkçe harflerle yaklaşık <b>${esc(ek.okunus)}</b> diye okunur. Doğru sesi duymak için sayfadaki <b>Dinle</b> düğmesine bas.`],
      [`${enBuyuk(k.en)} nasıl yazılır?`, `${k.en.length} harfle yazılır: <b>${harf}</b>.`],
      [`${enBuyuk(k.en)} başka ne anlama gelir?`, `${buyukHarf(z.anlamlar.map(esc).join(', '))}. En sık anlamı <b>${esc(k.tr)}</b>.`],
      ...(z.karisan ? [[`${enBuyuk(k.en)} ile ${z.karisan[0]} aynı mı?`, `Hayır. <b>${z.karisan[0]}</b> “${esc(z.karisan[1])}” demek; ${esc(z.karisan[2])}.`]] : []),
    ];
  };
  const zenginHtml = (k, z) => {
    const ornekler = z.ornekler.filter(([en]) => en !== ekler.get(k.id).ornek);
    return `<div class="aciklama zengin">
        <h2>${enBuyuk(k.en)} kelimesinin anlamları</h2>
        <ul>${z.anlamlar.map((a) => `<li>${esc(a)}</li>`).join('')}</ul>
        <h2>${enBuyuk(k.en)} ile sık kullanılan kalıplar</h2>
        <table><tbody>${z.kaliplar.map(([en, tr]) => `<tr><td lang="en"><b>${esc(en)}</b></td><td>${esc(tr)}</td></tr>`).join('')}</tbody></table>
        <h2>Daha fazla örnek cümle</h2>
        ${ornekler.map(([en, tr]) => `<p class="ornek-en" lang="en">${esc(en)}</p><p class="ornek-tr">${esc(tr)}</p>`).join('')}
        ${z.karisan ? `<h2>Sık karıştırılan: ${z.karisan[0]}</h2><p><b>${z.karisan[0]}</b> “${esc(z.karisan[1])}” demek. ${esc(buyukHarf(z.karisan[2]))}.</p>` : ''}
      </div>`;
  };
  const eksikEk = kelimeler.filter((k) => !ekler.has(k.id)).map((k) => k.id);
  if (eksikEk.length) throw new Error(`tools/kelime-ek.txt eksik: ${eksikEk.join(', ')}`);
  /** LGS'de gecen kelime → unite (kelime sayfasinda rozet ve baglanti). */
  const lgsUnite = new Map(lgsKelimeleri().map((k) => [k.en, UNITELER[k.unite - 1]]));

  const kelimeKart = (k) =>
    `<a href="/kelime/${k.id}/"><span class="en">${k.en}</span><span class="tr">${esc(k.tr)}</span></a>`;

  /** Ayni konudan, sirayla dagitilmis alti kelime; konu kucukse komsular. */
  const benzerleri = (k, i) => {
    const ayni = kelimeler.filter((x) => x !== k && konu.get(x.id) && konu.get(x.id) === konu.get(k.id));
    const sec = ayni.length >= 6 ? [0, 1, 2, 3, 4, 5].map((d) => ayni[(i + d * 7) % ayni.length]) : ayni;
    const tamam = new Set(sec);
    for (let d = 1; sec.length < 6; d++) {
      const x = kelimeler[(i + d) % kelimeler.length];
      if (!tamam.has(x) && x !== k) { sec.push(x); tamam.add(x); }
    }
    return [...new Set(sec)].slice(0, 6);
  };

  /** Iki soru: anlam secimi ve ornek cumlede bosluk. Celdiriciler ayni konudan. */
  const kelimeTesti = (k, benzer) => {
    const tekil = (dizi) => [...new Set(dizi)];
    const ek = ekler.get(k.id);
    const celdirici = tekil(benzer.map((x) => x.tr).filter((tr) => tr !== k.tr)).slice(0, 3);
    const sorular = [{ soru: `<b>${esc(k.en)}</b> ne demek?`, secenekler: [k.tr, ...celdirici], dogru: k.tr }];
    const bos = bosluklu(ek.ornek, k.en);
    if (bos) {
      const enler = tekil(benzer.map((x) => x.en).filter((en) => en !== k.en)).slice(0, 3);
      sorular.push({ soru: `Boşluğa hangisi gelir?<br><i>${esc(bos)}</i>`, secenekler: [k.en, ...enler], dogru: k.en });
    }
    return sorular;
  };

  const kelimeSayfalari = kelimeler.map((k, i) => {
    const En = enBuyuk(k.en);
    const benzer = benzerleri(k, i);
    const yol = `/kelime/${k.id}/`;
    const ek = ekler.get(k.id);
    const kn = konu.get(k.id);
    const unite = LGS_YAYINDA ? lgsUnite.get(k.en) : undefined;
    const rozetler = [
      kn ? (konuYolu(kn) ? `<a class="bilgi-rozet" href="${konuYolu(kn)}">Konu: ${KONU_ADI[kn]}</a>` : `<span class="bilgi-rozet">Konu: ${KONU_ADI[kn]}</span>`) : '',
      unite ? `<a class="bilgi-rozet lgs" href="${unite.yol}">LGS · 8. sınıf ${unite.no}. ünite</a>` : '',
    ].join('');
    return {
      yol,
      baslik: [`${En} ne demek? Türkçesi “${k.tr}”, okunuşu ve örnekler`, `${En} ne demek? Türkçe anlamı, okunuşu ve örnek cümle`].find((b) => b.length <= 60) || `${En} ne demek? Türkçesi ve okunuşu`,
      aciklama: `${En} Türkçede “${k.tr}” demek, okunuşu “${ek.okunus}”. Diğer anlamları, kalıplar, örnek cümleler ve akılda kalan çağrışımı.`,
      ogTur: 'article',
      icerik:
        altBaslik(`${En} ne demek?`, `${En}, Türkçede <b>${esc(k.tr)}</b> demek. Okunuşu: <b>${esc(ek.okunus)}</b>`, [
          ['Kelimeler', '/kelimeler/'],
          [k.en, yol],
        ]) +
        `<section class="kelime">
  <div class="kap">
    <div class="gorsel"><img src="${k.sayfaResmi}" alt="${esc(k.sentence)}" width="800" height="600"></div>
    <div>
      <p class="anlam">${k.en} — anlamı<b>${esc(k.tr)}</b></p>
      <div class="okunus-satir"><button class="btn btn-beyaz dinle" type="button" data-dinle="${k.en}">${HOPARLOR} Dinle</button><span class="okunus">okunuşu (yaklaşık): <b>${esc(ek.okunus)}</b></span></div>
      <div class="kanca-kutu">
        <span class="kanca-rozet">${k.en} ≈ ${esc(k.hook)}</span>
        <p class="cumle">“${esc(k.sentence)}”</p>
      </div>
      <div class="ornek-kutu">
        <span class="kucuk-baslik">Örnek cümle</span>
        <p class="ornek-en" lang="en">${esc(ek.ornek)}</p>
        <p class="ornek-tr">${esc(ek.ornekTr)}</p>
      </div>
      ${rozetler ? `<div class="rozetler">${rozetler}</div>` : ''}
      ${kelimeAciklama(k)}
      ${zenginHtml(k, zengin[k.id])}
      <div class="test-bolum kucuk-test"><h2>Kendini dene</h2>
        <div class="mini-test" data-test="${esc(JSON.stringify(kelimeTesti(k, benzer)))}"><p>Mini test için JavaScript gerekiyor.</p></div>
      </div>
      <div class="cagri">
        ${KITAP_SITE ? `<p>Hafıza teknikleri ve görsellerle 1.400 İngilizce kelime: resimli kelime kitabı. Bölüm 1'i ücretsiz dene.</p>
        <a class="btn btn-lacivert" href="/">Kitabı incele</a>` : `<p>${k.en} ve ${setKartlari.length - 1} kelime daha platformda çağrışımı ve görseliyle seni bekliyor.</p>
        <a class="btn btn-lacivert" href="${baslaYol('genel')}" data-basla>Hemen başla</a>`}
      </div>
    </div>
  </div>
</section>
<section class="benzerler">
  <div class="kap">
    <h2>${kn ? `${KONU_ADI[kn]}: diğer kelimeler` : 'Diğer kelimeler'}</h2>
    <div class="kelime-izgara">${benzer.map(kelimeKart).join('')}</div>
    <p style="margin-top:16px"><a href="/kelimeler/"><b>Bütün kelimeler →</b></a></p>
  </div>
</section>${sssHtml(kelimeSss(k, ek, zengin[k.id]))}`,
      script: DINLE_JS + TEST_JS,
      ld: jsonld(
        kirinti([['Ana sayfa', '/'], ['Kelimeler', '/kelimeler/'], [k.en, yol]]),
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: kelimeSss(k, ek, zengin[k.id]).map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') } })),
        },
        {
          '@context': 'https://schema.org',
          '@type': 'DefinedTerm',
          name: k.en,
          description: `${k.tr} — ${k.en} ≈ ${k.hook}: ${k.sentence}`,
          url: `${ALAN}${yol}`,
          inLanguage: 'en',
          image: `${ALAN}${k.sayfaResmi}`,
          inDefinedTermSet: {
            '@type': 'DefinedTermSet',
            name: 'Hafızada İngilizce kelime listesi',
            url: `${ALAN}/kelimeler/`,
          },
        },
      ),
      resim: `${ALAN}${k.sayfaResmi}`,
      resimler: [`${ALAN}${k.sayfaResmi}`],
    };
  });

  // A'dan Z'ye
  const harfGruplari = new Map();
  for (const k of [...kelimeler].sort((a, b) => a.en.localeCompare(b.en, 'en'))) {
    const h = k.en.charAt(0).toUpperCase();
    if (!harfGruplari.has(h)) harfGruplari.set(h, []);
    harfGruplari.get(h).push(k);
  }
  const kelimeListesi = {
    yol: '/kelimeler/',
    baslik: `Sık Kullanılan ${kelimeler.length} İngilizce Kelime: Anlamları ve Okunuşları`,
    aciklama: `${kelimeler.length} İngilizce kelime: her birinin Türkçe anlamı, okunuşu, örnek cümlesi, Türkçe çağrışımı ve akılda kalan sahnesi.`,
    ogTur: 'website',
    icerik:
      altBaslik(
        'Kelimeler',
        `Sık kullanılan ${kelimeler.length} İngilizce kelime; Türkçe anlamı, okunuşu, örnek cümlesi ve çağrışımıyla. ${KITAP_SITE ? `Kitapta 1.400 kelime var.` : `Platformda ${setKartlari.length} kelimenin hepsi var. LGS kelimeleri için <a href="/lgs/" style="color:#fff;text-decoration:underline">LGS sekmesine</a> bak.`}`,
        [['Kelimeler', '/kelimeler/']],
      ) +
      `<section class="benzerler">
  <div class="kap">
    <nav class="konu-gecis" aria-label="Konular"><h2>Konulara göre kelimeler</h2>
      ${KONU_SAYFALARI.map((t) => `<a href="${t.yol}">${buyukHarf(t.ad)}</a>`).join('\n      ')}
    </nav>
    <h2 style="margin-top:28px">Sayfası olan ${kelimeler.length} kelime</h2>
    <nav class="harfler" aria-label="Harfler">${[...harfGruplari.keys()].map((h) => `<a href="#harf-${h}">${h}</a>`).join('')}</nav>
${[...harfGruplari]
  .map(
    ([h, liste]) => `    <div class="harf-grup" id="harf-${h}">
      <h2>${h}</h2>
      <div class="kelime-izgara">${liste.map(kelimeKart).join('')}</div>
    </div>`,
  )
  .join('\n')}
  </div>
</section>`,
    script: '',
    ld: jsonld(kirinti([['Ana sayfa', '/'], ['Kelimeler', '/kelimeler/']])),
  };

  // --- Blog ---
  /*
    Yazilar kelime sayfalarina bagliyor; sayfasi olmayan kelimeye giden
    baglanti duz yaziya donuyor. Elle takip edilseydi vitrin degistikce
    kirik baglanti birikirdi.
  */
  const tumYazilar = blogYazilari();
  // LGS kapaliyken LGS yazilari uretilmez; adresleri /blog/'a yonlenir (asagida TASINAN).
  const gizliYazilar = LGS_YAYINDA ? [] : tumYazilar.filter((y) => y.bolum === 'lgs').map((y) => y.kisa);
  const yazilar = tumYazilar.filter((y) => !gizliYazilar.includes(y.kisa)).map((y) => ({
    ...y,
    govde: lgsBagSok(
      y.govde.replace(/<a href="\/kelime\/([^/"]+)\/">(.*?)<\/a>/g, (tam, id, ic) => (yayinda.has(id) ? tam : ic)),
      gizliYazilar,
    ),
  }));
  const blogSayfalari = yazilar.map((y) => {
    const yol = `/blog/${y.kisa}/`;
    // Ilgili: kunyede verilenler once, sonra ayni bolumden, sonra en yeniler.
    const elle = (y.ilgili || []).map((k) => yazilar.find((x) => x.kisa === k)).filter(Boolean);
    const digerleri = [...new Set([...elle, ...yazilar.filter((x) => x !== y && (x.bolum || 'genel') === (y.bolum || 'genel')), ...yazilar.filter((x) => x !== y)])].slice(0, 4);
    const lgs = y.bolum === 'lgs';
    return {
      yol,
      bolum: lgs ? 'lgs' : undefined,
      baslik: y.seoBaslik || `${y.baslik} — Hafızada İngilizce`,
      aciklama: y.aciklama,
      ogTur: 'article',
      icerik:
        altBaslik(y.baslik, null, [['Blog', '/blog/'], [y.baslik, yol]]) +
        `<div class="kap"><article class="metin">
<p class="ustbilgi">${new Date(y.guncelleme || y.tarih).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}${y.guncelleme ? ' (güncellendi)' : ''} · Hafızada İngilizce</p>
${y.govde}
<div class="cagri yazi-alt">
  ${KITAP_SITE ? `<p>Hafıza teknikleri ve görsellerle 1.400 İngilizce kelime: resimli, çağrışımlı kelime kitabı. Bölüm 1'i ücretsiz dene.</p>
  <a class="btn btn-lacivert" href="/">Kitabı incele</a>` : `<p>${lgs ? "LGS'nin bütün kelimeleri ünite ünite, çağrışım, görsel ve sesle. Ücretsiz." : 'Çağrışımları ve görselleriyle ilk kelimelerini şimdi öğren. Ücretsiz.'}</p>
  <a class="btn btn-lacivert" href="${baslaYol(lgs ? 'lgs' : 'genel')}" data-basla>${lgs ? "LGS'ye başla" : 'Hemen başla'}</a>`}
</div>
<nav class="ilgili" aria-label="Diğer yazılar">
${digerleri.map((d) => `  <a href="/blog/${d.kisa}/">${d.baslik}</a>`).join('\n')}
</nav>
</article></div>${y.sss ? sssHtml(y.sss) : ''}`,
      script: '',
      ld: jsonld(kirinti([['Ana sayfa', '/'], ['Blog', '/blog/'], [y.baslik, yol]]), ...(y.sss ? [{
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: y.sss.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') } })),
      }] : []), {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: y.baslik,
        description: y.aciklama,
        datePublished: y.tarih,
        dateModified: y.guncelleme || y.tarih,
        inLanguage: 'tr',
        mainEntityOfPage: `${ALAN}${yol}`,
        image: OG,
        author: { '@type': 'Organization', name: 'Hafızada İngilizce', url: `${ALAN}/` },
        publisher: KURULUS,
      }),
    };
  });
  const blogListesi = {
    yol: '/blog/',
    baslik: 'Blog: İngilizce Kelime Öğrenme Yazıları | Hafızada',
    aciklama:
      'İngilizce kelimeyi ezberlemeden öğrenmek: ses kancası, aralıklı tekrar, telaffuz ve günlük çalışma üzerine yazılar.',
    ogTur: 'website',
    icerik:
      altBaslik('Blog', 'Kelimeyi ezberlemeden öğrenmek üzerine kısa ve uygulanabilir yazılar.', [
        ['Blog', '/blog/'],
      ]) +
      `<div class="kap"><div class="blog-liste">
${yazilar
  .map(
    (y) => `  <a class="blog-kart" href="/blog/${y.kisa}/">
    <h2>${y.baslik}</h2>
    <p>${y.ozet}</p>
    <span class="devam">Oku →</span>
  </a>`,
  )
  .join('\n')}
</div></div>`,
    script: '',
    ld: jsonld(kirinti([['Ana sayfa', '/'], ['Blog', '/blog/']])),
  };

  // --- Sayfa listesi ---
  /** LGS ve Cocuk sayfalarinin (site-bolumler.mjs) kullandigi yardimcilar. */
  /** LGS kart gorseli: yalniz sayfada kullanilan kopyalanir (vitrin; KARARLAR 10). */
  const lgsResim = (id) => {
    const kaynak = path.join(KOK, 'src/assets/cards-lgs', `${id}.webp`);
    if (!fs.existsSync(kaynak)) return null;
    fs.mkdirSync(path.join(hedef, 'varliklar/lgs'), { recursive: true });
    fs.copyFileSync(kaynak, path.join(hedef, 'varliklar/lgs', `${id}.webp`));
    return `/varliklar/lgs/${id}.webp`;
  };
  const baglam = {
    ALAN, esc, jsonld, kirinti, altBaslik, baslaYol, TEST_JS,
    sssHtml, lgsResim,
    kartlar: new Map(kelimeler.map((k) => [k.en, k])),
    tumKartlar: setKartlari, konu,
  };

  const sayfalar = [
    {
      yol: '/',
      baslik: KITAP_SITE ? 'Hafıza Teknikleri ve Görsellerle 1.400 İngilizce Kelime · Hafızada' : 'Hafızada — Hafıza Teknikleriyle İngilizce Kelime Öğren',
      aciklama: KITAP_SITE
        ? 'Telefonda okunan resimli kelime kitabı: 1.400 İngilizce kelime; her birinde resim, okunuş ve kısa bir cümle. Sesler ve online alıştırmalar yanında. Bölüm 1 ücretsiz.'
        : 'Hafıza teknikleriyle İngilizce kelime öğren: her kelime bir Türkçe çağrışıma, tek bir resme ve doğru okunuşuna bağlı. Genel İngilizce ve LGS. Ücretsiz.',
      ogTur: 'website',
      icerik: anaGovde,
      script: anaJs + formJs,
      ld: jsonld(
        KURULUS,
        {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: 'Hafızada İngilizce',
          url: `${ALAN}/`,
          inLanguage: 'tr',
        },
        KITAP_SITE ? {
          '@context': 'https://schema.org',
          '@type': 'Book',
          name: 'Hafıza Teknikleri ve Görsellerle 1.400 İngilizce Kelime',
          bookFormat: 'https://schema.org/EBook',
          inLanguage: 'tr',
          image: `${ALAN}/varliklar/kitap/kapak.webp`,
          publisher: { '@type': 'Organization', name: 'Hafızada İngilizce' },
        } : {
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: 'Hafızada İngilizce',
          url: `${ALAN}/ingilizce/`,
          applicationCategory: 'EducationalApplication',
          operatingSystem: 'Web, Android, iOS',
          inLanguage: 'tr',
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'TRY' },
        },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: SSS.map(([s, c]) => ({
            '@type': 'Question',
            name: s,
            acceptedAnswer: { '@type': 'Answer', text: c },
          })),
        },
      ),
    },
    {
      yol: '/en/',
      dil: 'en',
      baslik: 'Hafızada İngilizce — Learn English words without memorizing',
      aciklama:
        'Link every English word to a similar-sounding Turkish word and a single image. No rote learning, no ads, free.',
      ogTur: 'website',
      icerik: anaSayfa('en'),
      script: ingilizceye(anaJs + formJs),
      ld: jsonld(
        {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: 'Hafızada İngilizce',
          url: `${ALAN}/en/`,
          inLanguage: 'en',
        },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: SSS_EN.map(([s, c]) => ({
            '@type': 'Question',
            name: s,
            acceptedAnswer: { '@type': 'Answer', text: c },
          })),
        },
      ),
    },
    {
      yol: '/iletisim/',
      baslik: 'İletişim — Hafızada İngilizce',
      aciklama: 'Öneri, hata bildirimi ya da soru: Hafızada İngilizce ekibine yaz.',
      ogTur: 'website',
      icerik: altBaslik('İletişim', 'Sorun, öneri ya da merak ettiğin bir şey varsa yaz.', [
        ['İletişim', '/iletisim/'],
      ]) + iletisimBolum('Bize yaz'),
      script: formJs,
      ld: jsonld(kirinti([['Ana sayfa', '/'], ['İletişim', '/iletisim/']])),
    },
    ...YASAL.map((y) => ({
      yol: `/${y.dosya}/`,
      baslik: `${y.baslik} — Hafızada İngilizce`,
      aciklama: y.aciklama,
      ogTur: 'article',
      icerik:
        altBaslik(y.baslik, null, [[y.baslik, `/${y.dosya}/`]]) +
        `<div class="kap"><article class="metin">\n${oku(`yasal/${y.dosya}.html`)}\n${ilgili(y.dosya)}\n</article></div>`,
      script: '',
      ld: jsonld(kirinti([['Ana sayfa', '/'], [y.baslik, `/${y.dosya}/`]])),
      // 18 Ekim: Google sonucun altinda bu sayfalari gosteriyordu; aramada gerekmiyorlar.
      robots: 'noindex, follow',
    })),
    kelimeListesi,
    ...kelimeSayfalari,
    ...konuSayfalari(baglam),
    blogListesi,
    ...blogSayfalari,
    ...(LGS_YAYINDA ? lgsSayfalari(baglam) : []),
    ...(COCUK_YAYINDA ? cocukSayfalari(baglam) : []),
  ];

  /**
   * Kabugun dile bagli yerleri. Ingilizcesi yalnizca ana sayfada var: diger
   * Turkce sayfalarda EN, Ingilizce ana sayfaya gidiyor ve hreflang yok
   * (karsiligi olmayan sayfaya alternatif bildirmek Google'i yaniltir).
   */
  const dilYerleri = (dil, yol, bolum = 'genel') => {
    const en = dil === 'en';
    const anaMi = yol === '/' || yol === '/en/';
    const menu = bolum === 'lgs' ? MENU_LGS : bolum === 'cocuk' ? MENU_COCUK : en ? MENU_EN : MENU;
    const yerine = {
      DIL: dil,
      KITAP: String(KITAP_SITE),
      OG_LOCALE: en ? 'en_US' : 'tr_TR',
      HREFLANG: anaMi && !KITAP_SITE ? HREFLANG : '',
      DIL_SECICI: dilSecici(dil, en ? '/' : yol, '/en/'),
      BOLUM: bolum,
      // Bos ise kabuktaki serit ve Clarity hic calismaz (bkz. clarity.config.json).
      CLARITY_ID,
      PIXEL_ID,
      BOLUM_SERIDI: bolumSeridi(bolum, dil),
      MARKA_ALT: BOLUMLER[bolum].marka,
      // Logo bulundugu sekmenin ana sayfasina gider (LGS'de /lgs/, Ingilizce'de /en/).
      MARKA_YOL: bolum === 'genel' ? (en ? '/en/' : '/') : BOLUMLER[bolum].ana,
      BASLA_YOL: KITAP_SITE ? '/#satin-al' : baslaYol(bolum),
      ROBOTS: '',
      MENU: menuHtml(menu, '      '),
      OGREN_MENU: menuHtml(en ? OGREN_EN : OGREN, '      '),
      YIL: String(new Date().getFullYear()),
    };
    for (const [k, d] of Object.entries(KABUK[dil])) yerine[`K_${k}`] = d;
    return yerine;
  };

  for (const s of sayfalar) {
    if (KITAP_SITE && s.dil === 'en') continue;
    let html = kabuk;
    const yerine = {
      BASLIK: esc(s.baslik),
      ACIKLAMA: esc(s.aciklama),
      KANONIK: `${ALAN}${s.yol}`,
      OG_TUR: s.ogTur,
      OG_RESIM: s.resim ?? OG,
      SURUM: surum,
      JSONLD: s.ld,
      ICERIK: s.icerik,
      SCRIPT: s.script,
      ...dilYerleri(s.dil ?? 'tr', s.yol, s.bolum ?? 'genel'),
      ROBOTS: s.robots ? `<meta name="robots" content="${s.robots}">` : '',
    };
    for (const [k, d] of Object.entries(yerine)) html = html.split(`__${k}__`).join(d);
    const kalan = html.match(/__[A-Z_]+__/g);
    if (kalan) throw new Error(`${s.yol}: doldurulmamis yer tutucu ${[...new Set(kalan)].join(', ')}`);
    yaz(hedef, s.yol === '/' ? 'index.html' : `${s.yol.slice(1)}index.html`, html);
  }

  // 404 — GitHub Pages bilinmeyen adreste bunu gosteriyor.
  let bulunamadi = kabuk;
  const yerine404 = {
    BASLIK: 'Sayfa bulunamadı — Hafızada İngilizce',
    ACIKLAMA: 'Aradığın sayfa burada değil.',
    KANONIK: `${ALAN}/`,
    OG_TUR: 'website',
    OG_RESIM: OG,
    SURUM: surum,
    JSONLD: '',
    ...dilYerleri('tr', '/'),
    ROBOTS: '<meta name="robots" content="noindex">',
    // 404'te dil secici ana sayfalara gitsin, hreflang olmasin.
    HREFLANG: '',
    ICERIK:
      altBaslik('Sayfa bulunamadı', 'Aradığın sayfa taşınmış ya da hiç olmamış olabilir.', []) +
      `<div class="kap"><div class="metin"><p><a href="/">Ana sayfaya dön</a> ya da <a href="/ingilizce/${KITAP_SITE ? '?k=1' : '?basla=1'}">Bölüm 1'i ücretsiz dene</a>.</p></div></div>`,
    SCRIPT: '',
    YIL: String(new Date().getFullYear()),
  };
  for (const [k, d] of Object.entries(yerine404)) bulunamadi = bulunamadi.split(`__${k}__`).join(d);
  yaz(hedef, '404.html', bulunamadi);

  /*
    Tasinan sayfalar (31 Ekim): GitHub Pages sunucu yonlendirmesi yapmiyor; eski
    adreste kanonik + aninda yenileme. Google bunu kalici yonlendirme sayiyor.
  */
  const TASINAN = { 'lgs/en-onemli-25-kelime': '/lgs/ornek-kelimeler/' };
  // Cocuk kapaliyken eski /cocuk/ adresleri bos kalmasin (4 Kasim).
  if (!COCUK_YAYINDA) TASINAN.cocuk = '/';
  /*
    LGS kapali (21 Ara): /lgs/ ve alt sayfalari ana sayfaya, LGS yazilari /blog/'a.
    Adres listesi LGS uretecinden aliniyor (sayfalar yazilmadan); kopyaladigi
    gorseller siliniyor.
  */
  if (!LGS_YAYINDA) {
    for (const s of lgsSayfalari(baglam)) TASINAN[s.yol.replace(/^\/|\/$/g, '')] = '/';
    fs.rmSync(path.join(hedef, 'varliklar/lgs'), { recursive: true, force: true });
    for (const k of gizliYazilar) TASINAN[`blog/${k}`] = '/blog/';
    delete TASINAN['lgs/en-onemli-25-kelime'];
    TASINAN['lgs/en-onemli-25-kelime'] = '/';
  }
  if (KITAP_SITE) TASINAN.en = '/';
  for (const [eski, yeni] of Object.entries(TASINAN)) {
    yaz(hedef, `${eski}/index.html`, `<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>Taşındı</title><link rel="canonical" href="${ALAN}${yeni}"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=${yeni}"></head><body><p><a href="${yeni}">Sayfa taşındı: ${yeni}</a></p></body></html>`);
  }

  /*
    Kisa baglantilar (11 Ara): Instagram biyografisi icin hafizada.com/basla.
    Tiklayan dogrudan Genel'in ilk dersine girer (utm_source = "Hemen basla" izni,
    bkz. karsilama.ts) ve kaynak "instagram / bio" diye kaydedilir. location.replace:
    geri tusu yonlendirme sayfasina donmesin.
  */
  const KISA = {
    basla: KITAP_SITE
      ? '/?utm_source=instagram&utm_medium=bio&utm_campaign=bio-genel'
      : '/ingilizce/?basla=1&bolum=genel&utm_source=instagram&utm_medium=bio&utm_campaign=bio-genel',
  };
  for (const [ad, hedefAdres] of Object.entries(KISA)) {
    const js = JSON.stringify(hedefAdres);
    yaz(hedef, `${ad}/index.html`, `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Hafızada İngilizce</title><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=${hedefAdres.replace(/&/g, '&amp;')}"><script>location.replace(${js})</script></head><body><p><a href="${hedefAdres.replace(/&/g, '&amp;')}">Hafızada İngilizce</a></p></body></html>`);
  }

  // --- Arama motorlari ---
  const bugun = new Date().toISOString().slice(0, 10);
  yaz(
    hedef,
    'sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${sayfalar
  .filter((s) => !s.robots && !(KITAP_SITE && s.dil === 'en'))
  .map(
    (s) =>
      `  <url><loc>${ALAN}${s.yol}</loc><lastmod>${bugun}</lastmod>${(s.resimler ?? []).map((r) => `<image:image><image:loc>${r}</image:loc></image:image>`).join('')}</url>`,
  )
  .join('\n')}
</urlset>
`,
  );
  /*
    Uygulamanin kendisi (/ingilizce/) dizine girmesin: icerigi JavaScript'le
    olusan, her ziyaretcide ayni bos kabuk. Aranan sey site sayfalari.
  */
  yaz(
    hedef,
    'robots.txt',
    `User-agent: *
Disallow: /ingilizce/

Sitemap: ${ALAN}/sitemap.xml
`,
  );

  console.log(
    `${hedef} — ${sayfalar.length} sayfa (${kelimeSayfalari.length} kelime, ${blogSayfalari.length} yazı, LGS${COCUK_YAYINDA ? ' + Çocuk' : ''} ${sayfalar.filter((s) => s.bolum).length}) + 404, iletişim formu ${ILETISIM_HAZIR ? 'AÇIK' : 'kapalı (e-posta bağlantısı)'}`,
  );
}

/** Alt sayfalarin lacivert basligi + kirinti. */
function altBaslik(baslik, alt, yol) {
  const k = [['Ana sayfa', '/'], ...yol]
    .map(([ad, href], i, a) => (i < a.length - 1 ? `<a href="${href}">${ad}</a>` : `<span>${ad}</span>`))
    .join(' › ');
  return `<section class="sayfa-ust">
  <div class="kap">
    ${yol.length ? `<nav class="kirinti" aria-label="Konum">${k}</nav>` : ''}
    <h1>${baslik}</h1>
    ${alt ? `<p>${alt}</p>` : ''}
  </div>
</section>
`;
}

/** Yasal sayfalarin altindaki "diger metinler". */
function ilgili(su) {
  return `<nav class="ilgili" aria-label="Diğer metinler">
${YASAL.filter((y) => y.dosya !== su)
  .map((y) => `  <a href="/${y.dosya}/">${y.baslik}</a>`)
  .join('\n')}
  <a href="/iletisim/">İletişim</a>
</nav>`;
}

const hedef = process.argv[2];
if (!hedef) {
  console.error('kullanim: node tools/site.mjs <portal-deposu>');
  process.exit(1);
}
await derle(path.resolve(hedef));

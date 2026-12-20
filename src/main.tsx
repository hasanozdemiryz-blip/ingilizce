import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import KitapApp from './kitap/KitapApp';
import { KITAP_MODU } from './kitap/mod';
import './index.css';
import { olcumHazirla, olay } from './analitik';
import { kaynakVerisi } from './kaynak';
import { profilSagla } from './db';
import { bolumleriAyir } from './senkron';
import { clarityHazirla } from './clarity';
import { pixelHazirla } from './pixel';
import { geriHazirla } from './geri';
import { hatirlatmaHazirla } from './reminder';
import { telaffuzHazirla } from './speech';
import { uyelikHazirla } from './uyelik';

/**
 * Ilerleme yalnizca IndexedDB'de. Tarayicilar "best-effort" depolamayi
 * yer sikisinca — Safari'de 7 gun kullanilmayinca kosulsuz — silebiliyor.
 * Seri odakli bir uygulamada tatilden donen kullanicinin her seyini
 * kaybetmesi demek bu. persist() kaliciya cevirmeyi ister; verilmezse
 * hicbir sey bozulmaz, yedek alma zaten duruyor.
 */
void navigator.storage?.persist?.().catch(() => {});

/**
 * "Hafizada Ingilizce'yi yukle" bildirimi CIKMASIN.
 *
 * Manifest uygulamayi yuklenebilir kiliyor; Android Chrome da bunu gorunce
 * kendiliginden alttan bir yukleme seridi aciyordu. Kullanici istemedi:
 * sebebi belirsiz, araya giren bir bildirim. Olayi durdurmak seridi
 * kapatiyor; tarayici menusundeki "Ana ekrana ekle" yine calisiyor.
 */
window.addEventListener('beforeinstallprompt', (e) => e.preventDefault());

/**
 * Native kabukta (APK) tarayicinin ses sentezi YOK; cihazin TTS motoru
 * kopru uzerinden aranir. Web'de hemen doner, hicbir sey geciktirmez.
 * Bkz. speech.ts — motor bulununca arayuz kendiliginden acilir.
 */
void telaffuzHazirla();

/**
 * Gunluk hatirlatma da yalnizca native kabukta var; web'de bu cagri
 * hemen doner (bkz. reminder.ts).
 */
void hatirlatmaHazirla();

/**
 * Yerel profil ILK ACILISTA kendiliginden olusur — kullaniciya "adin ne"
 * diye sorulmaz. Kayit duvari yeni bir uygulamanin en pahali ekranidir;
 * isteyen Ayarlar'dan degistirir, istemeyen hic fark etmez.
 */
/*
  BOLUM AYRIMI ONCE (31 Ekim): eski ortak veritabani Genel ve LGS diye bir kez
  bolunuyor. Profil, uyelik (senkron) ve ekran ayrilmis veriyi okumali; ayrim
  bitmeden okuyan ekran LGS kartlarini Genel'de gosterirdi. IndexedDB, milisaniyeler.
*/
const ayrim = bolumleriAyir();
/*
  Ekran profil HAZIR olduktan sonra aciliyor (3 Kasim): profil olusturma ile
  ekranin ilk yazmalari (siteden gelen unite istegi) yarisiyordu.
*/
const profil = ayrim.then(profilSagla);

void profil.then((state) => {
  /*
    Olcum profil KURULDUKTAN sonra basliyor: kullanici kimligi olarak
    `Profil.id` veriliyor — rastgele, kisisel veri degil, ve kullaniciyi
    disarida hicbir seye baglamiyor (bkz. analitik.ts).
  */
  olcumHazirla(state.olcum !== false, state.profil?.id);
  // Clarity yalniz sitedeki cerez seridinde onay verilmisse (bkz. clarity.ts)
  clarityHazirla(state.olcum !== false);
  pixelHazirla(state.olcum !== false);
  // Nereden geldi (site ilk temasi + bu acilis): bkz. kaynak.ts
  olay('uygulama_acildi', kaynakVerisi());
});

// Donanim geri tusu — yalnizca native kabukta (bkz. geri.ts)
void geriHazirla();

/**
 * YENI SURUME GECIS.
 *
 * Servis calisani `autoUpdate` ile kuruluyor: yeni paket arkada iniyor ve
 * etkinlesiyor. Ama ACIK olan sayfa eski JavaScript'i calistirmaya devam
 * ediyor — kullanici yenilemedikce yeni surumu hic gormuyor.
 *
 * Bu teorik bir sorun degil: tanitim sayfasina `?giris=1` eklendikten
 * sonra sunucudaki paket dogru oldugu halde kullanici eski pakette kaldi
 * ve baglanti ise yaramadi. Hata kodda degil, surumde.
 *
 * `controllerchange` yeni calisan devrali alinca atiyor. Dinleyici
 * YALNIZCA zaten bir calisan varken kuruluyor: ilk ziyarette calisan
 * sifirdan kuruldugu icin olay yine atar ve sayfa gereksiz yere
 * yenilenirdi.
 */
/*
  Eski ses onbellegi: 14 Ara'daki bozuk yayindan BOS mp3'ler kalmis olabilir
  (bkz. vite.config.ts 'sesler-2'). Bir kez silinir; yoksa sessizce gecer.
*/
if (typeof caches !== 'undefined') void caches.delete('sesler').catch(() => {});

/*
  14 Ara: gorsel gelmeme. Kart gorselleri service worker'in on onbelleginde
  (precache); workbox gelen yaniti icerigine bakmadan saklar. Pages bos dosya
  sundugu bir anda kurulan cihazda gorsel, yeni yayina kadar bos kaliyordu.
  Acilista (bosta) onbellekteki 0 baytlik kayitlar silinir; workbox eksik
  kaydi agdan yeniden ceker. Cihaz basina gunde bir kez.
*/
if (typeof caches !== 'undefined') {
  const bosTemizle = async () => {
    const A = 'hafizada-bos-tarama';
    const bugun = new Date().toISOString().slice(0, 10);
    try {
      if (localStorage.getItem(A) === bugun) return;
      localStorage.setItem(A, bugun);
    } catch {
      return;
    }
    for (const ad of await caches.keys()) {
      const onbellek = await caches.open(ad);
      for (const istek of await onbellek.keys()) {
        if (!/\.(webp|png|svg|mp3|js|css)(\?|$)/.test(istek.url)) continue;
        const yanit = await onbellek.match(istek);
        if (yanit && yanit.type !== 'opaque' && (await yanit.blob()).size === 0) await onbellek.delete(istek);
      }
    }
  };
  const bekle = (window as Window & { requestIdleCallback?: (f: () => void) => void }).requestIdleCallback;
  const calistir = () => void bosTemizle().catch(() => {});
  if (bekle) bekle(calistir);
  else setTimeout(calistir, 3000);
}

if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
  let yenilendi = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (yenilendi) return;
    yenilendi = true;
    location.reload();
  });
}

/**
 * Uyelik durumu. SDK yalnizca GEREKIRSE iniyor — depoda oturum varsa ya da
 * giris baglantisindan donulduyse. Ilk kez gelen ziyaretciye tek bayt
 * inmiyor (bkz. uyelik.ts).
 */
void profil.catch(() => undefined).then(() => {
  void uyelikHazirla();
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      {KITAP_MODU ? <KitapApp /> : <App />}
    </StrictMode>,
  );
});

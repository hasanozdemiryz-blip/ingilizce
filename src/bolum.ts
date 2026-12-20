/**
 * AKTIF BOLUM — Genel ya da LGS (20 Ekim; Cocuk "yakinda").
 *
 * Bolum kart destesini belirliyor (bkz. content.ts). Deste modul yuklenirken
 * bir kez kuruluyor; bolum degisince sayfa yeniden yukleniyor. Bunun
 * nedeni: `CARDS` ve `CARD_BY_ID` uygulamanin her yerinde sabit olarak
 * okunuyor; hepsini canli yapmak her ekrani elden gecirmek demekti, oysa
 * bolum gunde bir kez bile degismiyor.
 *
 * Cihazda (localStorage) tutuluyor, hesapta degil: ayni kisi telefonda LGS,
 * bilgisayarda Genel calisabilir. Ilerleme, seri ve istatistik her bolumde
 * AYRI (31 Ekim; KARARLAR 14): ayri veritabani (db.ts `DB_ADI`) ve sunucuda
 * ayri paket (senkron.ts). Ayni kelime (share) iki bolumde ayri ogrenilir.
 *
 * Tanitim sitesi `?bolum=lgs` / `?bolum=genel` ile getiriyor (bkz. tools/site.mjs
 * `baslaYol`); adresten okunup siliniyor, yoksa yenileyen hep oraya doner.
 *
 * Platformun icinde bolum DEGISTIRILMEZ (kullanici, 31 Ekim; KARARLAR 14):
 * LGS'den giren yalniz LGS'yi, Genel'den giren yalniz Genel'i gorur. Baska
 * bolum sitedeki sekmeden, o sekmenin "Hemen basla"siyla acilir.
 */
import { KITAP_MODU } from './kitap/mod';

export type Bolum = 'genel' | 'lgs';

const ANAHTAR = 'hafizada.bolum';

const gecerli = (b: string | null): b is Bolum => b === 'genel' || b === 'lgs';

function oku(): Bolum {
  // Kitap modunda LGS kapali (20 Ara): her cihaz Genel veritabanini acar.
  if (KITAP_MODU) return 'genel';
  try {
    const adres = new URL(window.location.href);
    const istenen = adres.searchParams.get('bolum');
    if (adres.searchParams.has('bolum')) {
      adres.searchParams.delete('bolum');
      history.replaceState(history.state, '', adres.pathname + adres.search + adres.hash);
    }
    if (gecerli(istenen)) {
      localStorage.setItem(ANAHTAR, istenen);
      return istenen;
    }
    const kayitli = localStorage.getItem(ANAHTAR);
    return gecerli(kayitli) ? kayitli : 'genel';
  } catch {
    // Gizli sekme / engelli depolama: Genel'le devam.
    return 'genel';
  }
}

export const AKTIF_BOLUM: Bolum = typeof window === 'undefined' ? 'genel' : oku();

/*
  Bolum temasi (31 Ekim, PLAN v3): <html data-bolum="lgs"> — index.css LGS'de
  zemini serin maviye ceviriyor. Bolum acilista bir kez belirlendigi icin
  burada bir kez yazmak yetiyor.
*/
if (typeof document !== 'undefined') document.documentElement.dataset.bolum = AKTIF_BOLUM;

/**
 * Sitedeki unite sayfasindan gelen istek: `?bolum=lgs&unite=3`. Adresten
 * okunup siliniyor; App bir kez calisilan uniteyi buna ayarliyor (bkz.
 * App, `ISTENEN_UNITE`). Yil sorulmadiysa once yil sorulur, unite hazir bekler.
 */
export const ISTENEN_UNITE: number | null = (() => {
  if (typeof window === 'undefined') return null;
  try {
    const adres = new URL(window.location.href);
    const n = Number(adres.searchParams.get('unite'));
    if (adres.searchParams.has('unite')) {
      adres.searchParams.delete('unite');
      history.replaceState(history.state, '', adres.pathname + adres.search + adres.hash);
    }
    return AKTIF_BOLUM === 'lgs' && Number.isInteger(n) && n >= 1 && n <= 10 ? n : null;
  } catch {
    return null;
  }
})();


/**
 * Kitap bolumleri: content/kitap.json (PDF ile ortak kaynak) + kart verisi.
 */
import kitap from '../../content/kitap.json';
import { CARD_BY_ID } from '../content';
import { kancaliMi, type Card, type Step } from '../types';

export const BOLUMLER: readonly (readonly string[])[] = kitap.bolumler;
export const BOLUM_SAYISI = BOLUMLER.length;

/** Kodsuz kullanicinin acik bolumu. */
export const DENEME_BOLUMU = 1;

export const gecerliBolum = (n: number): boolean => Number.isInteger(n) && n >= 1 && n <= BOLUM_SAYISI;

const kartlar = (ids: readonly string[]): Card[] =>
  ids.map((id) => CARD_BY_ID.get(id)).filter((c): c is Card => Boolean(c));

export const bolumKartlari = (n: number): Card[] => (gecerliBolum(n) ? kartlar(BOLUMLER[n - 1]) : []);

/** Kelimenin hangi bolumde oldugu (1'den baslar). */
export const BOLUM_NO: ReadonlyMap<string, number> = new Map(
  BOLUMLER.flatMap((ids, i) => ids.map((id) => [id, i + 1] as const)),
);

/**
 * HATIRLA (20 Ara): 3 bolumde bir — Bolum 4, 7, 10... baslamadan once.
 * Son 3 bolumun her birinden 3 KOLAY, cagrisimli kelime (motivasyon icin;
 * zor kelimeler "Bilemediklerim"e kalir).
 */
export const hatirlaGerekli = (n: number): boolean => gecerliBolum(n) && n >= 4 && n % 3 === 1;

/** Kolaylik sirasi: once cagrisimli, sonra baslangic seviyesi, sonra kisa kelime. */
const kolaylik = (c: Card): number =>
  (kancaliMi(c) ? 0 : 100) + (c.seviye === 'orta' ? 10 : 0) + Math.min(c.en.length, 9);

export function hatirlaKartlari(n: number): { bolum: number; kart: Card }[] {
  if (!hatirlaGerekli(n)) return [];
  const sonuc: { bolum: number; kart: Card }[] = [];
  for (let b = n - 3; b <= n - 1; b++) {
    const secilen = bolumKartlari(b)
      .map((kart, sira) => ({ kart, sira }))
      .sort((x, y) => kolaylik(x.kart) - kolaylik(y.kart) || x.sira - y.sira)
      .slice(0, 3)
      .sort((x, y) => x.sira - y.sira);
    for (const { kart } of secilen) sonuc.push({ bolum: b, kart });
  }
  return sonuc;
}

/** Online alistirmalar (20 Ara): 4 tane, hepsi istege bagli. Adim = exercise.ts ADIM. */
export const ALISTIRMALAR: readonly { step: Step; ad: string; aciklama: string }[] = [
  { step: 1, ad: 'Eşleştirme', aciklama: 'Kelimeyi anlamıyla eşle' },
  { step: 3, ad: 'Ters seçmeli', aciklama: 'Türkçeyi gör, İngilizcesini seç' },
  { step: 5, ad: 'Yazma', aciklama: 'Kelimeyi kendin yaz' },
  { step: 6, ad: 'Dinleme', aciklama: 'Sesi dinle, yaz' },
];

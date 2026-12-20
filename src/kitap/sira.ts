/**
 * KITAP BOLUM SIRASI — gecici sira ureticisi (21 Ara).
 *
 * Kitap (PDF) ve uygulama ayni dosyadan okur: `content/kitap.json`.
 * Bu fonksiyon o dosyanin ILK halini uretiyor; kesin sira kitapla birlikte
 * belirlenince dosya elle duzenlenir, fonksiyon bir daha calismaz.
 *
 * Kural (NOTLAR, 20 Ara): bolum = 12 kelime, her bolumde en az 5 cagrisimli
 * kelime. Bolum 1 PDF ornegindeki 12 kelimedir. Kalanlar Genel destenin
 * sirasini korur; cagrisimlilar bolumlere esit serpistirilir.
 */
import { kancaliMi, type Card } from '../types';

export const BOLUM_BOYU = 12;

export const BOLUM_1 = [
  'dirt', 'pillow', 'succeed', 'excuse', 'delicious', 'carrot',
  'chop', 'treasure', 'genius', 'anchor', 'advice', 'ancient',
] as const;

export function kitapSirasi(deste: readonly Pick<Card, 'id' | 'hook'>[], ilk: readonly string[] = BOLUM_1): string[][] {
  const ilkSet = new Set(ilk);
  const kalan = deste.filter((c) => !ilkSet.has(c.id));
  const yer = new Map(kalan.map((c, i) => [c.id, i]));
  const kancali = kalan.filter(kancaliMi);
  const duz = kalan.filter((c) => !kancaliMi(c));
  const bolumSayisi = Math.ceil(kalan.length / BOLUM_BOYU);
  const bolumler: string[][] = [[...ilk]];
  let k = 0;
  let d = 0;
  for (let b = 1; b <= bolumSayisi; b++) {
    const boy = Math.min(BOLUM_BOYU, kalan.length - (b - 1) * BOLUM_BOYU);
    // b. bolumun sonunda toplam kac cagrisimli dagitilmis olmali
    const hedef = Math.round((kancali.length * b) / bolumSayisi);
    let alK = Math.min(hedef - k, boy, kancali.length - k);
    let alD = boy - alK;
    if (alD > duz.length - d) {
      alD = duz.length - d;
      alK = boy - alD;
    }
    const secilen = [...kancali.slice(k, k + alK), ...duz.slice(d, d + alD)];
    k += alK;
    d += alD;
    secilen.sort((x, y) => yer.get(x.id)! - yer.get(y.id)!);
    bolumler.push(secilen.map((c) => c.id));
  }
  return bolumler;
}

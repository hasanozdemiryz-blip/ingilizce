/**
 * Hatirla kelimeleri ve bolum verisi — uygulamayla AYNI secim
 * (src/kitap/veri.ts `hatirlaKartlari`). Esitligi src/kitap/pdf-secim.test.ts denetler.
 */
const kolaylik = (c) =>
  (c.hook.trim() !== '' ? 0 : 100) + (c.seviye === 'orta' ? 10 : 0) + Math.min(c.en.length, 9);

export const hatirlaGerekli = (n, toplam) => n >= 4 && n <= toplam && n % 3 === 1;

/** bolumler: Card[][] (0'dan baslar). Doner: [{ bolum, kart }] x 9 */
export function hatirlaSec(bolumler, n) {
  if (!hatirlaGerekli(n, bolumler.length)) return [];
  const sonuc = [];
  for (let b = n - 3; b <= n - 1; b++) {
    const secilen = bolumler[b - 1]
      .map((kart, sira) => ({ kart, sira }))
      .sort((x, y) => kolaylik(x.kart) - kolaylik(y.kart) || x.sira - y.sira)
      .slice(0, 3)
      .sort((x, y) => x.sira - y.sira);
    for (const { kart } of secilen) sonuc.push({ bolum: b, kart });
  }
  return sonuc;
}

/** Sabit tohumlu karistirma: ayni bolum her uretimde ayni test sirasini verir. */
export function karistir(liste, tohum) {
  let s = (tohum * 2654435761) >>> 0 || 1;
  const r = () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9 >>> 0) / 2 ** 32);
  const a = [...liste];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

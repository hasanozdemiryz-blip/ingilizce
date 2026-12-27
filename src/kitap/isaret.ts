/**
 * Cagrisim cumlesini isaretler: cagrisim SARI, anlam KIRMIZI (ekleriyle).
 * PDF ureticisi de bunu kullanir: tools/kitap-pdf/uret.mjs (tek kural, iki yer).
 * Cok kelimeli cagrisim ("su iç", "şu gar") butun olarak isaretlenir; butunu yoksa ilk kelimesi.
 * Son harf yumusayabilir: dert → derdi, yastık → yastığın.
 */
import type { Card } from '../types';

export type Parca = { t: string; tur?: 'kanca' | 'anlam' };

const kucuk = (s: string) => s.toLocaleLowerCase('tr');
const YUMUSA: Record<string, string> = { k: 'ğ', t: 'd', ç: 'c', p: 'b' };
const kok = (w: string): string[] => {
  const y = YUMUSA[w.at(-1) ?? ''];
  return y ? [w, w.slice(0, -1) + y] : [w];
};

export function isaretle(card: Pick<Card, 'hook' | 'tr' | 'sentence'>): Parca[] {
  const h = card.hook ? kucuk(card.hook.trim()) : '';
  const anlam = kucuk(card.tr)
    .split(/[,;(]/)[0]
    .trim()
    .split(' ')
    .map((w) => (w.length > 4 ? w.replace(/m[ea]k$/, '') : w))
    .flatMap(kok)
    .filter(Boolean);
  const kelimeler = card.sentence.split(' ');
  // Cagrisimin cumledeki yeri: [bas, son). Son kelime ek alabilir (garda, sepeti).
  const uyar = (w: string, k: string) => {
    const x = kucuk(w);
    return kok(k).some((y) => x.startsWith(y)) || (k.length > 3 && x.startsWith(k.slice(0, -1)));
  };
  const hk = h.split(/\s+/).filter(Boolean);
  let kBas = -1;
  let kSon = -1;
  if (hk.length) {
    kBas = kelimeler.findIndex((_, i) => hk.every((k, n) => i + n < kelimeler.length && uyar(kelimeler[i + n], k)));
    kSon = kBas + hk.length;
    if (kBas < 0 && hk.length > 1 && hk[0].length > 3) {
      kBas = kelimeler.findIndex((w) => uyar(w, hk[0]));
      kSon = kBas + 1;
    }
  }
  const sonuc: Parca[] = [];
  const ekle = (p: Parca) => {
    const son = sonuc.at(-1);
    if (son && son.tur === p.tur) son.t += p.t;
    else sonuc.push({ ...p });
  };
  kelimeler.forEach((w, i) => {
    const kancada = kBas >= 0 && i >= kBas && i < kSon;
    if (i) ekle({ t: ' ', tur: kancada && i > kBas ? 'kanca' : sonuc.at(-1)?.tur === 'anlam' ? 'anlam' : undefined });
    const m = w.match(/^(.*?)([,.!?]*)$/)!;
    const x = kucuk(w);
    if (kancada) {
      ekle({ t: m[1], tur: 'kanca' });
      if (m[2]) ekle({ t: m[2] });
      return;
    }
    if (anlam.some((a) => x.startsWith(a))) {
      ekle({ t: m[1], tur: 'anlam' });
      if (m[2]) ekle({ t: m[2] });
      return;
    }
    ekle({ t: w });
  });
  // Anlam parcasinin sonunda kalan bosluk duz metne gecsin.
  return sonuc.flatMap((p) => {
    if (p.tur === 'anlam' && p.t.endsWith(' ')) return [{ t: p.t.trimEnd(), tur: p.tur }, { t: ' ' }];
    return [p];
  });
}

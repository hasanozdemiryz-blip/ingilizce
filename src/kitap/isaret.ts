/**
 * Cagrisim cumlesini isaretler: cagrisim SARI, anlam KIRMIZI (ekleriyle).
 * PDF ureticisiyle ayni kural: instagram/kitap/telefon/uret.mjs `isaret`.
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
  let kancaBulundu = !h;
  const sonuc: Parca[] = [];
  const ekle = (p: Parca) => {
    const son = sonuc.at(-1);
    if (son && son.tur === p.tur) son.t += p.t;
    else sonuc.push({ ...p });
  };
  card.sentence.split(' ').forEach((w, i) => {
    if (i) ekle({ t: ' ', tur: sonuc.at(-1)?.tur === 'anlam' ? 'anlam' : undefined });
    const m = w.match(/^(.*?)([,.!?]*)$/)!;
    const x = kucuk(w);
    if (!kancaBulundu && (x.startsWith(h) || (h.length > 3 && x.startsWith(h.slice(0, -1))))) {
      kancaBulundu = true;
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

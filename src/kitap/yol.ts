/**
 * KITAP ADRESLERI. PDF'teki bolum baglantisi: hafizada.com/ingilizce/?k=<n>
 *
 * Yol (/kitap/3) yerine sorgu: GitHub Pages'te sunucu yonlendirmesi yok,
 * ilk kez gelen ziyaretcide /ingilizce/kitap/3 404 verirdi. ?k=3 her yerde
 * index.html'e duser, servis calisani olmadan da acilir.
 */
import type { Step } from '../types';
import { gecerliBolum } from './veri';

export type Sayfa =
  | { t: 'ana' }
  | { t: 'bolum'; n: number }
  | { t: 'alistirma'; n: number; step: Step }
  | { t: 'hatirla'; n: number }
  | { t: 'bilemediklerim' }
  | { t: 'kod' }
  | { t: 'hesap' };

const ADIMLAR = new Set([1, 3, 5, 6]);

export function cozumle(arama: string): Sayfa {
  const p = new URLSearchParams(arama);
  const k = Number(p.get('k'));
  const h = Number(p.get('h'));
  const a = Number(p.get('a'));
  if (gecerliBolum(h)) return { t: 'hatirla', n: h };
  if (gecerliBolum(k)) {
    if (ADIMLAR.has(a)) return { t: 'alistirma', n: k, step: a as Step };
    return { t: 'bolum', n: k };
  }
  const s = p.get('s');
  if (s === 'bilemediklerim') return { t: 'bilemediklerim' };
  if (s === 'kod') return { t: 'kod' };
  if (s === 'hesap') return { t: 'hesap' };
  return { t: 'ana' };
}

export function adres(s: Sayfa): string {
  const kok = import.meta.env.BASE_URL;
  switch (s.t) {
    case 'ana':
      return kok;
    case 'bolum':
      return `${kok}?k=${s.n}`;
    case 'alistirma':
      return `${kok}?k=${s.n}&a=${s.step}`;
    case 'hatirla':
      return `${kok}?h=${s.n}`;
    case 'bilemediklerim':
      return `${kok}?s=bilemediklerim`;
    case 'kod':
      return `${kok}?s=kod`;
    case 'hesap':
      return `${kok}?s=hesap`;
  }
}

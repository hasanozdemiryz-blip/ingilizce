/**
 * Okunus (Turkce harflerle yaklasik): PDF ile ayni kaynak, tools/kelime-ek.txt.
 * Su an ~400 kelimede var; olmayan kartta satir gizlenir (NOTLAR: ~1.000 okunus eksik).
 */
import ham from '../../tools/kelime-ek.txt?raw';

/** PDF orneginde kelime-ek.txt'de olmayanlar (instagram/kitap/telefon/uret.mjs OK). */
const EK: Record<string, string> = {
  succeed: 'sıksiid', delicious: 'dilişıs', mash: 'meş', chop: 'çop', recipe: 'resıpi',
  ancient: 'eynşınt', trust: 'trast', genius: 'ciinyıs', advice: 'ıdvays', device: 'divays',
  excuse: 'ikskyuus', promise: 'promis', secret: 'siikrıt', share: 'şer', treasure: 'trejır',
  honest: 'onıst', compass: 'kampıs', neighbour: 'neybır', thirsty: 'törsti', guest: 'gest',
  reward: 'rivord', backpack: 'bekpek', decide: 'disayd', crazy: 'kreyzi', funny: 'fani',
};

const OKUNUS = new Map<string, string>(Object.entries(EK));
for (const satir of ham.split(/\r?\n/)) {
  if (!satir || satir[0] === '#') continue;
  const [id, ok] = satir.split('|');
  if (id && ok && !OKUNUS.has(id)) OKUNUS.set(id, ok);
}

export const okunus = (id: string): string | undefined => OKUNUS.get(id);

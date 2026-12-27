/**
 * Okunus (Turkce harflerle yaklasik): PDF ile ayni kaynak.
 *   tools/kelime-ek.txt  — site kelime sayfalariyla ortak (~400 kelime)
 *   tools/okunus-ek.txt  — kitabin geri kalani (27 Ara)
 * Kitaptaki her kelimenin okunusu olmali: okunus.test.ts denetler.
 */
import ham from '../../tools/kelime-ek.txt?raw';
import ek from '../../tools/okunus-ek.txt?raw';

const OKUNUS = new Map<string, string>();
for (const satir of `${ek}\n${ham}`.split(/\r?\n/)) {
  if (!satir || satir[0] === '#') continue;
  const [id, ok] = satir.split('|');
  if (id && ok && !OKUNUS.has(id)) OKUNUS.set(id, ok);
}

export const okunus = (id: string): string | undefined => OKUNUS.get(id);

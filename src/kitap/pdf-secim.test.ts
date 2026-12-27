import { expect, test } from 'vitest';
import { okunus } from './okunus';
import { BOLUMLER, BOLUM_SAYISI, bolumKartlari, hatirlaKartlari } from './veri';
// @ts-expect-error duz JS modulu (PDF ureticisi)
import { hatirlaSec } from '../../tools/kitap-pdf/secim.mjs';

test('kitaptaki her kelimenin okunusu var', () => {
  expect(BOLUMLER.flat().filter((id) => !okunus(id))).toEqual([]);
});

test('PDF ile uygulama ayni Hatirla kelimelerini secer', () => {
  const bolumler = BOLUMLER.map((_, i) => bolumKartlari(i + 1));
  const yaz = (l: { bolum: number; kart: { id: string } }[]) => l.map((x) => `${x.bolum}:${x.kart.id}`);
  for (let n = 1; n <= BOLUM_SAYISI; n++) expect(yaz(hatirlaSec(bolumler, n))).toEqual(yaz(hatirlaKartlari(n)));
});

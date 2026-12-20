import { writeFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import kitap from '../../content/kitap.json';
import { genelDestesi } from '../content';
import { kancaliMi } from '../types';
import { BOLUM_1, BOLUM_BOYU, kitapSirasi } from './sira';

const deste = genelDestesi();

/*
  Dosyayi (yeniden) uretmek icin:  KITAP_URET=1 npx vitest run src/kitap/sira
  Kesin sira belirlendikten sonra BU KOMUT CALISTIRILMAZ; dosya elle duzenlenir.
*/
if (process.env.KITAP_URET === '1') {
  writeFileSync('content/kitap.json', JSON.stringify({ bolumler: kitapSirasi(deste) }, null, 1) + '\n');
}

describe('kitapSirasi', () => {
  const s = kitapSirasi(deste);
  test('her kelime bir kez, ilk bolum ornekteki', () => {
    expect(s.flat().length).toBe(deste.length);
    expect(new Set(s.flat()).size).toBe(deste.length);
    expect(s[0]).toEqual([...BOLUM_1]);
    expect(s.slice(0, -1).every((b) => b.length === BOLUM_BOYU)).toBe(true);
  });
  test('her bolumde en az 5 cagrisimli', () => {
    const k = new Map(deste.map((c) => [c.id, kancaliMi(c)]));
    expect(s.every((b) => b.filter((id) => k.get(id)).length >= 5)).toBe(true);
  });
});

describe('content/kitap.json', () => {
  const ids = new Set(deste.map((c) => c.id));
  const tum = kitap.bolumler.flat();
  test('desteyle uyumlu, tekrar yok, 12li', () => {
    expect(tum.every((id) => ids.has(id))).toBe(true);
    expect(new Set(tum).size).toBe(tum.length);
    expect(kitap.bolumler.slice(0, -1).every((b) => b.length === BOLUM_BOYU)).toBe(true);
  });
});

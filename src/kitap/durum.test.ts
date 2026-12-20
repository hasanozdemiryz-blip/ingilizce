import { describe, expect, test } from 'vitest';
import type { Cevap } from '../types';
import { bilemediklerim, bugun, kitapBirlestir, yapilanSayisi } from './durum';
import { BOLUMLER, hatirlaGerekli, hatirlaKartlari } from './veri';

describe('kitapBirlestir', () => {
  test('iki taraf yoksa alan eklenmez', () => {
    expect(kitapBirlestir(undefined, undefined)).toBeUndefined();
  });
  test('Calistim yenisi, alistirmalar birlesir', () => {
    expect(kitapBirlestir({ 1: { c: 5, a: [1] } }, { 1: { c: 9, a: [5, 1] }, 2: { a: [3] } })).toEqual({
      1: { c: 9, a: [1, 5] },
      2: { a: [3] },
    });
  });
});

describe('bugun ve sayac', () => {
  test('ilk isaretsiz bolum, 4. bolumde hatirla', () => {
    expect(bugun(undefined)).toEqual({ bolum: 1, hatirla: false });
    expect(bugun({ 1: { c: 1 }, 2: { c: 1 }, 3: { c: 1 } })).toEqual({ bolum: 4, hatirla: true });
  });
  test('sayac yalniz 4 alistirmayi sayar', () => {
    expect(yapilanSayisi({ a: [1, 2, 5, 6] })).toBe(3);
  });
});

describe('hatirla', () => {
  test('Bolum 4, 7, 10 oncesi', () => {
    expect([1, 2, 3, 4, 5, 7, 10, 11].map(hatirlaGerekli)).toEqual([false, false, false, true, false, true, true, false]);
  });
  test('son 3 bolumden 3er kelime', () => {
    const h = hatirlaKartlari(4);
    expect(h.length).toBe(9);
    expect(h.map((x) => x.bolum)).toEqual([1, 1, 1, 2, 2, 2, 3, 3, 3]);
    for (const { bolum, kart } of h) expect(BOLUMLER[bolum - 1]).toContain(kart.id);
  });
});

describe('bilemediklerim', () => {
  const c = (cardId: string, ok: boolean, ts: number): Cevap => ({ cardId, ok, ts, gun: '', step: 5, ipucu: false, kaynak: 'egzersiz' });
  test('son cevabi yanlis olanlar, sonra dogru bilinen cikar', () => {
    expect(bilemediklerim([c('dirt', false, 1), c('pillow', false, 2), c('dirt', true, 3), c('yok-boyle', false, 4)])).toEqual([
      'pillow',
    ]);
  });
});

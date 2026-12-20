import { describe, expect, it } from 'vitest';
import { den, e } from './ek';

describe('sayi ekleri', () => {
  it('yonelme', () => {
    expect([1, 2, 3, 6, 9, 10, 20, 40, 100, 117].map(e)).toEqual([
      "1'e", "2'ye", "3'e", "6'ya", "9'a", "10'a", "20'ye", "40'a", "100'e", "117'ye",
    ]);
  });
  it('ayrilma', () => {
    expect([1, 3, 4, 5, 6, 7, 9, 10, 40, 70, 100].map(den)).toEqual([
      "1'den", "3'ten", "4'ten", "5'ten", "6'dan", "7'den", "9'dan", "10'dan", "40'tan", "70'ten", "100'den",
    ]);
  });
});

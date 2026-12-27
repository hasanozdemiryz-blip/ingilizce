import { describe, expect, test } from 'vitest';
import { isaretle } from './isaret';

const yaz = (p: ReturnType<typeof isaretle>) =>
  p.map((x) => (x.tur === 'kanca' ? `[${x.t}]` : x.tur === 'anlam' ? `<${x.t}>` : x.t)).join('');

describe('isaretle', () => {
  test('kanca sari, anlam kirmizi', () => {
    expect(yaz(isaretle({ hook: 'dert', tr: 'kir', sentence: 'Kir dert oldu' }))).toBe('<Kir> [dert] oldu');
  });
  test('yumusama ve ekler', () => {
    expect(yaz(isaretle({ hook: 'pilav', tr: 'yastık', sentence: 'Biri yastığın üstüne pilav dökmüş' }))).toBe(
      'Biri <yastığın> üstüne [pilav] dökmüş',
    );
  });
  test('noktalama disarida, -mak eki atilir', () => {
    expect(yaz(isaretle({ hook: 'cin', tr: 'dâhi', sentence: 'Cin, dâhi çocuğa bulmaca sordu' }))).toBe(
      '[Cin], <dâhi> çocuğa bulmaca sordu',
    );
    expect(yaz(isaretle({ hook: 'saksı', tr: 'başarmak', sentence: 'Saksıdaki çiçeği büyütmeyi başardı' }))).toBe(
      '[Saksıdaki] çiçeği büyütmeyi <başardı>',
    );
  });
  test('cok kelimeli cagrisim butun isaretlenir', () => {
    expect(yaz(isaretle({ hook: 'şu gar', tr: 'şeker', sentence: 'Şu garda şeker satıyorlar' }))).toBe(
      '[Şu garda] <şeker> satıyorlar',
    );
    expect(yaz(isaretle({ hook: 'gard almak', tr: 'korumak', sentence: 'Gard al, korun' }))).toBe('[Gard] al, <korun>');
  });
  test('kancasiz kartta yalniz anlam', () => {
    expect(yaz(isaretle({ hook: '', tr: 'hazine', sentence: 'Kumda bir hazine sandığı buldular' }))).toBe(
      'Kumda bir <hazine> sandığı buldular',
    );
  });
});

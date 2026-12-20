/** Sayiya Turkce ek: Bolum 2'ye, Bolum 6'dan, Bolum 4'ten. Okunusun son kelimesine gore. */
const BIRLER = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'];
const ONLAR = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];

function sonKelime(n: number): string {
  if (n % 10) return BIRLER[n % 10];
  if (n % 100) return ONLAR[(n % 100) / 10];
  if (n % 1000) return 'yüz';
  return 'bin';
}

function sesler(n: number) {
  const k = sonKelime(n);
  const unlu = [...k].reverse().find((h) => 'aeıioöuü'.includes(h))!;
  const kalin = 'aıou'.includes(unlu);
  const son = k.at(-1)!;
  return { kalin, unluyleBiter: 'aeıioöuü'.includes(son), sert: 'çfhkpsşt'.includes(son) };
}

/** Yonelme: 2'ye, 3'e, 6'ya, 9'a */
export function e(n: number): string {
  const s = sesler(n);
  return `${n}'${s.unluyleBiter ? 'y' : ''}${s.kalin ? 'a' : 'e'}`;
}

/** Ayrilma: 1'den, 3'ten, 6'dan, 40'tan */
export function den(n: number): string {
  const s = sesler(n);
  return `${n}'${s.sert ? 't' : 'd'}${s.kalin ? 'a' : 'e'}n`;
}

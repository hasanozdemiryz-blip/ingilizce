import { describe, expect, it } from 'vitest';
import { pdfYap } from './pdf';
import { CILT, ciltler, ogrenmeSirasi } from './kelimeKitabi';
import { CARDS } from './content';
import { introduceCard, markKnown } from './scheduler';

const bayt = async (b: Blob) => new Uint8Array(await b.arrayBuffer());

describe('pdfYap', () => {
  it('xref tablosu her nesnenin gercek yerini gosterir', async () => {
    const jpeg = new Uint8Array([255, 216, 1, 2, 3, 255, 217]);
    const b = await bayt(pdfYap([{ jpeg, en: 900, boy: 1500 }, { jpeg, en: 900, boy: 1500 }], 'Çağrışım'));
    const s = Array.from(b, (x) => String.fromCharCode(x)).join('');
    expect(s.startsWith('%PDF-1.4')).toBe(true);
    expect(s).toContain('/Count 2');
    const xref = Number(s.match(/startxref\n(\d+)/)![1]);
    expect(s.slice(xref, xref + 4)).toBe('xref');
    const yerler = [...s.slice(xref).matchAll(/(\d{10}) 00000 n/g)].map((m) => Number(m[1]));
    expect(yerler).toHaveLength(9);
    yerler.forEach((y, i) => expect(s.slice(y, y + `${i + 1} 0 obj`.length)).toBe(`${i + 1} 0 obj`));
  });
});

describe('kelime kitabi', () => {
  it('yalniz ogrenilenler, ogrenme sirasiyla', () => {
    const a = introduceCard(CARDS[3], new Date('2026-12-02T10:00:00Z'));
    const b = introduceCard(CARDS[7], new Date('2026-12-01T10:00:00Z'));
    const c = markKnown(CARDS[1]);
    expect(ogrenmeSirasi([a, b, c]).map((k) => k.id)).toEqual([CARDS[7].id, CARDS[3].id]);
  });

  it('100 kelimelik ciltlere boler, sonuncu eksik kalabilir', () => {
    const kartlar = CARDS.slice(0, 230);
    expect(ciltler(kartlar).map((x) => x.length)).toEqual([CILT, CILT, 30]);
    expect(ciltler([])).toEqual([]);
  });
});

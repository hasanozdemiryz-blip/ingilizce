/**
 * Kitap ilerlemesi. AppState.kitap icinde durur; boylece mevcut senkron
 * paketiyle sunucuya gider (bkz. senkron.ts `birlestir`), sema degismez.
 *
 * Durumlar (20 Ara): "Calistim" (elle) ve "2/4 alistirma" sayaci. "Bitti" yok;
 * online kisim tamamen istege bagli.
 */
import { getState, setState } from '../db';
import type { AppState, Cevap, Step } from '../types';
import { ALISTIRMALAR, BOLUM_NO, BOLUM_SAYISI, hatirlaGerekli } from './veri';

export type BolumDurum = { c?: number; a?: Step[] };
export type KitapDurum = NonNullable<AppState['kitap']>;

const ADIMLAR = new Set(ALISTIRMALAR.map((a) => a.step));

/** Iki cihazin kitap durumunu birlestirir: Calistim'in yenisi, alistirmalarin birlesimi. Saf. */
export function kitapBirlestir(a?: KitapDurum, b?: KitapDurum): KitapDurum | undefined {
  if (!a && !b) return undefined;
  const sonuc: KitapDurum = {};
  for (const k of new Set([...Object.keys(a ?? {}), ...Object.keys(b ?? {})])) {
    const x = a?.[k] ?? {};
    const y = b?.[k] ?? {};
    const c = Math.max(x.c ?? 0, y.c ?? 0);
    const adim = [...new Set([...(x.a ?? []), ...(y.a ?? [])])].sort((p, q) => p - q);
    const d: BolumDurum = {};
    if (c) d.c = c;
    if (adim.length) d.a = adim;
    sonuc[k] = d;
  }
  return sonuc;
}

export const yapilanSayisi = (d?: BolumDurum): number => (d?.a ?? []).filter((s) => ADIMLAR.has(s)).length;

async function guncelle(n: number, f: (d: BolumDurum) => BolumDurum): Promise<void> {
  const s = await getState();
  const kitap = { ...(s.kitap ?? {}) };
  kitap[n] = f(kitap[n] ?? {});
  await setState({ kitap });
}

export const calistimIsaretle = (n: number, now = Date.now()) => guncelle(n, (d) => ({ ...d, c: now }));
export const calistimGeriAl = (n: number) =>
  guncelle(n, (d) => {
    const { c: _c, ...kalan } = d;
    return kalan;
  });
export const alistirmaYapildi = (n: number, step: Step) =>
  guncelle(n, (d) => ({ ...d, a: [...new Set([...(d.a ?? []), step])].sort((p, q) => p - q) }));

/**
 * "Bugun": "Calistim" isaretlenmemis ilk bolum. Bolum 4, 7, 10... ise once
 * Hatirla onerilir. Hepsi bittiyse null.
 */
export function bugun(durum: KitapDurum | undefined): { bolum: number; hatirla: boolean } | null {
  for (let n = 1; n <= BOLUM_SAYISI; n++) {
    if (!durum?.[n]?.c) return { bolum: n, hatirla: hatirlaGerekli(n) };
  }
  return null;
}

/**
 * BILEMEDIKLERIM: kitaptaki kelimelerden EN SON cevabi yanlis olanlar.
 * Sonradan dogru bilinen kendiliginden listeden cikar.
 */
export function bilemediklerim(cevaplar: readonly Cevap[]): string[] {
  const son = new Map<string, Cevap>();
  for (const c of cevaplar) {
    if (!BOLUM_NO.has(c.cardId)) continue;
    const v = son.get(c.cardId);
    if (!v || c.ts >= v.ts) son.set(c.cardId, c);
  }
  return [...son.values()]
    .filter((c) => !c.ok)
    .sort((x, y) => (BOLUM_NO.get(x.cardId)! - BOLUM_NO.get(y.cardId)!) || x.ts - y.ts)
    .map((c) => c.cardId);
}

/**
 * KITAP ERISIMI (20 Ara): kitabi alan tek kullanimlik kodla girer; kod hesaba
 * baglanir, erisim SURESIZ. Kodsuz kisi yalniz Bolum 1'i dener. Eski uyeler de
 * kod alir.
 *
 * Sunucu: supabase/migrations/20261221000000_kitap_kod.sql
 *   kitap_erisim  — kullanici basina bir satir; kullanici yalniz kendini okur
 *   kod_kullan(kod) — kodu hesaba baglar (security definer)
 *
 * Sonuc cihazda onbellekte: cevrimdisi da acilsin, her acilista beklemesin.
 */
import { useEffect, useState } from 'react';
import { istemciAl, type Uye } from '../uyelik';

const ONBELLEK = 'hafizada.kitap.erisim';
/** Yalniz gelistirmede: localStorage'a '1' yazilirsa erisim var sayilir. */
const GELISTIRME = 'hafizada.kitap.gelistirme';

function onbellekOku(uyeId: string): boolean {
  try {
    if (import.meta.env.DEV && localStorage.getItem(GELISTIRME) === '1') return true;
    return localStorage.getItem(ONBELLEK) === uyeId;
  } catch {
    return false;
  }
}

function onbellekYaz(uyeId: string, var_: boolean) {
  try {
    if (var_) localStorage.setItem(ONBELLEK, uyeId);
    else if (localStorage.getItem(ONBELLEK) === uyeId) localStorage.removeItem(ONBELLEK);
  } catch {
    /* depolama kapali: her acilista sunucuya sorulur */
  }
}

/** Sunucuya sorar; ag yoksa onbellekteki cevap gecerli. */
export async function erisimDenetle(uyeId: string): Promise<boolean> {
  if (onbellekOku(uyeId) && import.meta.env.DEV) return true;
  const istemci = await istemciAl();
  if (!istemci) return onbellekOku(uyeId);
  const { data, error } = await istemci.from('kitap_erisim').select('kullanici').eq('kullanici', uyeId).maybeSingle();
  if (error) return onbellekOku(uyeId);
  onbellekYaz(uyeId, Boolean(data));
  return Boolean(data);
}

export type KodSonuc = 'tamam' | 'gecersiz' | 'hata';

/** Kodu bu hesaba baglar. Bosluk ve tire farki onemsiz, buyuk/kucuk harf de. */
export async function kodKullan(uyeId: string, kod: string): Promise<KodSonuc> {
  const temiz = kod.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (temiz.length < 8) return 'gecersiz';
  const istemci = await istemciAl();
  if (!istemci) return 'hata';
  const { data, error } = await istemci.rpc('kod_kullan', { girilen: temiz });
  if (error) return 'hata';
  if (data === true) {
    onbellekYaz(uyeId, true);
    return 'tamam';
  }
  return 'gecersiz';
}

/** Bilesen kancasi: uye yoksa erisim yok; varsa onbellek hemen, sunucu sonra. */
export function useErisim(uye: Uye | null): { erisim: boolean; yenile: () => void } {
  const [erisim, setErisim] = useState(() => (uye ? onbellekOku(uye.id) : false));
  const [tur, setTur] = useState(0);
  useEffect(() => {
    if (!uye) {
      setErisim(false);
      return;
    }
    setErisim(onbellekOku(uye.id));
    let iptal = false;
    void erisimDenetle(uye.id).then((v) => {
      if (!iptal) setErisim(v);
    });
    return () => {
      iptal = true;
    };
  }, [uye, tur]);
  return { erisim, yenile: () => setTur((n) => n + 1) };
}

/**
 * KITAP MODU (21 Ara). Urun artik "1.400 Ingilizce kelime" PDF'i; uygulama ona
 * eslik eden sade destek ve takip araci (NOTLAR, KITAP/PDF FIKRI).
 *
 * `kitap` dalinda VARSAYILAN ACIK. `VITE_KITAP=0` ile eski uygulama gelir.
 * Dal satis gunu `main`'e birlesince yeni sistem kendiliginden yayina cikar;
 * o gune kadar canli site eski haliyle durur.
 */
export const KITAP_MODU: boolean = import.meta.env.VITE_KITAP !== '0';

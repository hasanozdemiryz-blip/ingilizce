/**
 * KELIME PDF'LERI (30 Aralik, Hasan).
 *
 *   dersPdf   — ders sonunda, yalniz o dersin kelimeleri
 *   ciltPdf   — "Kelime kitabım": ogrenilenler 100'er kelimelik ciltlerde
 *   tamamPdf  — bolumun hepsini bitirene tek dosya
 *
 * TELEFONDA URETILIR, sunucuda saklanmaz: ders bitirdikce depolama buyumez,
 * internet de gerekmez (gorseller zaten onbellekte).
 * Kitap satisa cikarsa `PDF_ACIK` false yapilir; dugmelerin hepsi kalkar.
 */
import { CARD_BY_ID, CARDS } from './content';
import { dosyayiIndir } from './dosya';
import { pdfYap, type PdfSayfa } from './pdf';
import { kancaliMi, type Card, type Progress } from './types';
import { t } from './dil';

export const PDF_ACIK = true;
export const CILT = 100;

/** Ogrenilen kartlar, ogrenildikleri sirayla — kitap ders ders kalinlasir. */
export function ogrenmeSirasi(progress: readonly Progress[]): Card[] {
  return progress
    .filter((p) => p.introduced && p.introducedAt)
    .map((p) => ({ zaman: p.introducedAt!, card: CARD_BY_ID.get(p.cardId) }))
    .filter((x): x is { zaman: string; card: Card } => Boolean(x.card))
    .sort((a, b) => a.zaman.localeCompare(b.zaman) || a.card.order - b.card.order)
    .map((x) => x.card);
}

export function ciltler(kartlar: readonly Card[]): Card[][] {
  const sonuc: Card[][] = [];
  for (let i = 0; i < kartlar.length; i += CILT) sonuc.push(kartlar.slice(i, i + CILT));
  return sonuc;
}

/** Sayfa: 900x1500, iki kelime. Telefonda yakinlastirmadan okunur. */
const W = 900;
const H = 1500;
const BASLIK = "'Nunito', system-ui, sans-serif";
const GOVDE = "'Jakarta', 'Segoe UI', system-ui, sans-serif";
const INK = '#16233a';
const SOLUK = '#5c6b85';

async function fontlar() {
  if (typeof document === 'undefined' || !document.fonts) return;
  // Turkce harfler: latin-ext dosyasi da yuklensin
  const ornek = 'aA\u011f\u011e\u0131\u0130\u015f\u015e\u00e7\u201c';
  await Promise.all(
    [`800 60px ${BASLIK}`, `700 60px ${BASLIK}`, `500 40px ${GOVDE}`, `700 40px ${GOVDE}`].map((f) =>
      document.fonts.load(f, ornek).catch(() => undefined),
    ),
  );
}

async function resim(card: Card): Promise<HTMLImageElement | null> {
  if (!card.image) return null;
  const img = new Image();
  img.src = card.image;
  try {
    await img.decode();
    return img;
  } catch {
    return null; // cevrimdisi ve onbellekte yok: sayfa yine de cikar
  }
}

type Cizim = CanvasRenderingContext2D;

/** Metin genislige sigana kadar punto kucultur. */
function sigdir(ctx: Cizim, metin: string, agirlik: number, punto: number, aile: string, genislik: number, enAz = 26) {
  let p = punto;
  do ctx.font = `${agirlik} ${p}px ${aile}`;
  while (ctx.measureText(metin).width > genislik && (p -= 2) >= enAz);
}

/** En fazla `satir` satira boler; sigmazsa punto kuculur. */
function satirla(ctx: Cizim, metin: string, punto: number, genislik: number, satir: number): { satirlar: string[]; punto: number } {
  for (let p = punto; ; p -= 2) {
    ctx.font = `500 ${p}px ${GOVDE}`;
    const liste: string[] = [''];
    for (const kelime of metin.split(/\s+/)) {
      const dene = liste[liste.length - 1] ? `${liste[liste.length - 1]} ${kelime}` : kelime;
      if (ctx.measureText(dene).width <= genislik || !liste[liste.length - 1]) liste[liste.length - 1] = dene;
      else liste.push(kelime);
    }
    if (liste.length <= satir || p <= 22) return { satirlar: liste.slice(0, satir + 1), punto: p };
  }
}

function zemin(ctx: Cizim, ust: string, no: string) {
  ctx.fillStyle = '#fff7e4';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'left';
  ctx.fillStyle = INK;
  ctx.font = `800 34px ${BASLIK}`;
  ctx.fillText(ust, 50, 66);
  ctx.textAlign = 'right';
  ctx.fillStyle = SOLUK;
  ctx.font = `700 28px ${GOVDE}`;
  ctx.fillText(no, W - 50, 64);
  ctx.textAlign = 'center';
  ctx.font = `700 24px ${GOVDE}`;
  ctx.fillText('Hafızada İngilizce · hafizada.com', W / 2, H - 24);
}

async function kart(ctx: Cizim, card: Card, y: number) {
  const x = 50;
  const en = W - 100;
  const boy = 660;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(x, y, en, boy, 40);
  ctx.fill();

  const gorsel = await resim(card);
  const gEn = 480;
  const gBoy = 360;
  const gx = (W - gEn) / 2;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(gx, y + 24, gEn, gBoy, 28);
  ctx.clip();
  if (gorsel) ctx.drawImage(gorsel, gx, y + 24, gEn, gBoy);
  else {
    ctx.fillStyle = '#e2edfd';
    ctx.fillRect(gx, y + 24, gEn, gBoy);
  }
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.fillStyle = INK;
  sigdir(ctx, card.en, 800, 72, BASLIK, en - 80);
  ctx.fillText(card.en, W / 2, y + 456);

  // Anlam: marka sarisi serit ustunde
  sigdir(ctx, card.tr, 800, 44, BASLIK, en - 140);
  const tEn = ctx.measureText(card.tr).width;
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.roundRect(W / 2 - tEn / 2 - 20, y + 480, tEn + 40, 56, 14);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.fillText(card.tr, W / 2, y + 523);

  if (card.sentence) {
    const { satirlar, punto } = satirla(ctx, card.sentence, 32, en - 90, kancaliMi(card) ? 1 : 2);
    let sy = y + 590;
    if (kancaliMi(card)) {
      ctx.fillStyle = SOLUK;
      sigdir(ctx, `${t('Çağrışım')}: “${card.hook}”`, 700, 30, GOVDE, en - 90, 22);
      ctx.fillText(`${t('Çağrışım')}: “${card.hook}”`, W / 2, y + 582);
      sy = y + 628;
    }
    ctx.font = `500 ${punto}px ${GOVDE}`;
    ctx.fillStyle = INK;
    satirlar.forEach((s, i) => ctx.fillText(s, W / 2, sy + i * (punto + 8)));
  }
}

/** Son sayfada yer kaldiysa: kelimeler anlamsiz, hatirlama icin. */
function hatirla(ctx: Cizim, kartlar: readonly Card[], y: number) {
  ctx.textAlign = 'center';
  ctx.fillStyle = INK;
  ctx.font = `800 50px ${BASLIK}`;
  ctx.fillText(t('Anlamlarını hatırlıyor musun?'), W / 2, y + 90);
  kartlar.slice(-5).forEach((c, i) => {
    const ky = y + 130 + i * 100;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(120, ky, W - 240, 84, 24);
    ctx.fill();
    ctx.fillStyle = INK;
    sigdir(ctx, c.en, 800, 42, BASLIK, W - 300);
    ctx.fillText(c.en, W / 2, ky + 56);
  });
}

async function sayfala(kartlar: readonly Card[], ust: string, kalite: number, ilerleme?: (oran: number) => void): Promise<PdfSayfa[]> {
  await fontlar();
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  const toplam = Math.ceil(kartlar.length / 2);
  const sayfalar: PdfSayfa[] = [];
  for (let i = 0; i < toplam; i++) {
    zemin(ctx, ust, `${i + 1} / ${toplam}`);
    const ikisi = kartlar.slice(i * 2, i * 2 + 2);
    await kart(ctx, ikisi[0], 96);
    if (ikisi[1]) await kart(ctx, ikisi[1], 784);
    else hatirla(ctx, kartlar, 776);
    const blob = await new Promise<Blob>((tamam, hata) =>
      canvas.toBlob((b) => (b ? tamam(b) : hata(new Error(t('Görsel üretilemedi')))), 'image/jpeg', kalite),
    );
    sayfalar.push({ jpeg: new Uint8Array(await blob.arrayBuffer()), en: W, boy: H });
    ilerleme?.((i + 1) / toplam);
  }
  // iOS Safari tuval bellegini gec birakiyor
  canvas.width = 0;
  return sayfalar;
}

async function ver(kartlar: readonly Card[], ust: string, dosya: string, kalite: number, ilerleme?: (oran: number) => void) {
  const blob = pdfYap(await sayfala(kartlar, ust, kalite, ilerleme), ust);
  await dosyayiIndir(blob, dosya, ust);
}

export const dersPdf = (kartlar: readonly Card[], ilerleme?: (oran: number) => void) =>
  ver(kartlar, t('Bugünün {n} kelimesi', { n: kartlar.length }), `hafizada-${new Date().toLocaleDateString('sv-SE')}-${kartlar[0]?.en.replace(/[^a-z0-9]+/gi, '-') ?? 'ders'}.pdf`, 0.86, ilerleme);

export const ciltPdf = (kartlar: readonly Card[], no: number, ilerleme?: (oran: number) => void) =>
  ver(kartlar, t('Kelime kitabım · {no}. cilt', { no }), `hafizada-kelime-kitabim-${no}.pdf`, 0.78, ilerleme);

export const tamamPdf = (kartlar: readonly Card[], ilerleme?: (oran: number) => void) =>
  ver(kartlar, t('Kelime kitabım'), 'hafizada-kelime-kitabim-tamami.pdf', 0.68, ilerleme);

export const hepsiBitti = (kartlar: readonly Card[]) => kartlar.length >= CARDS.length;

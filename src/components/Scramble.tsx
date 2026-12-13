import { useEffect, useMemo, useState } from 'react';
import { harfKarolari } from '../exercise';
import { Card as CardShell, Yonerge } from './ui';
import { CagrisimIpucu } from './Cagrisim';
import type { Card } from '../types';
import { t } from '../dil';

/**
 * HARF DIZME — merdivenin 4. basamagi.
 *
 * Yazma ile secmeli arasindaki kopru: harfler veriliyor ama sira
 * verilmiyor. Kelimenin yazimi hala hatirlanmiyorken uretim denemesi
 * yapilabilsin diye var; bos bir kutuya bakip vazgecmenin panzehiri.
 *
 * YANLIS SIRA KURULAMAZ: yalnizca siradaki dogru harf yerlesir, yanlisa
 * dokunmak karoyu kisaca kirmiziya cevirir ve gecer. Boylece ekranda
 * hicbir zaman yanlis yazilmis bir kelime durmaz — dizilim bittiginde
 * kelime tanim geregi dogrudur.
 *
 * Bu, egzersizi bedavaya cevirmesin diye: yanlis dokunuslar sayilir ve
 * `temiz` bilgisi yukari verilir. Hatasiz dizen merdivende ilerler,
 * deneyerek bulan yerinde kalir (bkz. scheduler.ts uc durumlu kural).
 */
export function Scramble({
  card,
  hookRevealed,
  onSubmit,
}: {
  card: Card;
  hookRevealed: boolean;
  onSubmit: (yazilan: string, temiz: boolean) => void;
}) {
  const karolar = useMemo(() => harfKarolari(card.en), [card.en]);
  const [secili, setSecili] = useState<number[]>([]);
  const [hata, setHata] = useState<number | null>(null);
  const [hataSayisi, setHataSayisi] = useState(0);
  // Yerlesmis harfe / bos kutuya dokunuldu: kisa sallanma + ipucu (14 Ara, Clarity)
  const [sallanan, setSallanan] = useState<{ i: number; n: number } | null>(null);
  const [ipucu, setIpucu] = useState(false);

  useEffect(() => {
    setSecili([]);
    setHata(null);
    setHataSayisi(0);
    setSallanan(null);
    setIpucu(false);
  }, [card.id]);

  /*
    KARO BOYUTU KELIME UZUNLUGUNA GORE. Karolar 40x48'di, harfler kucuktu
    (7 Ekim: kullanici buyutulsun dedi). Setin yarisindan fazlasi 3-4
    harf; onlarda en buyuk. Cevap satiri TEK satir kaldigi icin 6-7 harfte 360px
    telefona sigacak kadar daraliyor (7 x 40px + bosluklar ~ 316px).
  */
  const boyut =
    karolar.length <= 4
      ? 'h-[4.5rem] w-16 text-4xl'
      : karolar.length === 5
        ? 'h-16 w-14 text-3xl'
        : karolar.length === 6
          ? 'h-14 w-12 text-2xl'
          : 'h-14 w-10 text-2xl';
  const kullanildi = new Set(secili);
  const siradakiHarf = card.en[secili.length];

  /*
    YERLESMIS HARFE DOKUNMA. Yanlis harf hic yerlesmedigi icin silme/geri alma
    yok; ama kullanicilar yesil harfe "duzelteyim" diye dokunup tepki alamiyordu
    (Clarity: kullanim disi ve ofkeli dokunmalarin hepsi burada). Artik kutu
    sallanir ve "siradaki harfi asagidan sec" ipucu cikar.
  */
  function kutuyaDokun(i: number) {
    if (secili.length >= karolar.length) return;
    setSallanan((o) => ({ i, n: (o?.n ?? 0) + 1 }));
    setIpucu(true);
  }

  function karoyaDokun(i: number) {
    if (kullanildi.has(i) || secili.length >= karolar.length) return;

    if (karolar[i] !== siradakiHarf) {
      setHata(i);
      setHataSayisi((n) => n + 1);
      setTimeout(() => setHata(null), 400);
      return;
    }

    const yeni = [...secili, i];
    /*
      BOSLUK KENDILIGINDEN (31 Ekim testi). Cok kelimeli ifadelerde ("get
      back", "hang on") bosluk havuzda BOS BEYAZ bir karo olarak duruyordu;
      kullanici onun bosluk oldugunu anlayamiyor ve takiliyordu. Artik
      havuzda yok; sirasi gelince kendisi yerlesiyor.
    */
    while (card.en[yeni.length] === ' ') {
      const b = karolar.findIndex((h, j) => h === ' ' && !yeni.includes(j));
      if (b < 0) break;
      yeni.push(b);
    }
    setSecili(yeni);
    if (yeni.length === karolar.length) {
      // Dizilim bittiginde kelime zaten dogru; bekletmeden sonuca gec.
      setTimeout(() => onSubmit(card.en, hataSayisi === 0), 350);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <CardShell className="w-full">
        <div className="flex flex-col items-center gap-3 py-6">
          <Yonerge>{t('Harfleri sıraya diz')}</Yonerge>
          <p className="text-[2.25rem] leading-none font-extrabold text-center">{card.tr}</p>
          {hookRevealed && (
            <span className="pop">
              <CagrisimIpucu card={card} />
            </span>
          )}
        </div>
      </CardShell>

      {/* Yazilan: bos kutucuklar kac harf oldugunu da soyler */}
      <div className="flex justify-center gap-1.5 min-h-[4.5rem]">
        {karolar.map((_, i) =>
          card.en[i] === ' ' ? (
            <span key={i} className="w-2 shrink-0" aria-hidden />
          ) : (
            <span
              key={sallanan?.i === i ? `${i}-${sallanan.n}` : i}
              onClick={() => kutuyaDokun(i)}
              className={`word grid ${boyut} place-items-center rounded-xl font-extrabold transition-all ${
                sallanan?.i === i ? 'sallan ' : ''
              }${
                i < secili.length
                  ? 'bg-grow-soft text-[#128a5f] shadow-[var(--shadow-soft)]'
                  : 'bg-white/45 text-transparent'
              }`}
            >
              {karolar[secili[i]] ?? '·'}
            </span>
          ),
        )}
      </div>

      {ipucu && secili.length < karolar.length && (
        <p className="pop text-center text-sm font-bold text-ink-soft">
          {t('Yerleşen harfler doğru. Sıradaki harfi aşağıdan seç.')}
        </p>
      )}

      <div className="flex flex-wrap justify-center gap-2">
        {karolar.map((h, i) =>
          h === ' ' ? null : (
            <button
              key={i}
              onClick={() => karoyaDokun(i)}
              className={`word grid ${boyut} place-items-center rounded-xl font-extrabold transition-all active:scale-90 ${
                kullanildi.has(i)
                  ? 'bg-sunken text-transparent'
                  : hata === i
                    ? 'bg-blush text-white'
                    : 'bg-white text-ink shadow-[var(--shadow-soft)]'
              }`}
            >
              {h}
            </button>
          ),
        )}
      </div>
    </div>
  );
}

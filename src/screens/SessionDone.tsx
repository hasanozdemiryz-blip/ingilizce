import { useState } from 'react';
import { SetFinale } from '../components/SetFinale';
import { Giris } from '../components/Giris';
import { Button, Ikon, Screen, Streak } from '../components/ui';
import { useUyelik, uyelikVarMi } from '../uyelik';
import { siradakiDavet } from '../davet';
import { CARD_BY_ID } from '../content';
import type { Kazanim } from '../cerceveler';
import { t } from '../dil';
import { kancaYazisi } from '../components/Cagrisim';
import { kancaliMi } from '../types';
import { PdfDugmesi } from '../components/PdfDugmesi';
import { PDF_ACIK, dersPdf } from '../kelimeKitabi';

/**
 * Ders bitisi.
 *
 * ONE CIKAN SEY OGRENILEN KELIMELER. Once ekranin ortasinda buyuk bir
 * "%87" ve "26 dogru · 4 yanlis" duruyordu; sinav kagidi gibiydi ve
 * kullanicinin eline ne gectigini gostermiyordu. Artik yeni kelimeler
 * gorselleri ve kancalariyla listeleniyor; dogru sayisi tek satir.
 *
 * `ilerleyen` hala gosteriliyor ama sade dille ("daha saglam"): yardimsiz
 * dogru gerekiyor (bkz. scheduler.ts), kancaya basip dogru bilen ilerlemez.
 */
export function SessionDone({
  count,
  streak,
  dogru,
  toplam,
  ilerleyen,
  yeniIdler,
  setBitti,
  kancalar,
  kazanim,
  davetGorulen,
  onDavetKapandi,
  onHome,
  sonrakiSayi = 0,
  gunlukDoldu = false,
  onSonraki,
}: {
  count: number;
  streak: number;
  dogru: number;
  toplam: number;
  /** Bu seansta bir basamak yukari cikan kelime sayisi */
  ilerleyen: number;
  /** Bu derste tanisilan kelimeler */
  yeniIdler: readonly string[];
  /** Bu ders setin SON kelimelerini getirdiyse true — bir kez yasanan an */
  setBitti: boolean;
  kancalar: { en: string; hook: string }[];
  /** Davet esikleri bundan besleniyor (bkz. davet.ts). */
  kazanim: Kazanim;
  davetGorulen: readonly string[];
  /** "Sonra" denince o ESIK susuyor — seans degil. */
  onDavetKapandi: (id: string) => void;
  onHome: () => void;
  /** Bugun acilabilecek siradaki dersin kelime sayisi (0: gunluk hedef doldu) */
  sonrakiSayi?: number;
  /** Gunluk yeni kelime hedefi doldu mu — "yarin acilacak" mesaji icin */
  gunlukDoldu?: boolean;
  onSonraki?: () => void;
}) {
  const yeniKelimeler = yeniIdler.map((id) => CARD_BY_ID.get(id)).filter((c) => c !== undefined);

  /*
    Uyelik daveti BURADA, kapida degil. Kayit ekrani ilk acilista cikarsa
    kullanici urunu gormeden karar vermek zorunda kalir; ders bitince
    elinde korunmaya deger bir sey var ve teklif anlam kazaniyor.

    Her derste DEGIL, yalnizca kilometre taslarinda (bkz. davet.ts) —
    her gun ayni seyi demek yildiriyor. Zaten uye olana ve uyelik
    kapaliyken hic cikmiyor.
  */
  const { uye, hazir } = useUyelik();
  const [girisAcik, setGirisAcik] = useState(false);
  const [kapatildi, setKapatildi] = useState(false);
  /*
    14 Ara (Hasan): davet artik HER ders sonunda. Esikler yalnizca basligi
    seciyor (en taze kilometre tasi); "Sonra" bu ekranda kapatir, bir
    sonraki ders sonunda yine cikar. `davetGorulen` burada artik okunmuyor.
  */
  void davetGorulen;
  const davet =
    // `hazir` olmadan girisli kullaniciya da "uye ol" gorunup kayboluyordu
    uyelikVarMi() && hazir && !uye && !kapatildi ? siradakiDavet(kazanim, []) : null;
  const sonrakiVar = sonrakiSayi > 0 && Boolean(onSonraki) && !setBitti;

  return (
    <Screen yanMenusuz>
      <div className="flex-1 flex flex-col justify-center items-center gap-3 text-center py-2">
        {/*
          Seti bitiren ders: seans yuzdesi geri cekiliyor. O an "%80 aldin"
          degil "bitirdin" ani; iki basligi yan yana koymak ikisini de
          kuculturdu. Yuzde zaten Ilerleme'de duruyor.
        */}
        {setBitti ? (
          <div className="rise">
            <SetFinale kancalar={kancalar} variant="ekran" />
          </div>
        ) : (
          <>
            <Ikon ad="ogren" className="pop h-11 w-11 mx-auto" />

            <div className="rise delay-1">
              <h1 className="word text-3xl font-bold">{yeniKelimeler.length > 0 ? t('Dersi bitirdin 🎉') : t('Ders bitti')}</h1>
              <p className="text-ink-soft mt-1.5 tabular-nums">
                {yeniKelimeler.length > 0
                  ? t('{n} yeni kelime öğrendin', { n: yeniKelimeler.length })
                  : t('{n} kelime tekrar ettin', { n: count })}
              </p>
            </div>

            {yeniKelimeler.length > 0 && (
              <ul className="rise delay-2 w-full max-w-sm flex flex-col gap-1.5 text-left">
                {yeniKelimeler.map((c) => (
                  <li key={c.id} className="flex items-center gap-3 rounded-2xl bg-surface p-1.5 pr-3.5 shadow-[var(--shadow-soft)]">
                    {c.image ? (
                      <img src={c.image} alt="" className="h-10 w-10 shrink-0 rounded-xl object-cover bg-sunken" />
                    ) : (
                      <span className="h-10 w-10 shrink-0 rounded-xl bg-sunken" />
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="word block font-extrabold leading-tight">{c.en}</span>
                      <span className="block text-sm text-ink-soft truncate">{c.tr}</span>
                    </span>
                    <span className="shrink-0 rounded-full bg-spark-soft px-2.5 py-1 text-sm font-bold">
                      {kancaliMi(c) ? `≈ ${c.hook}` : kancaYazisi(c)}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            {/* 30 Aralik (Hasan): dersin kelimeleri PDF olarak, telefonda uretiliyor */}
            {PDF_ACIK && yeniKelimeler.length > 0 && (
              <div className="rise delay-3 flex w-full max-w-sm flex-col gap-1.5">
                <PdfDugmesi
                  tur="ders"
                  uret={(ilerleme) => dersPdf(yeniKelimeler, ilerleme)}
                  className="w-full rounded-2xl bg-brand-soft px-4 py-3 text-center text-sm font-bold text-brand-deep transition active:scale-[0.98] disabled:opacity-70"
                >
                  {t('İstersen tekrar için PDF’ini indir')}
                </PdfDugmesi>
              </div>
            )}

            {toplam > 0 && (
              <p className="rise delay-3 text-sm text-ink-soft tabular-nums">
                {t('{dogru} / {toplam} doğru', { dogru, toplam })}
                {/*
                  Sifirsa gosterilmiyor: yeni kelimelerden olusan derste
                  merdiven oynamaz, "0 kelime" yazmak yaniltici olurdu.
                */}
                {ilerleyen > 0 && (
                  <>
                    <br />
                    <span className="font-bold text-[#128a5f]">
                      {t('{n} kelime daha sağlam', { n: ilerleyen })}
                    </span>
                  </>
                )}
              </p>
            )}
          </>
        )}

        {streak > 0 && (
          <div className="rise delay-3 flex items-center gap-2">
            <Streak count={streak} />
            <span className="text-sm text-ink-faint">
              {streak === 1 ? t('İlk günün') : t('{streak} gündür aralıksız', { streak })}
            </span>
          </div>
        )}
      </div>

      <div className="shrink-0 rise delay-3 flex flex-col gap-3">
        {davet && (
          <div className="rounded-card bg-surface px-5 py-4 text-left shadow-[var(--shadow-soft)]">
            <p className="text-sm font-bold">{davet.baslik}</p>
            <p className="mt-1 text-sm text-ink-soft">{davet.metin}</p>
            <div className="mt-3 flex items-center gap-2">
              <button
                onClick={() => setGirisAcik(true)}
                className="rounded-2xl bg-spark px-4 py-2 text-sm font-bold text-ink active:scale-95 transition"
              >
                {uye ? t('Tamamla') : t('Hesap aç')}
              </button>
              <button
                onClick={() => {
                  setKapatildi(true);
                  onDavetKapandi(davet.id);
                }}
                className="rounded-full px-3 py-2 text-sm font-semibold text-ink-faint active:scale-95 transition"
              >
                {t('Sonra')}
              </button>
            </div>
          </div>
        )}
        {/*
          SIRADAKI ADIM (14 Ara). Tek dugme "Ana ekran"di ve ekran siradaki
          dersten de, yarindan da soz etmiyordu.
        */}
        {gunlukDoldu && !setBitti && (
          <div className="rounded-card bg-grow-soft px-5 py-4 text-center">
            <p className="font-extrabold text-[#128a5f]">{t('Bugünlük yeni kelimeler bitti')}</p>
            <p className="mt-0.5 text-sm text-ink-soft">{t('Yarın yeni kelimeler açılacak.')}</p>
          </div>
        )}
        {sonrakiVar ? (
          <>
            <Button onClick={onSonraki}>{t('Sonraki {n} kelime', { n: sonrakiSayi })}</Button>
            <button
              onClick={onHome}
              className="py-1 text-center text-sm font-semibold text-ink-soft underline decoration-ink/25 underline-offset-4 active:opacity-60"
            >
              {t('Ana ekran')}
            </button>
          </>
        ) : (
          <Button onClick={onHome}>{t('Ana ekran')}</Button>
        )}
      </div>

      {girisAcik && (
        <Giris baslangicKip={uye ? 'bilgi' : 'kayit'} onKapat={() => setGirisAcik(false)} />
      )}
    </Screen>
  );
}

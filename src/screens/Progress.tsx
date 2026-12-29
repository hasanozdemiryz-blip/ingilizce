import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Card, Ikon, Screen, Streak } from '../components/ui';
import { getAnswers } from '../db';
import { TAB_SPACE } from '../components/TabBar';
import { FREEZE_MAX } from '../dates';
import { CARD_BY_ID, CARDS } from '../content';
import { PENCERELER, activeDays, asamaSayilari, successRate, type Pencere } from '../score';
import type { AppState, Cevap, Progress as ProgressRow, Step } from '../types';
import { BolumRozeti } from '../components/BolumRozeti';
import { LgsHarita } from '../components/LgsHarita';
import { AKTIF_BOLUM } from '../bolum';
import { DERS_ADIMLARI } from '../exercise';
import { KelimeKitabim } from '../components/KelimeKitabim';
import { t } from '../dil';

/**
 * YEDI ASAMA — Ilerleme'deki satirlar (14 Ara). 3-4-5 derste (30 Aralik'tan
 * beri), digerleri Egzersiz'de yapiliyor; iki baslik altinda duruyorlar. Adlar gecmis
 * zaman ve ACIK: kullanici derste tam olarak ne yaptigini okusun.
 * Renkler merdivenin uc bolgesi (tanima mavi, hatirlama sari, uretim nane).
 */
const ASAMALAR: { step: Step; ad: string; renk: string }[] = [
  { step: 1, ad: t('Resmiyle eşleştirdim'), renk: 'bg-brand' },
  { step: 2, ad: t('İngilizcesini görüp anlamını seçtim'), renk: 'bg-brand' },
  { step: 3, ad: t('Türkçesini görüp İngilizcesini seçtim'), renk: 'bg-spark' },
  { step: 4, ad: t('Harflerini sıraya dizdim'), renk: 'bg-spark' },
  { step: 5, ad: t('Baştan kendim yazdım'), renk: 'bg-grow' },
  { step: 6, ad: t('Dinleyip yazdım'), renk: 'bg-grow' },
  { step: 7, ad: t('Cümlede doğru yere koydum'), renk: 'bg-grow' },
];

/**
 * ILERLEME — profil.
 *
 * Once burada 12 haftalik bir isi haritasi vardi. Kaldirildi:
 *   · Serinin zaten soyledigi seyi 84 kareyle tekrar ediyordu
 *   · "Seri: odul var, ceza yok" ilkesine aykiriydi — bos kareler bir
 *     kacirilan gunler defteriydi, yeni baslayan biri hiclik duvari goruyordu
 *   · Telefon genisligine sigmiyor, kenarlari kirpiliyordu
 *
 * 7 Ekim: ayni sayi uc kez yaziyordu ("%87", "30 alistirmanin 26'si",
 * "5 kelime · 30 cevap · 4 yanlis"), ilk gun "%20 kalicilik" gibi moral
 * bozan bir yuzde ve aciklama dipnotlari vardi. Artik ekran uc soruya
 * cevap veriyor: setin ne kadari bende, ne kadar dogru yapiyorum, neyi
 * yapabiliyorum.
 */
export function ProgressScreen({
  state,
  progress,
  onWords,
  onUniteAc,
}: {
  state: AppState;
  progress: ProgressRow[];
  onWords: () => void;
  /** LGS: unite haritasindan unite sayfasina */
  onUniteAc?: (no: number) => void;
}) {
  const [pencere, setPencere] = useState<Pencere>('hafta');

  /*
    Cevaplar burada okunuyor, App'te degil: gunluk buyuyen tek tablo bu ve
    ana ekranin her ciziminde bastan okunmasinin anlami yok.
  */
  const cevaplar = useLiveQuery(getAnswers, [], [] as Cevap[]);

  const ogrenilen = progress.filter((p) => p.introduced).length;

  const setPct = CARDS.length > 0 ? Math.round((ogrenilen / CARDS.length) * 100) : 0;

  const basari = successRate(cevaplar, pencere);
  const duzen = activeDays(state.days, pencere);
  const asama = asamaSayilari(progress, cevaplar);
  /*
    "Saglam" once merdiven konumuydu (step >= 5). Tekrar istege bagli
    olunca (14 Ara) merdiven nadiren oynuyor; yerine yaptigi olculuyor:
    en az bir kez bastan yazdigi kelime.
  */
  const yazabildigi = asama[5];
  /* Cumle asamasi yalnizca ornek cumlesi olan kelimede var */
  const cumleliToplam = progress.filter((p) => p.introduced && CARD_BY_ID.get(p.cardId)?.ornek).length;

  return (
    <Screen>
      <header className="flex items-center justify-between h-14 shrink-0">
        <span className="flex items-center gap-2">
          <span className="word text-lg font-bold">{t('İlerleme')}</span>
          <BolumRozeti />
        </span>
        {state.streakCount > 0 && <Streak count={state.streakCount} />}
      </header>

      <div className={`flex-1 flex flex-col gap-3 ${TAB_SPACE}`}>
        {/* --- Setin ne kadari: tek buyuk sayi --- */}
        <button
          onClick={onWords}
          className="rise rounded-card bg-gradient-to-br from-ink to-[#2c3d5c] p-5 text-left text-white shadow-[var(--shadow-lift)] transition-all active:scale-[0.98]"
        >
          <div className="flex items-center gap-4">
            <Ikon ad="kartlar" ters className="h-8 w-8 shrink-0" />
            <span className="min-w-0 flex-1">
              <span className="word block text-2xl font-extrabold tabular-nums">
                {t('{a} / {b} kelime', { a: ogrenilen, b: CARDS.length })}
              </span>
              <span className="block text-sm text-white/70 mt-0.5">
                {yazabildigi > 0
                  ? t('{n} kelimeyi baştan yazabildin', { n: yazabildigi })
                  : t('Öğrendiğin kelimeler ve çağrışımları')}
              </span>
            </span>
            <span className="text-xl text-white/60">›</span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-white/15 overflow-hidden mt-4">
            <div
              className="h-full rounded-full bg-spark transition-[width] duration-700"
              style={{ width: `${setPct}%` }}
            />
          </div>
        </button>

        <KelimeKitabim progress={progress} />

        {/* LGS: sinava kalan gun + unite haritasi (PLAN v3) */}
        {AKTIF_BOLUM === 'lgs' && onUniteAc && <LgsHarita state={state} progress={progress} onUniteAc={onUniteAc} />}

        {/* --- Dogruluk: donemsel, tek satir --- */}
        <Card className="rise delay-1">
          <h2 className="text-sm font-bold text-ink-soft mb-2.5">{t('Doğruluk')}</h2>
          {/* Dort pencere tek satira sigmiyordu; grid esit boler */}
          <div className="grid grid-cols-4 gap-1 rounded-full bg-sunken p-1 mb-4">
            {PENCERELER.map((p) => (
              <button
                key={p.id}
                onClick={() => setPencere(p.id)}
                className={`rounded-full py-1.5 text-xs font-bold transition-all ${
                  pencere === p.id ? 'bg-white text-ink shadow-[var(--shadow-soft)]' : 'text-ink-faint'
                }`}
              >
                {p.ad}
              </button>
            ))}
          </div>

          {basari ? (
            <>
              <p className="word text-center text-3xl font-extrabold tabular-nums leading-none">
                {t('{dogru} / {toplam} doğru', { dogru: basari.dogru, toplam: basari.toplam })}
              </p>
              <div className="h-2.5 w-full rounded-full bg-sunken overflow-hidden mt-4">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-brand to-[#7db2ff] transition-[width] duration-700"
                  style={{ width: `${basari.percent}%` }}
                />
              </div>
            </>
          ) : (
            <p className="text-center text-sm text-ink-faint py-4">{t('Bu dönemde henüz cevap yok.')}</p>
          )}

          <p className="text-center text-xs text-ink-faint mt-3">
            {pencere === 'gun'
              ? duzen.calisilan > 0
                ? t('Bugün çalıştın.')
                : t('Bugün henüz çalışmadın.')
              : duzen.toplam === null
                ? t('Toplam {calisilan} gün çalıştın.', { calisilan: duzen.calisilan })
                : t('Son {toplam} günde {calisilan} gün çalıştın.', { toplam: duzen.toplam, calisilan: duzen.calisilan })}
          </p>
        </Card>

        {/* --- Neler yapabiliyorsun: BIRIKIMLI --- */}
        {ogrenilen > 0 && (
          <Card className="rise delay-2">
            <h2 className="text-sm font-bold text-ink-soft mb-3">{t('Neler yapabildin')}</h2>
            {/*
              Once dersteki asamalar, sonra Egzersiz'dekiler. Sayi: o asamada en az
              bir kez yardimsiz dogru yapilan kelime (bkz. score.ts asamaSayilari).
            */}
            {[
              { baslik: t('Derste'), satirlar: ASAMALAR.filter((a) => DERS_ADIMLARI.includes(a.step)) },
              { baslik: t('Alıştırmalarda'), satirlar: ASAMALAR.filter((a) => !DERS_ADIMLARI.includes(a.step)) },
            ].map((g) => (
              <div key={g.baslik} className="mt-4 flex flex-col gap-3 first-of-type:mt-0">
                <p className="text-xs font-bold text-ink-faint">{g.baslik}</p>
                {g.satirlar.map((a) => (
                  <Yetenek
                    key={a.step}
                    ad={a.ad}
                    sayi={asama[a.step]}
                    toplam={a.step === 7 ? cumleliToplam : ogrenilen}
                    renk={a.renk}
                  />
                ))}
              </div>
            ))}
          </Card>
        )}

        <Card className="rise delay-2">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-bold">{t('Seri koruma')}</p>
              <p className="text-sm text-ink-soft mt-0.5">
                {t('Bir gün kaçırırsan seriyi korur. 7 günde bir kazanılır.')}
              </p>
            </div>
            <div className="flex gap-1 shrink-0 ml-3">
              {Array.from({ length: FREEZE_MAX }, (_, i) => (
                <Ikon
                  key={i}
                  ad="koruma"
                  className={`h-7 w-7 ${i < state.freezes ? '' : 'opacity-25 saturate-0'}`}
                />
              ))}
            </div>
          </div>
        </Card>
      </div>
    </Screen>
  );
}

/**
 * Birikimli beceri satiri. Ust basamaktaki kelime alttakileri de
 * yapabildigi icin cubuklar ic ice dolar — asagi indikce kisalir.
 */
function Yetenek({
  ad,
  sayi,
  toplam,
  renk,
}: {
  ad: string;
  sayi: number;
  toplam: number;
  renk: string;
}) {
  const pct = toplam > 0 ? Math.round((sayi / toplam) * 100) : 0;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 mb-1.5">
        <span className="text-sm font-bold">{ad}</span>
        <span className="text-sm tabular-nums shrink-0">
          <span className="font-extrabold">{sayi}</span>
          <span className="text-ink-faint"> / {toplam}</span>
        </span>
      </div>
      <div className="h-2.5 w-full rounded-full bg-sunken overflow-hidden">
        <div className={`h-full rounded-full ${renk} transition-[width] duration-500`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

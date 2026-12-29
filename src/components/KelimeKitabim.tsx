import { useMemo } from 'react';
import { Card } from './ui';
import { PdfDugmesi } from './PdfDugmesi';
import { CILT, PDF_ACIK, ciltler, ciltPdf, hepsiBitti, ogrenmeSirasi, tamamPdf } from '../kelimeKitabi';
import type { Progress } from '../types';
import { t } from '../dil';

const DUGME =
  'w-full rounded-2xl px-4 py-3 text-center text-sm font-bold transition active:scale-[0.98] disabled:opacity-70';

/**
 * KELIME KITABIM — Ilerleme'de, ogrenilen kelimelerin PDF'i.
 * 100 kelimede bir cilt; bolumun hepsini bitirene tek dosya da var.
 */
export function KelimeKitabim({ progress }: { progress: Progress[] }) {
  const kartlar = useMemo(() => ogrenmeSirasi(progress), [progress]);
  if (!PDF_ACIK || kartlar.length === 0) return null;
  const liste = ciltler(kartlar);

  return (
    <Card className="rise">
      <h2 className="text-sm font-bold text-ink-soft">{t('Kelime kitabım')}</h2>
      <p className="mt-1 mb-3 text-sm text-ink-soft">
        {t('Öğrendiğin {n} kelime, resimleri ve çağrışımlarıyla PDF olarak.', { n: kartlar.length })}
      </p>
      <div className="flex flex-col gap-2">
        {hepsiBitti(kartlar) && (
          <PdfDugmesi tur="tamam" uret={(i) => tamamPdf(kartlar, i)} className={`${DUGME} bg-spark text-ink`}>
            {t('🎉 Hepsini bitirdin: tamamını indir')}
          </PdfDugmesi>
        )}
        {liste.map((c, i) => (
          <PdfDugmesi
            key={i}
            tur="cilt"
            uret={(ilerleme) => ciltPdf(c, i + 1, ilerleme)}
            className={`${DUGME} bg-brand-soft text-brand-deep`}
          >
            {liste.length === 1
              ? t('PDF’i indir')
              : t('{no}. cilt · {a}–{b}. kelimeler', { no: i + 1, a: i * CILT + 1, b: i * CILT + c.length })}
          </PdfDugmesi>
        ))}
      </div>
    </Card>
  );
}

import { useState, type ReactNode } from 'react';
import { olay } from '../analitik';
import { gomuluTarayici } from '../dosya';
import { t } from '../dil';

/**
 * PDF indirme dugmesi: uretim telefonda oldugu icin yuzde gosterir.
 * Instagram/Facebook'un ic tarayicisi dosya indirmeye izin vermiyor;
 * orada sessizce hicbir sey yapmamak yerine nedenini soyler.
 */
export function PdfDugmesi({
  tur,
  uret,
  className,
  children,
}: {
  tur: 'ders' | 'cilt' | 'tamam';
  uret: (ilerleme: (oran: number) => void) => Promise<void>;
  className: string;
  children: ReactNode;
}) {
  const [oran, setOran] = useState<number | null>(null);
  const [not, setNot] = useState<string | null>(null);

  async function bas() {
    if (oran !== null) return;
    olay('pdf_indir', { tur, gomulu: gomuluTarayici() });
    if (gomuluTarayici()) {
      setNot(t('Instagram’ın içinde PDF inmiyor. Hesap aç, sonra hafizada.com’u Chrome ya da Safari’de aç: İlerleme sayfasındaki Kelime kitabım’dan indirebilirsin.'));
      return;
    }
    setNot(null);
    setOran(0);
    try {
      await uret(setOran);
      setNot(t('PDF hazır. İndirilenler klasörüne bak.'));
    } catch {
      setNot(t('PDF hazırlanamadı. İnternetini kontrol edip tekrar dene.'));
    } finally {
      setOran(null);
    }
  }

  return (
    <>
      <button type="button" onClick={() => void bas()} disabled={oran !== null} className={className}>
        {oran === null ? children : t('Hazırlanıyor… %{n}', { n: Math.round(oran * 100) })}
      </button>
      {not && <p role="status" className="text-center text-sm text-ink-soft">{not}</p>}
    </>
  );
}

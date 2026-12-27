/**
 * Kitap ekranlarinin ortak parcalari. Gorunum PDF'teki gibi (kitap.css).
 */
import { useMemo, useRef, useState, type ReactNode } from 'react';
import { Runner } from '../components/Runner';
import { logAnswer } from '../db';
import type { Gorev } from '../exercise';
import { seslendir } from '../speech';
import type { Card, Step } from '../types';
import isaretGorseli from '../assets/brand/isaret.webp';
import { isaretle } from './isaret';
import { okunus } from './okunus';

/** Kitap satis sayfasi (satis gunu Shopier baglantisi buradan degisir). */
export const KITAP_AL = 'https://hafizada.com/#satin-al';

export function SesIkon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 9v6h4l5 4.5v-15L8 9z" fill="currentColor" />
      <path
        d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function GeriIkon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M19 12H5" />
      <path d="M12 19l-7-7 7-7" />
    </svg>
  );
}

/** Ust serit: solda geri ya da marka, sagda hesap dugmesi. */
export function Ust({ onGeri, sag }: { onGeri?: () => void; sag?: ReactNode }) {
  return (
    <header className="k-ust">
      {onGeri ? (
        <button className="k-geri" onClick={onGeri} aria-label="Geri">
          <GeriIkon />
        </button>
      ) : (
        <div className="k-marka">
          <img src={isaretGorseli} alt="" />
          <span>Hafızada İngilizce</span>
        </div>
      )}
      {sag}
    </header>
  );
}

/** Kelime karti: PDF sayfasindaki gibi resim, kelime + okunus, sagda anlam, cagrisim cumlesi. */
export function KitapKart({ card, gizli = false }: { card: Card; gizli?: boolean }) {
  const ok = okunus(card.id);
  return (
    <article className="k-kart">
      <div className="k-resim">
        {card.image && <img src={card.image} alt="" loading="lazy" />}
        <button className="k-dinle" onClick={() => seslendir(card.en)}>
          <SesIkon />
          Dinle
        </button>
      </div>
      <div className="k-satir">
        <div>
          <div className="k-kelime">{card.en}</div>
          {ok && <div className="k-okunus">[{ok}]</div>}
        </div>
        {!gizli && (
          <div className="k-anlam">
            <span>Anlamı:</span>
            {card.tr}
          </div>
        )}
      </div>
      {!gizli && card.sentence && <Cumle card={card} />}
    </article>
  );
}

export function Cumle({ card }: { card: Card }) {
  return (
    <p className="k-cumle">
      {isaretle(card).map((p, i) =>
        p.tur === 'kanca' ? (
          <mark key={i}>{p.t}</mark>
        ) : p.tur === 'anlam' ? (
          <b key={i} className="anlam">
            {p.t}
          </b>
        ) : (
          <span key={i}>{p.t}</span>
        ),
      )}
    </p>
  );
}

/**
 * Alistirma: mevcut Runner (eski uygulamanin soru motoru), sabit adim, verilen
 * sirada. Sonuclar logAnswer ile kaydedilir; Bilemediklerim buradan beslenir.
 */
export function Alistirma({
  baslik,
  kartlar,
  step,
  sound,
  onBitti,
  onGeri,
  donusYazi,
}: {
  baslik: string;
  kartlar: Card[];
  step: Step;
  sound: boolean;
  onBitti?: () => void;
  onGeri: () => void;
  donusYazi: string;
}) {
  const gorevler = useMemo<Gorev[]>(() => kartlar.map((card) => ({ card, step })), [kartlar, step]);
  const sayac = useRef({ dogru: 0, toplam: 0, yanlis: new Set<string>() });
  const [sonuc, setSonuc] = useState<{ dogru: number; toplam: number; yanlis: Card[] } | null>(null);

  if (sonuc) {
    return (
      <div className="k-sayfa">
        <Ust onGeri={onGeri} />
        <p className="k-etiket">{baslik}</p>
        <h1 className="k-h1" style={{ marginTop: '0.4rem' }}>
          {sonuc.toplam} sorudan {sonuc.dogru} doğru
        </h1>
        {sonuc.yanlis.length > 0 ? (
          <>
            <p className="k-alt">Bilemediklerine bir daha bak:</p>
            <div className="k-kucukler">
              {sonuc.yanlis.map((c) => (
                <KucukKart key={c.id} card={c} />
              ))}
            </div>
          </>
        ) : (
          <p className="k-alt">Hepsini bildin.</p>
        )}
        <button className="k-dugme sari" style={{ marginTop: '1.5rem' }} onClick={onGeri}>
          {donusYazi}
        </button>
      </div>
    );
  }

  return (
    <div className="k-sayfa k-alistirma-sayfa">
      <Ust onGeri={onGeri} sag={<span className="k-etiket">{baslik}</span>} />
      <Runner
        sirali
        gorevler={gorevler}
        sound={sound}
        onResult={(id, ok, ipucu, s) => {
          sayac.current.toplam++;
          if (ok) sayac.current.dogru++;
          else sayac.current.yanlis.add(id);
          void logAnswer({ cardId: id, ok, step: s, ipucu, kaynak: 'egzersiz' });
        }}
        onDone={() => {
          const { dogru, toplam, yanlis } = sayac.current;
          onBitti?.();
          setSonuc({ dogru, toplam, yanlis: kartlar.filter((c) => yanlis.has(c.id)) });
        }}
      />
    </div>
  );
}

/** Liste icin kucuk kart: resim, kelime, anlam. */
export function KucukKart({ card }: { card: Card }) {
  return (
    <button className="k-kucuk" onClick={() => seslendir(card.en)}>
      {card.image ? <img src={card.image} alt="" loading="lazy" /> : <i />}
      <span>
        <b>{card.en}</b>
        <em>{card.tr}</em>
      </span>
      <SesIkon />
    </button>
  );
}

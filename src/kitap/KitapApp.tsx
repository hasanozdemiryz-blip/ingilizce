/**
 * KITAP MODU kabugu (21 Ara). main.tsx KITAP_MODU acikken App yerine bunu cizer.
 * Eski uygulamanin altyapisi (Dexie, uyelik, senkron, Runner) kullaniliyor;
 * gorunum PDF'teki gibi sade (kitap.css).
 */
import { useLiveQuery } from 'dexie-react-hooks';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Giris } from '../components/Giris';
import { getAnswers, getState } from '../db';
import { senkronla } from '../senkron';
import type { Card, Step } from '../types';
import {
  onayBekleyen,
  oturumVarGibi,
  sifirlamaDonusuMu,
  uyelikVarMi,
  uyeOku,
  useUyelik,
} from '../uyelik';
import { alistirmaYapildi, bilemediklerim } from './durum';
import { useErisim } from './erisim';
import { e } from './ek';
import { Ana, Bilemediklerim, Bolum, Hatirla, KodGir } from './Ekranlar';
import { Hesap } from './Hesap';
import { Alistirma } from './Parcalar';
import { ALISTIRMALAR, DENEME_BOLUMU, bolumKartlari } from './veri';
import { adres, cozumle, type Sayfa } from './yol';
import './kitap.css';

/** Hatirla / Bilemediklerim'den baslayan alistirma: URL'de degil, bellekte. */
type Ozel = { baslik: string; kartlar: Card[]; step: Step; don: Sayfa };

export default function KitapApp() {
  const [sayfa, setSayfa] = useState<Sayfa>(() => cozumle(location.search));
  const [ozel, setOzel] = useState<Ozel | null>(null);
  /*
    GIRIS PENCERESI acilista uc yoldan acilabilir (eski App.tsx ile ayni):
      sifre sifirlama e-postasindan donus -> yeni sifre (kapatilamaz)
      ?giris=1 (sitedeki "Giris yap")     -> giris; girmeden kapatan siteye doner
      yarim kalan kayit kodu              -> kod adimi
  */
  const disaridan = useRef(false);
  const [girisKip, setGirisKip] = useState<null | 'giris' | 'kod' | 'yeniSifre'>(() => {
    if (!uyelikVarMi()) return null;
    if (sifirlamaDonusuMu()) return 'yeniSifre';
    const url = new URL(location.href);
    if (url.searchParams.get('giris') !== '1') return onayBekleyen() && !oturumVarGibi() ? 'kod' : null;
    url.searchParams.delete('giris');
    history.replaceState(null, '', url.pathname + url.search + url.hash);
    if (oturumVarGibi()) return null;
    disaridan.current = true;
    return 'giris';
  });

  const state = useLiveQuery(getState);
  const cevaplar = useLiveQuery(getAnswers);
  const { uye } = useUyelik();
  const { erisim, yenile } = useErisim(uye);

  useEffect(() => {
    const f = () => {
      setOzel(null);
      setSayfa(cozumle(location.search));
    };
    addEventListener('popstate', f);
    return () => removeEventListener('popstate', f);
  }, []);

  useEffect(() => {
    document.body.style.background = '#fff';
    document.title = 'Hafızada İngilizce · Kitabım';
  }, []);

  // Uye girince ve her ekran degisiminde ilerleme sunucuyla esitlenir.
  const uyeId = uye?.id;
  useEffect(() => {
    if (uyeId) void senkronla();
  }, [uyeId, sayfa]);

  const git = useCallback((s: Sayfa) => {
    setOzel(null);
    history.pushState(null, '', adres(s));
    setSayfa(s);
    window.scrollTo(0, 0);
  }, []);

  const acik = (n: number) => n === DENEME_BOLUMU || erisim;
  const durum = state?.kitap;
  const yanlislar = cevaplar ? bilemediklerim(cevaplar) : [];
  const sound = state?.sound ?? true;

  const ustSag = uye ? (
    <button className="k-hesap" onClick={() => git({ t: 'hesap' })}>
      Hesabım
    </button>
  ) : (
    <button className="k-hesap" onClick={() => setGirisKip('giris')}>
      Giriş yap
    </button>
  );

  let ekran: React.ReactNode;
  if (!state) ekran = <div className="k-sayfa" />;
  else if (ozel) {
    ekran = (
      <Alistirma
        baslik={ozel.baslik}
        kartlar={ozel.kartlar}
        step={ozel.step}
        sound={sound}
        onGeri={() => git(ozel.don)}
        donusYazi="Geri dön"
      />
    );
  } else {
    const o = { durum, acik, git, ustSag };
    switch (sayfa.t) {
      case 'ana':
        ekran = <Ana {...o} erisim={erisim} yanlisSayisi={yanlislar.length} />;
        break;
      case 'bolum':
        ekran = <Bolum {...o} n={sayfa.n} />;
        break;
      case 'alistirma': {
        const { n, step } = sayfa;
        ekran = !acik(n) ? (
          <Bolum {...o} n={n} />
        ) : (
          <Alistirma
            key={`${n}-${step}`}
            baslik={`Bölüm ${n} · ${ALISTIRMALAR.find((a) => a.step === step)?.ad ?? ''}`}
            kartlar={bolumKartlari(n)}
            step={step}
            sound={sound}
            onBitti={() => void alistirmaYapildi(n, step)}
            onGeri={() => git({ t: 'bolum', n })}
            donusYazi={`Bölüm ${e(n)} dön`}
          />
        );
        break;
      }
      case 'hatirla':
        ekran = (
          <Hatirla
            {...o}
            n={sayfa.n}
            onCalis={(kartlar) =>
              setOzel({ baslik: 'Hatırla · Yazma', kartlar, step: 5, don: { t: 'hatirla', n: sayfa.n } })
            }
          />
        );
        break;
      case 'bilemediklerim':
        ekran = (
          <Bilemediklerim
            idler={yanlislar}
            git={git}
            ustSag={ustSag}
            onCalis={(kartlar) => setOzel({ baslik: 'Bilemediklerim · Yazma', kartlar, step: 5, don: { t: 'bilemediklerim' } })}
          />
        );
        break;
      case 'kod':
        ekran = <KodGir uye={uye} erisim={erisim} git={git} onAcildi={yenile} />;
        break;
      case 'hesap':
        ekran = (
          <Hesap
            key={uyeId ?? 'yok'}
            uye={uye}
            erisim={erisim}
            sound={sound}
            olcum={state.olcum !== false}
            profilId={state.profil?.id}
            git={git}
            onGiris={() => setGirisKip('giris')}
          />
        );
        break;
    }
  }

  return (
    <div className="kitap">
      {ekran}
      {girisKip && (
        <Giris
          baslangicKip={girisKip}
          zorunlu={girisKip === 'yeniSifre'}
          onKapat={(girdi) => {
            const siteden = disaridan.current;
            disaridan.current = false;
            if (siteden && !girdi && !uyeOku()) {
              location.replace('/');
              return;
            }
            setGirisKip(null);
          }}
        />
      )}
    </div>
  );
}

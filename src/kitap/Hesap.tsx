/**
 * HESABIM (27 Ara): kitap durumu, ad, sifre, ses, cikis, hesap silme.
 * Eski uygulamanin Ayarlar'indan kitapta anlami olanlar (gunluk hedef,
 * hatirlatma, seviye YOK). Islevler ortak: uyelik.ts, db.ts, Giris, Cikis.
 */
import { useState } from 'react';
import { olcumHazirla, olcumuKapat, olcumVarMi } from '../analitik';
import { CikisOnayi } from '../components/Cikis';
import { Giris } from '../components/Giris';
import { profilAdiniGuncelle, resetAll, tercihKaydet } from '../db';
import { karsilamaIzniniSil } from '../karsilama';
import { ayriliyorIsaretle } from '../senkron';
import { bilgiKaydet, hesabiSil, uyeAdi, type Uye } from '../uyelik';
import { KITAP_AL, Ust } from './Parcalar';
import type { Sayfa } from './yol';

const SIL_SOZ = 'SİL';
const YASAL = [
  ['https://hafizada.com/iletisim/', 'Bize yaz'],
  ['https://hafizada.com/gizlilik/', 'Gizlilik Politikası'],
  ['https://hafizada.com/kullanim-kosullari/', 'Kullanım Koşulları'],
  ['https://hafizada.com/kvkk/', 'KVKK Aydınlatma Metni'],
] as const;

export function Hesap({
  uye,
  erisim,
  sound,
  olcum,
  profilId,
  git,
  onGiris,
}: {
  uye: Uye | null;
  erisim: boolean;
  sound: boolean;
  olcum: boolean;
  profilId?: string;
  git: (s: Sayfa) => void;
  onGiris: () => void;
}) {
  const [pencere, setPencere] = useState<null | 'sifre' | 'cikis' | 'sil'>(null);
  const [ad, setAd] = useState(() => uye?.bilgi?.ad ?? '');
  const [adDurum, setAdDurum] = useState<'bos' | 'bekliyor' | 'tamam' | string>('bos');

  const adKaydet = async () => {
    const temiz = ad.trim();
    if (!uye || !temiz) return;
    setAdDurum('bekliyor');
    const s = await bilgiKaydet({ ...uye.bilgi, ad: temiz });
    if (s.oldu) await profilAdiniGuncelle(temiz);
    setAdDurum(s.oldu ? 'tamam' : (s.hata ?? 'Kaydedilemedi. Biraz sonra tekrar dene.'));
  };

  return (
    <div className="k-sayfa">
      <Ust onGeri={() => git({ t: 'ana' })} />
      <h1 className="k-h1">Hesabım</h1>

      <section className={`k-kutu ${erisim ? 'yesil' : 'sari'} k-ayar`}>
        <b className="k-kutu-baslik">{erisim ? 'Kitabın açık' : 'Kitap kodu girilmedi'}</b>
        <p className="k-kutu-metin">
          {erisim
            ? 'Bütün bölümler bu hesapta süresiz açık. Başka cihazda aynı hesapla girmen yeter.'
            : 'Şu an yalnız Bölüm 1 açık. Kitapla gelen kodu girince hepsi açılır.'}
        </p>
        {!erisim && (
          <>
            <button className="k-dugme koyu" onClick={() => git({ t: 'kod' })}>
              Kodum var
            </button>
            <a className="k-dugme cizgi" href={KITAP_AL}>
              Kitabı al
            </a>
          </>
        )}
      </section>

      {uye ? (
        <section className="k-ayar">
          <h2 className="k-h2">Bilgilerim</h2>
          <p className="k-alt k-eposta">{uye.eposta ?? uyeAdi(uye)}</p>
          <label className="k-alan">
            <span>Adın</span>
            <input
              className="k-girdi"
              value={ad}
              maxLength={40}
              autoComplete="name"
              onChange={(e) => {
                setAd(e.target.value);
                setAdDurum('bos');
              }}
            />
          </label>
          <button
            className="k-dugme koyu"
            disabled={adDurum === 'bekliyor' || !ad.trim() || ad.trim() === (uye.bilgi?.ad ?? '')}
            onClick={() => void adKaydet()}
          >
            {adDurum === 'bekliyor' ? 'Kaydediliyor…' : adDurum === 'tamam' ? 'Kaydedildi ✓' : 'Adımı kaydet'}
          </button>
          {!['bos', 'bekliyor', 'tamam'].includes(adDurum) && <p className="k-hata">{adDurum}</p>}
          <button className="k-dugme cizgi" onClick={() => setPencere('sifre')}>
            {uye.sifreVar ? 'Şifremi değiştir' : 'Şifre belirle'}
          </button>
        </section>
      ) : (
        <section className="k-ayar">
          <h2 className="k-h2">Giriş yapılmadı</h2>
          <p className="k-alt">Girersen ilerlemen hesabında saklanır, her cihazda aynı yerden devam edersin.</p>
          <button className="k-dugme koyu" onClick={onGiris}>
            Giriş yap / Hesap aç
          </button>
        </section>
      )}

      <section className="k-ayar">
        <h2 className="k-h2">Ses</h2>
        <button
          className="k-anahtar"
          role="switch"
          aria-checked={sound}
          onClick={() => void tercihKaydet({ sound: !sound })}
        >
          <span>
            <b>Alıştırmada kelimeyi oku</b>
            Kelimeler kendiliğinden seslendirilir.
          </span>
          <i />
        </button>
      </section>

      {olcumVarMi() && (
        <section className="k-ayar">
          <h2 className="k-h2">Gizlilik</h2>
          <button
            className="k-anahtar"
            role="switch"
            aria-checked={olcum}
            onClick={() => {
              void tercihKaydet({ olcum: !olcum });
              if (olcum) olcumuKapat();
              else olcumHazirla(true, profilId);
            }}
          >
            <span>
              <b>Kullanım istatistikleri</b>
              Anonim ölçüm. Adın ve cevapların gönderilmez.
            </span>
            <i />
          </button>
        </section>
      )}

      <section className="k-ayar">
        <h2 className="k-h2">Yardım</h2>
        <div className="k-baglar">
          {YASAL.map(([adres, yazi]) => (
            <a key={adres} href={adres}>
              {yazi}
              <em>›</em>
            </a>
          ))}
        </div>
      </section>

      {uye && (
        <section className="k-ayar">
          <button className="k-dugme cizgi" onClick={() => setPencere('cikis')}>
            Çıkış yap
          </button>
          <button className="k-sil" onClick={() => setPencere('sil')}>
            Hesabımı kalıcı olarak sil
          </button>
        </section>
      )}

      {pencere === 'cikis' && <CikisOnayi onKapat={() => setPencere(null)} />}
      {pencere === 'sifre' && uye && (
        <Giris
          baslangicKip="yeniSifre"
          onKapat={() => setPencere(null)}
          {...(uye.sifreVar
            ? {}
            : {
                baslik: 'Şifre belirle',
                aciklama: `Google’ın yanında ${uye.eposta ?? ''} adresin ve bu şifreyle de girebileceksin.`,
              })}
        />
      )}
      {pencere === 'sil' && <HesapSil erisim={erisim} onKapat={() => setPencere(null)} />}
    </div>
  );
}

/** Geri donusu yok: onay icin kelime yazdirilir (eski Ayarlar ile ayni kalip). */
function HesapSil({ erisim, onKapat }: { erisim: boolean; onKapat: () => void }) {
  const [soz, setSoz] = useState('');
  const [calisiyor, setCalisiyor] = useState(false);
  const [hata, setHata] = useState<string | null>(null);

  const sil = async () => {
    setCalisiyor(true);
    setHata(null);
    const s = await hesabiSil();
    if (!s.oldu) {
      setHata(s.hata ?? 'Hesap silinemedi.');
      setCalisiyor(false);
      return;
    }
    ayriliyorIsaretle();
    await resetAll();
    karsilamaIzniniSil();
    window.location.replace('/');
  };

  return (
    <div className="k-perde" role="dialog" aria-modal="true" aria-label="Hesabı sil">
      <div className="k-panel">
        <p className="k-panel-durum k-kirmizi">Hesabını kalıcı olarak sil</p>
        <p>Geri dönüşü yok. İlerlemen, bilgilerin ve e-posta adresin silinir.</p>
        {erisim && (
          <p>
<b>Kitap erişimin de kapanır.</b> Kodunu sakla: yeni hesap açarsan aynı kodla yeniden girersin.
          </p>
        )}
        <label className="k-alan">
          <span>Onaylamak için {SIL_SOZ} yaz</span>
          <input className="k-girdi" value={soz} autoComplete="off" onChange={(e) => setSoz(e.target.value)} placeholder={SIL_SOZ} />
        </label>
        {hata && <p className="k-hata">{hata}</p>}
        <button className="k-dugme sari" disabled={calisiyor} onClick={onKapat}>
          Vazgeç, hesabım kalsın
        </button>
        <button className="k-dugme cizgi" disabled={calisiyor || soz.trim() !== SIL_SOZ} onClick={() => void sil()}>
          {calisiyor ? 'Siliniyor…' : 'Hesabı kalıcı olarak sil'}
        </button>
      </div>
    </div>
  );
}

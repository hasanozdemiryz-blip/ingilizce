import { useEffect, useRef, useState } from 'react';
import { profilAdiniGuncelle } from '../db';
import { Button } from './ui';
import type { Hedef, Seviye, Sonuc } from '../uyelik';
import {
  HEDEFLER,
  SEVIYELER,
  SIFRE_EN_AZ,
  bilgiKaydet,
  googleAcikMi,
  googleIleGiris,
  kayitKoduDogrula,
  kayitKoduYolla,
  onayBekleyen,
  onayUnut,
  sifreBelirle,
  sifreSifirlamaGonder,
  sifreyleGiris,
  sifreyleKayit,
  uyeOku,
} from '../uyelik';
import { t } from '../dil';

/**
 * UYELIK — giris, kayit, sifre sifirlama.
 *
 * NEREDE CIKAR. Kapida DEGIL. Karsilama ve ilk ders uyeliksiz calisiyor; bu
 * sayfa ancak "haa" aninin ardindan aciliyor (bkz. SessionDone, Settings) ya
 * da tanitim sayfasindan `?giris=1` ile dogrudan cagriliyor. Tanimadigi bir
 * uygulamaya kimse hesap acmiyor.
 *
 * NEDEN HEPSI TEK BILESEN. Dort kip de ayni iki alani kullaniyor ve
 * aralarinda surekli gidip geliniyor ("sifren yok mu" → kayit → "zaten var"
 * → giris). Ayri bilesenlere bolununce metinler ve dogrulama kurallari
 * sessizce ayrisiyor.
 *
 * E-POSTA YALNIZCA DOGRULAMA ICIN. Bir sure "sifre yerine baglanti gonder"
 * secenegi de vardi; kaldirildi. Iki ayri giris yolu sunmak kullaniciya
 * hangisini kullandigini hatirlatmak zorunda birakiyor ve "gecen sefer
 * nasil girmistim" sorusunu uretiyor.
 *
 * Sihirli baglantiyla acilmis ESKI hesaplarin sifresi yok; onlar
 * "Sifremi unuttum" ile bir tane belirliyor. `uyelik.ts` icindeki hata
 * cevirisi onlari oraya yonlendiriyor.
 *
 * IKI BICIM. Telefonda alttan acilan sayfa (basparmak menzili), genis
 * ekranda ortada pencere.
 */
type Kip = 'giris' | 'kayit' | 'kod' | 'unuttum' | 'yeniSifre' | 'bilgi';

/** Supabase ayni adrese 60 saniyede bir posta yolluyor. */
const KOD_BEKLEME = 60;


/** Islem bitti ve kullanicinin yapacagi baska bir is var. */
type Bitis = { baslik: string; metin: string; ipucu?: string };

export function Giris({
  onKapat,
  baslangicKip = 'giris',
  zorunlu = false,
  baslik,
  aciklama,
}: {
  /**
   * Pencere kapandi. `girisYapildi` yalnizca OTURUM ACILDIYSA true.
   *
   * Cagiranin "girdi mi girmedi mi" sorusunu kendi `uye` degerinden
   * cevaplamasi hataliydi: basarili giristen sonra `onKapat` ayni tikta
   * cagriliyor ve o anki kapanis hala ESKI (null) uyeyi goruyor. Tanitim
   * sayfasindan gelen kullanici giris yaptigi halde ana sayfaya geri
   * atiliyordu. Sebep burada aciktan bildiriliyor.
   */
  onKapat: (girisYapildi?: boolean) => void;
  /** Sifre sifirlama donusunde 'yeniSifre' geliyor (bkz. App). */
  baslangicKip?: Kip;
  /**
   * Kapatilamaz. YALNIZCA sifirlama donusunde: kullanici yeni sifresini
   * belirlemeden cikarsa oturumu acik ama sifresiz kalir ve ne oldugunu
   * anlamaz. Ayarlar'dan acilan sifre degistirmede kapatilabilir olmali —
   * kipe bakip karar vermek ikisini birbirine karistiriyordu.
   */
  zorunlu?: boolean;
  baslik?: string;
  aciklama?: string;
}) {
  const [kip, setKip] = useState<Kip>(baslangicKip);
  // Kod adimina sayfa yenilenip donuldugunde adres cihazdan geliyor.
  const [eposta, setEposta] = useState(() => (baslangicKip === 'kod' ? (onayBekleyen() ?? '') : ''));
  const [kod, setKod] = useState('');
  const [kalan, setKalan] = useState(0);
  const [bilgiNotu, setBilgiNotu] = useState<string | null>(null);
  const [sifre, setSifre] = useState('');
  const [sifreAcik, setSifreAcik] = useState(false);
  /*
    Ayarlar'dan "bilgilerimi duzenle" ile gelindiginde alanlar MEVCUT
    degerlerle dolu gelmeli; bos form kullaniciya her seyi yeniden
    yazdirir ve bir alani bos birakirsa eskisini siler.
  */
  const [ad, setAd] = useState(() => uyeOku()?.bilgi?.ad ?? '');
  const [seviye, setSeviye] = useState<Seviye | null>(() => uyeOku()?.bilgi?.seviye ?? null);
  const [hedef, setHedef] = useState<Hedef | null>(() => uyeOku()?.bilgi?.hedef ?? null);
  const [gonderiliyor, setGonderiliyor] = useState(false);
  const [hata, setHata] = useState<string | null>(null);
  const [bitis, setBitis] = useState<Bitis | null>(null);
  const alan = useRef<HTMLInputElement>(null);

  /*
    Escape ile kapanma. Pencere acilinca odak ilk alana gidiyor:
    kullanicinin buraya gelme sebebi bir sey yazmak.
  */
  const kapatilabilir = !zorunlu;
  useEffect(() => {
    alan.current?.focus();
    if (!kapatilabilir) return;
    const tus = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onKapat();
    };
    window.addEventListener('keydown', tus);
    return () => window.removeEventListener('keydown', tus);
  }, [onKapat, kapatilabilir]);

  function kipDegistir(yeni: Kip) {
    setKip(yeni);
    setHata(null);
    setBilgiNotu(null);
    setSifre('');
  }

  /** Posta yollandi: ayni pencerede kod bekleniyor. Sifre BILEREK silinmiyor (bkz. asagisi). */
  function kodaGec() {
    setKip('kod');
    setKod('');
    setHata(null);
    setBilgiNotu(null);
    setKalan(KOD_BEKLEME);
  }

  const sayiyor = kalan > 0;
  useEffect(() => {
    if (!sayiyor) return;
    const z = setInterval(() => setKalan((n) => Math.max(0, n - 1)), 1000);
    return () => clearInterval(z);
  }, [sayiyor]);

  /*
    KODU YAZMAYIP BAGLANTIYA DOKUNAN kisi adresini baska bir tarayicida
    dogrulamis oluyor. Buraya donunce, sifre hala bu pencerenin
    belleginde ise, girisi onun yerine biz deniyoruz: ilerlemesi burada.
  */
  // Ref: giris olunca ust bilesen yeniden ciziliyor ve `onKapat` degisiyor; kapanis kaybolmasin.
  const kapatRef = useRef(onKapat);
  kapatRef.current = onKapat;
  useEffect(() => {
    if (kip !== 'kod' || !sifre) return;
    let suruyor = false;
    const dene = async () => {
      if (document.visibilityState !== 'visible' || suruyor) return;
      suruyor = true;
      const s = await sifreyleGiris(eposta, sifre);
      suruyor = false;
      if (s.oldu) kapatRef.current(true);
    };
    const gorunur = () => void dene();
    document.addEventListener('visibilitychange', gorunur);
    return () => document.removeEventListener('visibilitychange', gorunur);
  }, [kip, eposta, sifre]);

  async function yenidenYolla() {
    setHata(null);
    setBilgiNotu(null);
    setKalan(KOD_BEKLEME);
    const s = await kayitKoduYolla(eposta);
    if (s.oldu) {
      setKod('');
      setBilgiNotu(t('Yeni kod yolda. En son gelen e-postadaki kodu yaz.'));
    } else {
      setHata(s.hata ?? t('Bir şeyler ters gitti.'));
    }
  }

  /** "Simdi degil": sayfa yenilenince kod penceresi kendiliginden acilmasin. */
  function vazgec() {
    if (kip === 'kod') onayUnut();
    onKapat();
  }

  async function gonder(e: React.FormEvent) {
    e.preventDefault();
    if (gonderiliyor) return;
    setHata(null);
    setGonderiliyor(true);

    const sonuc: Sonuc =
      kip === 'giris'
        ? await sifreyleGiris(eposta, sifre)
        : kip === 'kod'
          ? await kayitKoduDogrula(eposta, kod)
        : kip === 'kayit'
          ? await sifreyleKayit(eposta, sifre)
          : kip === 'unuttum'
            ? await sifreSifirlamaGonder(eposta)
            : kip === 'bilgi'
              ? await bilgiKaydet({
                  ad,
                  ...(seviye ? { seviye } : {}),
                  ...(hedef ? { hedef } : {}),
                })
              : await sifreBelirle(sifre);

    setGonderiliyor(false);

    /*
      Kod tutmadi ama adres zaten dogrulanmis olabilir: baglantiya dokunulmus
      ya da posta programi baglantiyi tarayip kodu harcamis. Sifre elimizdeyse dene.
    */
    if (kip === 'kod' && !sonuc.oldu && sifre && (await sifreyleGiris(eposta, sifre)).oldu) {
      onKapat(true);
      return;
    }

    if (!sonuc.oldu) {
      // Kaydini yarim birakmis biri: yeni kod yolla, kod adimina gecir.
      if (kip === 'giris' && sonuc.onaysiz) {
        void kayitKoduYolla(eposta);
        kodaGec();
        return;
      }
      setHata(sonuc.hata ?? t('Bir şeyler ters gitti.'));
      return;
    }

    // Kayitta dogrulama bekleniyorsa oturum henuz ACILMADI — "girdin" deme.
    if (kip === 'kayit' && sonuc.dogrulamaBekliyor) {
      kodaGec();
      return;
    }
    /*
      Dogrulama KAPALIYSA kayit oturumu hemen aciyor. Bilgiler artik zorunlu
      degil: pencere kapaniyor ve "Giris yapildi" ekrani onlari istege bagli
      soruyor (bkz. GirisYapildi).
    */
    if (kip === 'kayit') {
      onKapat(true);
      return;
    }
    if (kip === 'bilgi') {
      await profilAdiniGuncelle(ad);
      onKapat(true);
      return;
    }
    if (kip === 'unuttum') {
      setBitis({
        baslik: t('Sıfırlama bağlantısı yolda'),
        metin: t('{eposta} adresine şifre belirleme bağlantısı gönderdik.', { eposta }),
        ipucu: t('Gelmediyse spam klasörüne bak.'),
      });
      return;
    }

    // Ayarlar'dan sifre belirlendi/degisti: sessizce kapanirsa "oldu mu?" sorusu kaliyor.
    if (kip === 'yeniSifre' && !zorunlu) {
      const e = uyeOku()?.eposta;
      setBitis({
        baslik: t('Şifren kaydedildi'),
        metin: e
          ? t('Artık {eposta} adresin ve bu şifreyle de giriş yapabilirsin.', { eposta: e })
          : t('Artık bu şifreyle de giriş yapabilirsin.'),
        ipucu: '',
      });
      return;
    }
    // Giris, Google ve yeni sifre: oturum acildi, yapacak bir sey kalmadi.
    onKapat(true);
  }

  async function google() {
    setHata(null);
    const sonuc = await googleIleGiris();
    // Basariliysa sayfa zaten Google'a gitti; buraya yalnizca hata doner.
    if (!sonuc.oldu) setHata(sonuc.hata ?? t('Google ile girilemedi.'));
  }

  const metinler: Record<Kip, { baslik: string; aciklama: string; dugme: string }> = {
    giris: {
      baslik: baslik ?? t('Tekrar hoş geldin'),
      aciklama: aciklama ?? t('İlerlemen hesabında duruyor; kaldığın yerden devam edersin.'),
      dugme: t('Giriş yap'),
    },
    kayit: {
      baslik: baslik ?? t('İlerlemeni kaydet'),
      aciklama:
        aciklama ??
        t('Telefonunu değiştirsen de, tarayıcını temizlesen de kaldığın yerden devam edersin.'),
      dugme: t('Hesap aç'),
    },
    kod: {
      baslik: t('E-postandaki kodu yaz'),
      aciklama: t('{eposta} adresine bir kod gönderdik. Kodu buraya yaz, ilerlemen hesabına kaydolsun.', { eposta }),
      dugme: t('Onayla'),
    },
    unuttum: {
      baslik: t('Şifreni mi unuttun?'),
      aciklama: t('Adresini yaz, yeni şifre belirleme bağlantısı gönderelim.'),
      dugme: t('Bağlantı gönder'),
    },
    yeniSifre: {
      baslik: baslik ?? t('Yeni şifreni belirle'),
      aciklama: aciklama ?? t('Bundan sonra bu şifreyle gireceksin.'),
      dugme: t('Şifreyi kaydet'),
    },
    bilgi: {
      baslik: t('Bilgilerin'),
      aciklama: t('Seviye ve hedef isteğe bağlı.'),
      dugme: t('Kaydet'),
    },
  };
  const m = metinler[kip];
  const sifreVar = kip === 'giris' || kip === 'kayit' || kip === 'yeniSifre';
  const epostaVar = kip === 'giris' || kip === 'kayit' || kip === 'unuttum';

  /*
    Telefonda pencere USTTE duruyor, altta degil. Alttayken klavye acilinca
    tarayici kutuyu gostermek icin sayfayi yukari kaydiriyordu; ustte kutular
    klavyenin zaten ustunde kaliyor, hicbir sey yer degistirmiyor.
  */
  return (
    <div
      className="fixed inset-0 z-30 flex items-start justify-center overflow-y-auto bg-ink/45 px-5 pt-[max(1.5rem,env(safe-area-inset-top))] pb-8 backdrop-blur-sm sm:items-center sm:pt-0 sm:pb-0"
      /*
        Disariya tiklayinca kapanir — ama YALNIZCA zemine. Kartin icinde
        baslayan bir secim hareketi disarida biterse pencere kapanmasin diye
        hedef kontrol ediliyor.
      */
      onMouseDown={(e) => {
        // Kod beklerken yanlis bir dokunus pencereyi kapatmasin.
        if (kapatilabilir && kip !== 'kod' && e.target === e.currentTarget) onKapat();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={m.baslik}
    >
      <div className="rise w-full max-w-md rounded-card bg-surface p-6 shadow-[var(--shadow-lift)]">
        {bitis ? (
          <>
            <p className="word text-xl font-extrabold">{bitis.baslik}</p>
            <p className="mt-2 text-sm text-ink-soft">{bitis.metin}</p>
            {bitis.ipucu && <p className="mt-3 text-xs text-ink-faint">{bitis.ipucu}</p>}
            <div className="mt-5">
              <Button variant="spark" onClick={onKapat}>
                {t('Tamam')}
              </Button>
            </div>
          </>
        ) : (
          <form onSubmit={gonder}>
            <p className="word text-xl font-extrabold">{m.baslik}</p>
            <p className="mt-2 text-sm text-ink-soft">{m.aciklama}</p>

            {googleAcikMi() && (kip === 'giris' || kip === 'kayit') && (
              <>
                <button
                  type="button"
                  onClick={google}
                  className="mt-4 flex w-full items-center justify-center gap-2.5 rounded-2xl border border-line bg-surface px-5 py-3.5 font-bold text-ink transition active:scale-[0.97]"
                >
                  <GoogleIsareti />
                  {t('Google ile devam et')}
                </button>
                <div className="my-4 flex items-center gap-3 text-xs font-bold text-ink-faint">
                  <span className="h-px flex-1 bg-line" />
                  {t('veya')}
                  <span className="h-px flex-1 bg-line" />
                </div>
              </>
            )}

            {kip === 'bilgi' && (
              <>
                <label className="mt-4 block">
                  <span className="text-xs font-bold uppercase tracking-wide text-ink-faint">
                    {t('Adın')}
                  </span>
                  <input
                    ref={alan}
                    type="text"
                    required
                    autoComplete="given-name"
                    value={ad}
                    onChange={(e) => setAd(e.target.value)}
                    placeholder={t('Adın')}
                    className="mt-1.5 w-full rounded-2xl border border-line bg-sunken px-4 py-3 text-base text-ink outline-none focus:border-ink/30 focus:ring-2 focus:ring-ink/15"
                  />
                </label>

                <Secenekler
                  baslik={t('İngilizcen ne durumda?')}
                  secenekler={SEVIYELER}
                  secili={seviye}
                  sec={setSeviye}
                />
                <Secenekler
                  baslik={t('Niçin öğreniyorsun?')}
                  secenekler={HEDEFLER}
                  secili={hedef}
                  sec={setHedef}
                />
              </>
            )}

            {kip === 'kod' && (
              <label className="mt-4 block">
                <span className="text-xs font-bold uppercase tracking-wide text-ink-faint">
                  {t('Kod')}
                </span>
                <input
                  ref={alan}
                  type="text"
                  required
                  autoFocus
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6,10}"
                  maxLength={10}
                  value={kod}
                  onChange={(e) => setKod(e.target.value.replace(/\D/g, ''))}
                  placeholder="123456"
                  className="mt-1.5 w-full rounded-2xl border border-line bg-sunken px-4 py-3 text-center text-2xl font-extrabold tracking-[0.3em] text-ink outline-none focus:border-ink/30 focus:ring-2 focus:ring-ink/15"
                />
                <span className="mt-2 block text-xs text-ink-faint">
                  {t('Gelmediyse spam klasörüne bak. Birkaç dakika sürebiliyor.')}
                </span>
              </label>
            )}

            {epostaVar && (
              <label className="mt-4 block first:mt-0">
                <span className="text-xs font-bold uppercase tracking-wide text-ink-faint">
                  {t('E-posta')}
                </span>
                <input
                  ref={epostaVar ? alan : undefined}
                  type="email"
                  required
                  autoComplete="email"
                  inputMode="email"
                  value={eposta}
                  onChange={(e) => setEposta(e.target.value)}
                  placeholder={t('ornek@eposta.com')}
                  className="mt-1.5 w-full rounded-2xl border border-line bg-sunken px-4 py-3 text-base text-ink outline-none focus:border-ink/30 focus:ring-2 focus:ring-ink/15"
                />
              </label>
            )}

            {sifreVar && (
              <label className="mt-3 block">
                <span className="text-xs font-bold uppercase tracking-wide text-ink-faint">
                  {t('Şifre')}
                </span>
                <span className="relative mt-1.5 block">
                  <input
                    ref={epostaVar ? undefined : alan}
                    type={sifreAcik ? 'text' : 'password'}
                    required
                    minLength={kip === 'giris' ? undefined : SIFRE_EN_AZ}
                    autoComplete={kip === 'giris' ? 'current-password' : 'new-password'}
                    value={sifre}
                    onChange={(e) => setSifre(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-2xl border border-line bg-sunken py-3 pl-4 pr-14 text-base text-ink outline-none focus:border-ink/30 focus:ring-2 focus:ring-ink/15"
                  />
                  <button
                    type="button"
                    onClick={() => setSifreAcik((v) => !v)}
                    className="absolute inset-y-0 right-0 px-4 text-xs font-bold text-ink-faint"
                    aria-label={sifreAcik ? t('Şifreyi gizle') : t('Şifreyi göster')}
                  >
                    {sifreAcik ? t('Gizle') : t('Göster')}
                  </button>
                </span>
              </label>
            )}

            {(kip === 'kayit' || kip === 'yeniSifre') && (
              <p className="mt-2 text-xs text-ink-faint">En az {SIFRE_EN_AZ} karakter.</p>
            )}

            {hata && <p className="mt-3 text-sm text-[#c2417f]">{hata}</p>}
            {bilgiNotu && <p className="mt-3 text-sm text-ink-soft">{bilgiNotu}</p>}

            <div className="mt-5 flex flex-col gap-2.5">
              <Button variant="spark" type="submit" disabled={gonderiliyor}>
                {gonderiliyor ? t('Gönderiliyor…') : m.dugme}
              </Button>
              {kapatilabilir && (
                <Button variant="ghost" onClick={vazgec}>
                  {kip === 'bilgi' ? t('Sonra doldururum') : t('Şimdi değil')}
                </Button>
              )}
            </div>

            {/* --- Kipler arasi gecisler --- */}
            {kip === 'giris' && (
              <div className="mt-4 flex flex-col items-center gap-1.5 text-sm">
                <span>
                  <Baglanti onClick={() => kipDegistir('unuttum')}>{t('Şifremi unuttum')}</Baglanti>
                </span>
                <span className="text-ink-faint">
                  {t('Hesabın yok mu?')}{' '}
                  <Baglanti onClick={() => kipDegistir('kayit')}>{t('Hesap aç')}</Baglanti>
                </span>
              </div>
            )}
            {kip === 'kayit' && (
              <p className="mt-4 text-center text-sm text-ink-faint">
                {t('Hesabın var mı?')}{' '}<Baglanti onClick={() => kipDegistir('giris')}>{t('Giriş yap')}</Baglanti>
              </p>
            )}
            {kip === 'kod' && (
              <div className="mt-4 flex flex-col items-center gap-1.5 text-sm text-ink-faint">
                {kalan > 0 ? (
                  <span>{t('Yeni kod {n} saniye sonra istenebilir', { n: kalan })}</span>
                ) : (
                  <Baglanti onClick={() => void yenidenYolla()}>{t('Yeni kod gönder')}</Baglanti>
                )}
                <span>
                  {t('Bağlantıya mı dokundun?')}{' '}
                  <Baglanti onClick={() => kipDegistir('giris')}>{t('Giriş yap')}</Baglanti>
                </span>
              </div>
            )}
            {kip === 'unuttum' && (
              <p className="mt-4 text-center text-sm">
                <Baglanti onClick={() => kipDegistir('giris')}>{t('Girişe dön')}</Baglanti>
              </p>
            )}
            {kip === 'bilgi' && (
              <p className="mt-4 text-center text-xs text-ink-faint">
                {t("Seviye ve hedefi sonra Ayarlar'dan da değiştirebilirsin.")}
              </p>
            )}
          </form>
        )}
      </div>
    </div>
  );
}

/**
 * Tek secimli secenek grubu. Radyo dugmesi degil dokunulabilir hap:
 * telefonda 16 piksellik bir daireyi isaretlemek zor, hapin tamami hedef.
 */
export function Secenekler<T extends string>({
  baslik,
  secenekler,
  secili,
  sec,
}: {
  baslik: string;
  secenekler: { deger: T; yazi: string }[];
  secili: T | null;
  sec: (d: T) => void;
}) {
  return (
    <div className="mt-4">
      <span className="text-xs font-bold uppercase tracking-wide text-ink-faint">{baslik}</span>
      <div className="mt-1.5 flex flex-wrap gap-2">
        {secenekler.map((o) => {
          const acik = secili === o.deger;
          return (
            <button
              key={o.deger}
              type="button"
              aria-pressed={acik}
              onClick={() => sec(o.deger)}
              className={`rounded-2xl border px-3.5 py-2 text-sm font-bold transition active:scale-[0.97] ${
                acik
                  ? 'border-spark bg-spark text-ink'
                  : 'border-line bg-sunken text-ink-soft'
              }`}
            >
              {o.yazi}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Baglanti({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="font-bold text-ink underline decoration-ink/25 underline-offset-4 transition active:opacity-60"
    >
      {children}
    </button>
  );
}

/** Google'in resmi renkli "G" isareti — marka kurallari baska bicime izin vermiyor. */
export function GoogleIsareti() {
  return (
    <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden>
      <path
        fill="#4285F4"
        d="M45.12 24.5c0-1.56-.14-3.06-.4-4.5H24v8.51h11.84c-.51 2.75-2.06 5.08-4.39 6.64v5.52h7.11c4.16-3.83 6.56-9.47 6.56-16.17z"
      />
      <path
        fill="#34A853"
        d="M24 46c5.94 0 10.92-1.97 14.56-5.33l-7.11-5.52c-1.97 1.32-4.49 2.1-7.45 2.1-5.73 0-10.58-3.87-12.31-9.07H4.34v5.7C7.96 41.07 15.4 46 24 46z"
      />
      <path
        fill="#FBBC05"
        d="M11.69 28.18A13.2 13.2 0 0 1 11 24c0-1.45.25-2.86.69-4.18v-5.7H4.34A21.99 21.99 0 0 0 2 24c0 3.55.85 6.91 2.34 9.88l7.35-5.7z"
      />
      <path
        fill="#EA4335"
        d="M24 10.75c3.23 0 6.13 1.11 8.41 3.29l6.31-6.31C34.91 4.18 29.93 2 24 2 15.4 2 7.96 6.93 4.34 14.12l7.35 5.7c1.73-5.2 6.58-9.07 12.31-9.07z"
      />
    </svg>
  );
}

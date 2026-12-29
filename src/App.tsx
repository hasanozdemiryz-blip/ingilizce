import { useEffect, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { olay } from './analitik';
import { TabBar, type Tab } from './components/TabBar';
import {
  BATCH,
  genelDestesi,
  lgsDestesi,
  ogrenilenKancalar,
  setBittiMi,
  setteOlanlar,
  uniteKartlari,
  CARD_BY_ID,
  LIMIT_DEFAULT,
} from './content';
import { AKTIF_BOLUM, ISTENEN_UNITE } from './bolum';
import { LgsPanel } from './components/LgsPanel';
import { Unite } from './screens/Unite';
import { Pekistir } from './screens/Pekistir';
import { Tarama } from './screens/Tarama';
import { TaramaDaveti } from './components/TaramaDaveti';
import { db, getState, setState, tercihKaydet } from './db';
import {
  introducedToday,
  nextBatch,
  spareCards,
  remainingToday,
} from './scheduler';
import { Home } from './screens/Home';
import { Lesson } from './screens/Lesson';
import { Practice } from './screens/Practice';
import { ProgressScreen } from './screens/Progress';
import { SessionDone } from './screens/SessionDone';
import { Settings } from './screens/Settings';
import { ProfilDuzenle } from './screens/ProfilDuzenle';
import { Giris } from './components/Giris';
import { GirisYapildi } from './components/GirisYapildi';
import { HesapMenusu } from './components/HesapMenusu';
import { kayitBaglantisindanMi, onayBekleyen,
  oturumVarGibi,
  sifirlamaDonusuMu,
  useUyelik,
  uyeOku,
  uyelikVarMi,
  yeniGirisGoruldu,
} from './uyelik';
import { ayriliyorMu, senkronla } from './senkron';
import { karsilamaIzniniSil, karsilamaIzniOku, tanitimaYolla } from './karsilama';
import { gecerliCerceve, type Kazanim } from './cerceveler';
import { uygulamadanCik, useGeri } from './geri';
// `Card` adi types.ts'teki KART tipiyle cakisiyor; arayuz bileseni takma adla.
import { Button, Card as Kutu, SadeZemin } from './components/ui';
import { profilDuzelt } from './profil';
import { Splash } from './screens/Splash';
import { useToday } from './today';
import { WordList } from './screens/WordList';
import type { Card, Progress } from './types';
import { t } from './dil';

/** Sekmeli ekranlarin disindaki akis — alt menu burada gizli. */
type Flow =
  | {
      name: 'ders';
      yeni: Card[];
      /** "Biliyorum" denince yerine kayacak kartlar */
      yedek: Card[];
      tekrar: Progress[];
      eslestirmesiz?: boolean;
      tekrarOnce?: boolean;
    }
  | {
      name: 'done';
      count: number;
      streak: number;
      dogru: number;
      toplam: number;
      ilerleyen: number;
      yeni: number;
      /** Bu derste tanisilan kelimeler — bitis ekrani bunlari kancalariyla gosteriyor */
      yeniIdler: string[];
    }
  /**
   * LGS ders sonu eki (PLAN v3): kaliplar + diyalog, sonra bitis ekrani.
   * Ders ozeti tasiniyor ki bitis ekrani ayni sayilari gostersin.
   */
  | { name: 'pekistir'; ozet: Omit<Extract<Flow, { name: 'done' }>, 'name'> }
  | { name: 'kelimeler' }
  | { name: 'profil' }
  /** LGS unite sayfasi: kelimeler, kaliplar, diyaloglar, test */
  | { name: 'unite'; no: number }
  /** Genel: "biliyorum / bilmiyorum" taramasi (bkz. Tarama) */
  | { name: 'tarama' }
  | null;

export default function App() {
  const [tab, setTab] = useState<Tab>('ogren');
  const [flow, setFlow] = useState<Flow>(null);
  const [egzersizde, setEgzersizde] = useState(false);
  const [cikisSoruluyor, setCikisSoruluyor] = useState(false);
  const [hesapMenusu, setHesapMenusu] = useState(false);

  /*
    Uyelik sayfasi iki yoldan ACILISTA acilabiliyor:

      ?giris=1   — tanitim sayfasindaki "Giris yap" buraya getiriyor.
                   Once hem o baglanti hem "Hemen basla" ayni adrese
                   gidiyordu; giris yapmak isteyen kendini derste buluyordu.

      type=recovery — sifre sifirlama baglantisindan donus. Yakalanmazsa
                   kullanici oturumu acilmis ama ne yapacagini bilmez halde
                   ana ekrana duser; oysa yapmasi gereken yeni sifre
                   belirlemek. `uyelik.ts` bunu SDK adresi temizlemeden ONCE
                   okuyor.

    Baslangic degeri bir kez hesaplaniyor ve `?giris=1` adresten siliniyor:
    kalirsa kullanici sayfayi her yenilediginde giris sayfasi yeniden acilir.
  */
  /*
    Giris penceresi TANITIM SAYFASINDAN mi acildi.

    Acildiysa kapatmak uygulamaya birakmamali: kullanici "Giris yap"a
    basti, giris yapmadi — iceride isi yok, geldigi yere donmeli. Icerideki
    bir dugmeyle acilan ayni pencere ise kapaninca yerinde kalmali.

    Kurulum fonksiyonunun icinde isaretleniyor; o yalnizca bir kez
    calisiyor ve karar oracikta veriliyor.
  */
  const disaridanGiris = useRef(false);
  const [girisKip, setGirisKip] = useState<'giris' | 'kod' | 'yeniSifre' | 'bilgi' | null>(() => {
    if (!uyelikVarMi()) return null;
    if (sifirlamaDonusuMu()) return 'yeniSifre';
    const adres = new URL(window.location.href);
    // Kod beklerken sayfa yenilendi: pencere kaldigi yerden (bkz. uyelik.ts).
    if (adres.searchParams.get('giris') !== '1') return onayBekleyen() && !oturumVarGibi() ? 'kod' : null;
    adres.searchParams.delete('giris');
    history.replaceState(null, '', adres.pathname + adres.search + adres.hash);
    /*
      Zaten girisliyse giris formu gostermek anlamsiz: tanitim
      sayfasindaki "Giris yap" o kisiyi dogruca uygulamaya birakmali.
      Depoya bakiliyor cunku SDK bu noktada henuz inmemis olabilir.
    */
    if (oturumVarGibi()) return null;
    disaridanGiris.current = true;
    return 'giris';
  });

  /*
    Bilgi adimi artik ZORUNLU degil ve kendiliginden acilmiyor: giristen
    sonra "Giris yapildi" ekrani cikiyor ve bilgiler orada istege bagli
    (bkz. GirisYapildi). Zorunlu adim kullaniciyi her giriste bir forma
    dusuruyordu.
  */
  const { uye, hazir: uyelikHazir, yeniGiris } = useUyelik();

  /* Snake karsilamasi yalnizca "Hemen basla" ile gelene (bkz. karsilama.ts) */
  const [karsilamaIzni] = useState(karsilamaIzniOku);
  /*
    "Hemen basla"dan gelen yeni kullanici dogrudan ilk derse girer (10 Kasim
    2026, kullanici karari): karsilama ekranlari ve gunluk hedef sorusu yok.
    LGS'de once tek soru — "Okulda hangi unitedesin?" — sonra ders. Bu bayrak
    "ilk ders henuz acilmadi" demek; ders acilinca iner.
  */
  const [ilkDersBekliyor, setIlkDersBekliyor] = useState(false);

  /*
    ILERLEME SENKRONU. Oturum hazir olur olmaz bir kez: sunucudaki paket
    cekiliyor, cihazdakiyle birlestiriliyor, sonuc iki tarafa da yaziliyor
    (bkz. senkron.ts).

    Burada olmasi onemli — giristen hemen SONRA degil. Kullanici zaten
    oturumu acik halde baska bir cihazdan gelmis olabilir; her acilista
    cekmezsek o cihazdaki ilerleme hic inmez.

    Bekleyen yok: senkron bir kolaylik, ag yoksa uygulama cihazdaki
    veriyle calismaya devam ediyor.
  */
  const senkronKimlik = useRef<string | null>(null);
  /*
    Ilk senkron bitti mi — karsilama karari buna bagli. Hesabi olan biri
    yeni bir cihazdan girdiginde "karsilama goruldu" bilgisi sunucudan
    geliyor; senkron bitmeden karar verilirse bir an deneme dersi
    gorunuyordu.
  */
  const [ilkSenkron, setIlkSenkron] = useState<string | null>(null);
  useEffect(() => {
    if (!uyelikHazir || !uye || senkronKimlik.current === uye.id) return;
    senkronKimlik.current = uye.id;
    const kimlik = uye.id;
    void senkronla().finally(() => setIlkSenkron(kimlik));
  }, [uyelikHazir, uye]);

  /*
    Gunun degistigini fark eden yer BURASI (bkz. today.ts). Onceden
    `new Date()` yalnizca render aninda okunuyordu ve render de ancak
    veritabani degisince oluyordu: uygulama acik dururken gece yarisi
    gecilince ekran dunun durumunda donuyordu. Anahtar sorgunun bagimliligi
    oldugu icin gun donunce kuyruklar da bastan hesaplanir.
  */
  const bugun = useToday();

  /**
   * DONANIM GERI TUSU — en dis katman (oncelik 0).
   *
   * Ic ekranlar (ders, egzersiz) kendi isleyicilerini daha yuksek oncelikle
   * kaydediyor ve once onlar soruluyor; buraya ancak onlar "ele almadim"
   * dediginde dusuluyor.
   *
   * Sira: acik bir akis varsa kapat -> sekme ana sekme degilse oraya don ->
   * ana ekranda cikis onayi. Yani geri tusu tek tek geriye yuruyor,
   * uygulamayi bir anda kapatmiyor.
   *
   * Kanca KOSULSUZ cagrilmali; asagidaki `if (!data)` erken donusunden
   * once duruyor.
   */
  useGeri(() => {
    if (hesapMenusu) {
      setHesapMenusu(false);
      return true;
    }
    if (cikisSoruluyor) {
      setCikisSoruluyor(false);
      return true;
    }
    if (flow) {
      setFlow(null);
      return true;
    }
    if (tab !== 'ogren') {
      setTab('ogren');
      return true;
    }
    // Ana ekranda: yanlislikla basip disari dusmek en sik sikayet.
    setCikisSoruluyor(true);
    return true;
  }, 0);

  const data = useLiveQuery(async () => {
    const [hepsi, state] = await Promise.all([db.progress.toArray(), getState()]);
    // Setten cikmis kartlarin kaydi burada elenir; tek kapi (bkz. content.ts)
    return { progress: setteOlanlar(hepsi), state };
  }, [bugun]);

  /*
    TERCIH DEGISINCE SENKRON. Senkron yalnizca acilista ve ders sonunda
    calisiyordu; avatar ya da gunluk hedef degistiren kullanicinin
    degisikligi bir sonraki derse kadar cihazda bekliyordu. Kisa bir
    bekleme var: Ayarlar'da art arda dokunulan uc secenek tek gonderim olsun.
    Ilk deger atlaniyor — o acilistaki durum, degisiklik degil.
  */
  const tercihDamgasi = data?.state.tercihDegisti;
  const veriVar = data !== undefined;
  const ilkDamga = useRef<number | undefined | null>(null);
  useEffect(() => {
    if (!veriVar) return;
    if (ilkDamga.current === null) {
      ilkDamga.current = tercihDamgasi;
      return;
    }
    if (tercihDamgasi === ilkDamga.current) return;
    ilkDamga.current = tercihDamgasi;
    const zamanlayici = setTimeout(() => void senkronla(), 1500);
    return () => clearTimeout(zamanlayici);
  }, [veriVar, tercihDamgasi]);

  /*
    LGS gorselleri on-bellekte DEGIL (bkz. vite.config `globIgnores`):
    calisilan unitenin gorselleri arka planda bir kez cekiliyor ki ders
    internetsiz de acilsin. Servis calisani onlari `lgs-gorseller`
    onbellegine aliyor.
  */
  /* Siteden "bu üniteyi çalış" ile gelen: üniteyi bir kez o yap */
  const veriHazir = data !== undefined;
  const uniteIstegiIslendi = useRef(false);
  useEffect(() => {
    if (!veriHazir || uniteIstegiIslendi.current || !ISTENEN_UNITE) return;
    uniteIstegiIslendi.current = true;
    if (data?.state.lgsUnite !== ISTENEN_UNITE) void tercihKaydet({ lgsUnite: ISTENEN_UNITE });
  }, [veriHazir, data?.state.lgsUnite]);

  const lgsUniteDurum = data?.state.lgsUnite;
  useEffect(() => {
    if (AKTIF_BOLUM !== 'lgs' || !lgsUniteDurum) return;
    const zamanlayici = setTimeout(() => {
      for (const c of uniteKartlari(lgsUniteDurum)) if (c.image) void fetch(c.image).catch(() => {});
    }, 3000);
    return () => clearTimeout(zamanlayici);
  }, [lgsUniteDurum]);

  if (!data) return <Splash />;

  const { progress, state: kayitliState } = data;
  const kapat = () => {
    setFlow(null);
    // Ders bitti: kazanilan ilerleme bu cihazda kalmasin.
    void senkronla();
  };

  /**
   * Cerceve kilitlerini acan uc sayi (bkz. cerceveler.ts).
   * Ilerleme sekmesindeki sayilarla AYNI kaynaktan okunuyor.
   */
  const kazanim: Kazanim = {
    ogrenilen: progress.filter((p) => p.introduced).length,
    // Kirilan seri kazanilmis cerceveyi geri almasin (bkz. types.ts)
    seri: kayitliState.bestStreak ?? kayitliState.streakCount,
    setBitti: setBittiMi(progress),
  };

  /**
   * Hak edilmemis cerceve OKURKEN duzeltilir.
   *
   * Yedek baska bir cihazdan geri yuklenebilir ya da ilerleme sifirlanmis
   * olabilir; o zaman profilde hala "Kraliyet" yazar ama kosul saglanmaz.
   * Kayda dokunulmuyor — kosul yeniden saglanirsa cerceve geri gelsin.
   */
  const state = kayitliState.profil
    ? {
        ...kayitliState,
        profil: {
          ...profilDuzelt(kayitliState.profil),
          cerceve: gecerliCerceve(kayitliState.profil, kazanim),
        },
      }
    : kayitliState;

  // Sifirlama sonrasi da buraya dusulur — kullaniciyi kaldigi sekmede
  // degil, basa dondurmek gerek.
  /*
    Giris penceresi HEM karsilama ekraninda hem ana akista gorunmeli.
    Karsilama erken donuyor; pencere yalnizca sondaki donuse konsaydi
    hesabi olup bu cihaza ilk kez gelen kullanici "Giris yap"a bastiginda
    giris yerine tanitim akisini gorurdu — oysa o baglantinin hedef kitlesi
    tam olarak bu kisi.
  */
  const girisPenceresi = girisKip ? (
    <Giris
      baslangicKip={girisKip}
      zorunlu={girisKip === 'yeniSifre'}
      onKapat={(girisYapildi) => {
        /*
          Tanitim sayfasindan gelip GIRMEDIYSE geldigi yere donuyor;
          girdiyse uygulamada kaliyor — zaten gelmek istedigi yer burasi.

          `uye` yerine `uyeOku()`: bu kapanis, giris aninda olusan eski
          render'in kapanisi olabiliyor ve oradaki `uye` hala null.
        */
        const disaridan = disaridanGiris.current;
        // Tek kullanimlik: sonra Ayarlar'dan acilan ayni pencere
        // kapaninca kullaniciyi uygulamadan atmasin.
        disaridanGiris.current = false;
        if (disaridan && !girisYapildi && !uyeOku()) {
          window.location.replace('/');
          return;
        }
        setGirisKip(null);
      }}
    />
  ) : null;

  /* Giristen hemen sonra, bir kez. Sifre belirlenirken araya girmesin. */
  const girisYapildiPenceresi =
    yeniGiris && uye && !girisKip ? (
      <GirisYapildi
        uye={uye}
        profil={state.profil}
        baskaPencere={kayitBaglantisindanMi() && progress.length === 0}
        onKapat={yeniGirisGoruldu}
      />
    ) : null;

  // Cikis / hesap silme: temizlik ile sayfa degisimi arasi (bkz. senkron.ts)
  if (ayriliyorMu()) return <SadeZemin />;

  if (!state.onboarded) {
    /*
      GIRIS YAPMIS KULLANICI DENEMEYI GORMUYOR. Yontemi taniyor, hesabini
      acmis; "kendin dene" ona geri gitmek. Once sunucudan "karsilama
      goruldu" bilgisi gelsin diye ilk senkron bekleniyor — gelirse bu
      ekran hic gorunmez. Gelmezse (yeni hesap) yalnizca gunluk hedef
      soruluyor.

      Oturum depoda var ama SDK henuz inmediyse de bekleniyor: yoksa
      girisli kullaniciya yarim saniye deneme dersi gorunuyordu.
    */
    const oturumBekleniyor = !uyelikHazir && oturumVarGibi();
    const senkronBekleniyor = Boolean(uye) && ilkSenkron !== uye?.id;
    if (oturumBekleniyor || senkronBekleniyor) return <Splash />;
    /*
      SNAKE KARSILAMASI YALNIZCA "HEMEN BASLA" ILE GELENE. Giris penceresi
      aciksa (tanitim sayfasindaki "Giris yap") arkasi sade zemin: once
      karsilama orada duruyordu ve giris yapmak isteyen snake'i goruyordu.
    */
    if (girisKip && !uye) {
      return (
        <>
          <SadeZemin />
          {girisPenceresi}
        </>
      );
    }
    /*
      Baslamamis, girissiz ve "Hemen basla"dan gelmemis: geri tusuyla ya da
      cikistan sonra buraya dusen biri. Karsilama yerine tanitim sayfasi;
      `replace` — yoksa oradaki geri tusu yine buraya getirir.
    */
    if (!uye && !karsilamaIzni && tanitimaYolla()) return <SadeZemin />;
    return (
      <>
        <HizliBaslangic
          onHazir={() => {
            karsilamaIzniniSil();
            setTab('ogren');
            setIlkDersBekliyor(true);
          }}
        />
        {girisPenceresi}
        {girisYapildiPenceresi}
      </>
    );
  }

  if (flow?.name === 'ders') {
    return (
      <Lesson
        yeniKartlar={flow.yeni}
        yedekKartlar={flow.yedek}
        tekrarKuyrugu={flow.tekrar}
        sound={state.sound}
        eslestirmesiz={flow.eslestirmesiz}
        tekrarOnce={flow.tekrarOnce}
        onExit={kapat}
        onFinish={(ozet) => {
          setFlow(AKTIF_BOLUM === 'lgs' ? { name: 'pekistir', ozet } : { name: 'done', ...ozet });
          // Bitis ekranindan (PDF) dogrudan ayrilan olur; ilerleme hemen gitsin.
          void senkronla();
        }}
      />
    );
  }
  if (flow?.name === 'pekistir') {
    const unite = state.lgsUnite ?? 1;
    const uk = uniteKartlari(unite);
    const ogrenilen = new Set(progress.filter((p) => p.introduced || p.bilinen).map((p) => p.cardId));
    const oran = uk.length ? uk.filter((c) => ogrenilen.has(c.id)).length / uk.length : 0;
    const ozet = flow.ozet;
    return (
      <Pekistir
        unite={unite}
        bugunKelimeler={ozet.yeniIdler.map((id) => CARD_BY_ID.get(id)?.en).filter((x): x is string => Boolean(x))}
        oran={oran}
        // Deneme dersi (KARARLAR 18): LGS'de bugune kadar ogrenilenlerin hepsi bu dersten.
        ilkDers={!state.lgsKalip && progress.filter((p) => p.introduced).length <= ozet.yeniIdler.length}
        lgsKalip={state.lgsKalip}
        lgsDiyalog={state.lgsDiyalog}
        onKaydet={(patch) => {
          olay('pekistir', { unite, kalip: Boolean(patch.lgsKalip), diyalog: Boolean(patch.lgsDiyalog) });
          void setState(patch);
        }}
        onBitti={() => setFlow({ name: 'done', ...ozet })}
      />
    );
  }
  if (flow?.name === 'unite') {
    return (
      <Unite
        no={flow.no}
        progress={progress}
        enIyiTest={state.lgsTest?.[String(flow.no)]}
        lgsKalip={state.lgsKalip}
        lgsDiyalog={state.lgsDiyalog}
        onTestSonucu={(no, dogru) => {
          olay('unite_testi', { unite: no, dogru });
          const onceki = state.lgsTest?.[String(no)] ?? -1;
          if (dogru > onceki) void setState({ lgsTest: { ...state.lgsTest, [String(no)]: dogru } });
        }}
        onCalis={(no) => {
          void tercihKaydet({ lgsUnite: no });
          setFlow(null);
          setTab('ogren');
        }}
        onExit={() => setFlow(null)}
      />
    );
  }
  if (flow?.name === 'tarama') {
    return (
      <Tarama
        kartlar={genelDestesi('baslangic').filter((c) => c.seviye !== 'orta')}
        progress={progress}
        onBitti={(bilinen, sorulan) => {
          olay('tarama_bitti', { bilinen, sorulan });
          void tercihKaydet({ taramaGoruldu: true });
        }}
        onExit={kapat}
      />
    );
  }
  if (flow?.name === 'kelimeler') {
    return <WordList progress={progress} onExit={kapat} />;
  }
  if (flow?.name === 'profil' && state.profil) {
    return (
      <ProfilDuzenle
        profil={state.profil}
        kazanim={kazanim}
        onKapat={kapat}
        onKaydet={(profil) => {
          // Her secimde ANINDA (bkz. ProfilDuzenle); ekran acik kaliyor.
          // Adin kendisi GONDERILMIYOR — yalnizca neyin degistigi.
          olay('profil_degisti', { avatar: profil.avatar.tip, cerceve: profil.cerceve });
          void tercihKaydet({ profil });
        }}
      />
    );
  }
  if (flow?.name === 'done') {
    if (flow.yeni > 0 && setBittiMi(progress)) olay('set_bitti', { kelime: progress.length });
    /*
      DERS SONU -> SIRADAKI DERS (14 Ara). Ders bitti ekraninda tek dugme
      "Ana ekran"di; Instagram'dan gelen kisi oraya basip cikiyordu. Gunluk
      hedef dolmadiysa siradaki 5 kelime dogrudan buradan aciliyor.
    */
    const dLgs = AKTIF_BOLUM === 'lgs';
    const dDeste = dLgs
      ? lgsDestesi(state.lgsUnite)
      : genelDestesi(uye?.bilgi?.seviye === 'orta' ? 'orta' : 'baslangic');
    const dHazir = !dLgs || Boolean(state.lgsUnite);
    const sonrakiKartlar = dHazir ? nextBatch(progress, state.dailyLimit, new Date(), dDeste) : [];
    const gunlukDoldu = remainingToday(progress, state.dailyLimit) === 0;
    return (
      <SessionDone
        count={flow.count}
        streak={flow.streak}
        dogru={flow.dogru}
        toplam={flow.toplam}
        ilerleyen={flow.ilerleyen}
        yeniIdler={flow.yeniIdler}
        /*
          Final YALNIZCA seti bitiren derste. Yeni kelime getirmeyen bir
          tekrar dersi de "set bitmis" durumda biter; her seferinde kutlarsa
          kutlama anlamini yitirir.
        */
        setBitti={flow.yeni > 0 && setBittiMi(progress)}
        kancalar={ogrenilenKancalar(progress)}
        kazanim={kazanim}
        davetGorulen={state.uyelikDavetGorulen ?? []}
        onDavetKapandi={(id) =>
          void setState({
            uyelikDavetGorulen: [...(state.uyelikDavetGorulen ?? []), id],
          })
        }
        onHome={kapat}
        sonrakiSayi={sonrakiKartlar.length}
        gunlukDoldu={gunlukDoldu}
        onSonraki={() => {
          olay('sonraki_ders', { yeni: sonrakiKartlar.length });
          setFlow({
            name: 'ders',
            yeni: sonrakiKartlar,
            yedek: spareCards(progress, sonrakiKartlar, BATCH, dDeste),
            tekrar: [],
          });
        }}
      />
    );
  }

  /*
    YENI KELIMENIN SIRASI (20 Ekim). Genel'de uyelikteki seviye cevabina
    gore ("Orta seviye" diyen Orta kelimelerle baslar), LGS'de secilen
    uniteden. Kartlar ayni; yalnizca sira degisiyor (KARARLAR 5, 7).
  */
  const lgs = AKTIF_BOLUM === 'lgs';
  const deste = lgs
    ? lgsDestesi(state.lgsUnite)
    : genelDestesi(uye?.bilgi?.seviye === 'orta' ? 'orta' : 'baslangic');
  /* LGS'de unite secilmeden ders acilmaz: once panel soruyor. Yil sorusu yok (2027 varsayilan). */
  const lgsHazir = !lgs || Boolean(state.lgsUnite);
  /*
    Tarama yalnizca Genel'de ve seviyesini "Biraz" ya da "Orta" diyen uyeye,
    bir kez (yapilsin ya da gecilsin). "Hic bilmiyorum" diyen bastan baslar.
  */
  const taramaSorulur =
    !lgs && !state.taramaGoruldu && (uye?.bilgi?.seviye === 'biraz' || uye?.bilgi?.seviye === 'orta');

  const newCards = lgsHazir ? nextBatch(progress, state.dailyLimit, new Date(), deste) : [];
  /* "Bunu biliyorum" denince yerine kayacak kartlar (bkz. Lesson) */
  const yedekKartlar = spareCards(progress, newCards, BATCH, deste);

  /*
    TEKRAR ISTEGE BAGLI (14 Ara, Hasan). Ders yalnizca YENI kelimeler:
    tanisma + uc soruluk ogrenme testi. Vadesi gelen kelimeler derse
    eklenmiyor, "tekrar bekliyor" sorusu da yok; isteyen Egzersiz'de
    calisiyor (Hizli pratik vadesi gelenleri zaten one aliyor).
  */
  const dersiAc = () => {
    setIlkDersBekliyor(false);
    setFlow({ name: 'ders', yeni: newCards, yedek: yedekKartlar, tekrar: [] });
  };

  return (
    <>
      {/* "Giris yapildi" aciksa once o: ders ustune acilinca hic gorunmuyordu */}
      {ilkDersBekliyor && !yeniGiris && !girisKip && lgsHazir && newCards.length > 0 && (
        <OtomatikBasla onBasla={dersiAc} />
      )}
      {tab === 'ogren' && (
        <Home
          progress={progress}
          state={state}
          bugun={bugun}
          newCards={newCards}
          todayCount={introducedToday(progress)}
          remaining={remainingToday(progress, state.dailyLimit)}
          ustPanel={
            lgs ? (
              <LgsPanel
                progress={progress}
                yil={state.lgsYil ?? 2027}
                unite={state.lgsUnite}
                lgsKalip={state.lgsKalip}
                lgsDiyalog={state.lgsDiyalog}
                lgsTest={state.lgsTest}
                onUnite={(lgsUnite) => {
                  olay('lgs_unite', { unite: lgsUnite });
                  void tercihKaydet({ lgsUnite, ...(state.lgsYil ? {} : { lgsYil: 2027 as const }) });
                }}
                onUniteAc={(no) => setFlow({ name: 'unite', no })}
              />
            ) : taramaSorulur ? (
              <TaramaDaveti
                onBasla={() => setFlow({ name: 'tarama' })}
                onGec={() => void tercihKaydet({ taramaGoruldu: true })}
              />
            ) : undefined
          }
          dersGizli={!lgsHazir}
          onStart={dersiAc}
          onUyelik={() => setGirisKip('giris')}
          onHesap={() => (uye ? setHesapMenusu(true) : setTab('ayarlar'))}
          uye={uye}
          uyelikHazir={uyelikHazir}
          onPractice={() => setTab('egzersiz')}
        />
      )}
      {tab === 'egzersiz' && (
        <Practice progress={progress} sound={state.sound} onRunning={setEgzersizde} />
      )}
      {tab === 'ilerleme' && (
        <ProgressScreen
          state={state}
          progress={progress}
          onWords={() => setFlow({ name: 'kelimeler' })}
          onUniteAc={(no) => setFlow({ name: 'unite', no })}
        />
      )}
      {tab === 'ayarlar' && (
        <Settings
          state={state}
          progress={progress}
          onProfil={() => setFlow({ name: 'profil' })}
        />
      )}

      {/* Egzersiz kosarken menu gizlenir: tam ekran odak, ve dugmeler menunun altinda kalmaz */}
      {!egzersizde && (
        <TabBar
          active={tab}
          onChange={setTab}
          profil={state.profil}
          uye={uyelikHazir ? uye : null}
          girisVar={uyelikVarMi() && uyelikHazir}
          onHesap={() => (uye ? setHesapMenusu(true) : setGirisKip('giris'))}
        />
      )}

      {girisPenceresi}

      {hesapMenusu && uye && (
        <HesapMenusu
          uye={uye}
          profil={state.profil}
          onProfil={() => setFlow({ name: 'profil' })}
          onAyarlar={() => setTab('ayarlar')}
          onKapat={() => setHesapMenusu(false)}
        />
      )}

      {girisYapildiPenceresi}

      {/*
        Cikis onayi. Ana ekranda geri tusuna basilinca cikiyor — kullanici
        "genelde yanlislikla basiyorum" dedi. Varsayilan secenek KALMAK:
        birincil dugme "Vazgec", cikis ikincil. (Ayarlar'daki sifirlama
        onayiyla ayni duzen.)
      */}
      {cikisSoruluyor && (
        <div className="fixed inset-0 z-20 flex items-end justify-center bg-ink/40 px-5 pb-8 backdrop-blur-sm">
          <Kutu className="rise w-full max-w-md p-6">
            <p className="word text-xl font-extrabold">{t('Çıkmak istiyor musun?')}</p>
            <p className="text-sm text-ink-soft mt-2">
              {t('İlerlemen kayıtlı, kaldığın yerden devam edebilirsin.')}
            </p>
            <div className="mt-5 flex flex-col gap-2.5">
              <Button variant="brand" onClick={() => setCikisSoruluyor(false)}>
                {t('Vazgeç')}
              </Button>
              <Button variant="ghost" onClick={() => void uygulamadanCik()}>
                {t('Çık')}
              </Button>
            </div>
          </Kutu>
        </div>
      )}
    </>
  );
}

/**
 * Yeni kullanicinin kurulumu, ekransiz: varsayilan gunluk hedef (Ayarlar'dan
 * degisir), LGS'de yil 2027. Bitince ana akis ilk dersi kendisi acar.
 */
function HizliBaslangic({ onHazir }: { onHazir: () => void }) {
  const yapildi = useRef(false);
  useEffect(() => {
    if (yapildi.current) return;
    yapildi.current = true;
    olay('hizli_baslangic', { bolum: AKTIF_BOLUM });
    void setState({
      onboarded: true,
      dailyLimit: LIMIT_DEFAULT,
      ...(AKTIF_BOLUM === 'lgs' ? { lgsYil: 2027 as const } : {}),
    }).then(onHazir);
  }, [onHazir]);
  return <Splash />;
}

/** Ilk dersi bir kez acar (bkz. `ilkDersBekliyor`). */
function OtomatikBasla({ onBasla }: { onBasla: () => void }) {
  const yapildi = useRef(false);
  useEffect(() => {
    if (yapildi.current) return;
    yapildi.current = true;
    onBasla();
  }, [onBasla]);
  return null;
}

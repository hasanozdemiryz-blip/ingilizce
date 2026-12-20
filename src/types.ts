import type { Card as FSRSCard } from 'ts-fsrs';

export type Klass = 'tutan' | 'kurtarilabilir';

/** Icerik. content/cards.json'dan gelir, degismez kaynak. */
export type Card = {
  id: string;
  order: number;
  en: string;
  tr: string;
  hook: string;
  sentence: string;
  imageNote: string;
  klass: Klass;
  decision: string | null;
  image: string | null;
  /**
   * Cagrisim turu (LGS kartlari, 20 Ekim; bkz. content/lgs.json):
   *   K  ses/yazilis cagrisimi — `hook` dolu
   *   T  Turkcede ayni/cok benzer (concert ≈ konser) — `hook` Turkce bicimi
   *   G  gorsel cagrisim — `hook` BOS, cagrisim gorselde
   *   I  kalip ifade (best friend) — `hook` BOS
   * Genel'in eski 400 kartinda yok: hepsi K gibi davranir.
   */
  tur?: 'K' | 'T' | 'G' | 'I';
  /** Cagrisimin yolu. 'yazılış' kartta kanca kelimenin icinde vurgulanir. */
  yol?: 'ses' | 'yazılış' | 'ses+yazılış' | null;
  /** LGS unitesi (1–10). Genel'deki kart da LGS kelimesiyse dolu. */
  unite?: number;
  /** Genel seviyesi (Oxford CEFR: A1–A2 baslangic, B1+ orta). */
  seviye?: 'baslangic' | 'orta';
  /**
   * Ingilizce ornek cumle; kelime icinde AYNEN geciyor (bkz.
   * tools/mufredat/lgs-icerik.mjs). Merdivenin 7. basamagi bundan:
   * cumlede bosluk doldurma. Yoksa kart 6. basamakta biter.
   */
  ornek?: string;
  /** Ornek cumlenin Turkcesi — cevaptan sonra gosterilir */
  ornekTr?: string;
};

/** Kancasi olan kart mi — G/I kartlarda kanca yerine gorsel cagrisim var. */
export const kancaliMi = (c: Pick<Card, 'hook'>) => c.hook.trim() !== '';

/**
 * Egzersiz merdiveni — kelimenin tek ilerleme ekseni.
 *
 * Her basamak hem SORUNUN TIPINI hem EKRANDAKI YARDIMI belirler. Once iki
 * ayri eksen vardi (destek seviyesi + asama); tek merdiven hem kullanici
 * icin anlasilir hem kodda tek kavram.
 *
 *   1 Eslestirme      5 kelime <-> 5 karsilik      gorsel + kanca ekranda
 *   2 Coktan secmeli  `sell` -> 4 sik              gorsel + kanca ekranda
 *   3 Ters secmeli    `satmak` -> 4 sik            kanca yalnizca IPUCU
 *   4 Harf dizme      `satmak` -> l·e·s·l          kanca yalnizca IPUCU
 *   5 Yazma           `satmak` -> yaz              kanca yalnizca IPUCU
 *   6 Dinleme         🔊 -> yaz                    kanca yalnizca IPUCU
 *
 * 1-2 tanima, 3-4 gecis, 5-6 uretim. Kullanilabilir kelime hazinesi
 * uretim tarafinda olusur, o yuzden merdiven tanimada bitmez.
 */
export type Step = 1 | 2 | 3 | 4 | 5 | 6 | 7;

/** Kullanici ilerlemesi. IndexedDB'de, cihazda. */
export type Progress = {
  cardId: string;
  fsrs: FSRSCard;
  /** Merdivendeki basamak. Yardimsiz dogru cikarir, yanlis indirir. */
  step: Step;
  introduced: boolean;
  /** ISO tarih — gunluk sayim ve olcum icin */
  introducedAt: string | null;
  /**
   * Kullanici "bunu zaten biliyorum" dedi.
   *
   * `introduced` BILEREK false: o kelime uygulamada ogrenilmedi, kanca hic
   * gosterilmedi, hicbir olcum yapilmadi. Boylece puanlama, set bitisi,
   * gunluk sayac ve butun kuyruklar onu KENDILIGINDEN disarida birakiyor —
   * `introduced` suzen her yer zaten eliyor.
   *
   * Tek gorundugu yer Kelimeler ekranindaki "Bildiklerim" bolumu; oradan
   * sisteme geri alinabiliyor (kayit silinir, kelime yeni kelime havuzuna
   * doner).
   */
  bilinen?: boolean;

  // --- Icerik kalite sinyalleri (bkz. quality.ts) ---
  /**
   * Ogrenme testinde (adim 1-2) ilk deneme tuttu mu.
   * Once kullaniciya "Kanca tuttu mu?" diye SORULUYORDU; bu bir beyandi.
   * Artik sorulmuyor, olculuyor.
   */
  firstCheckOk: boolean | null;
  /**
   * Kanca ekrandan kalktiktan SONRA (adim >= 3) ilk kez yardimsiz bilindi mi.
   * Kancanin gercek sinavi: anlami kendi basina geri getiriyor mu.
   */
  unaidedOk: boolean | null;
  /** Ilk yazma denemesi (adim 5) tuttu mu — tanima degil uretim sinyali */
  produceOk: boolean | null;
  /** Kanca ipucuna kac kez basildi (adim >= 3) */
  hookRevealCount: number;
  /** Adim >= 3'te kac kez dusuldu */
  failCount: number;

  /** fsrs.due aynasi — Dexie index'i icin */
  due: Date;
};

/**
 * Tek bir cevap.
 *
 * Basari yuzdesi once gun bazinda TOPLU sayaclardan hesaplaniyordu
 * (`AppState.days.d/y`). O sekille "kelimeyi yeniden calisinca onceki
 * yanlisi duzelsin" istegi karsilanamaz: hangi cevabin hangi kelimeye
 * ait oldugu bilgisi atilmis oluyor, geri getirilemiyor. Ham cevap
 * durdugu surece yuzdenin tanimi sonradan da degistirilebilir.
 */
export type Cevap = {
  id?: number;
  cardId: string;
  /** epoch ms — pencere hesabi buradan */
  ts: number;
  /** YYYY-MM-DD, yerel. Gun bazli sorgu ts aritmetigi istemesin. */
  gun: string;
  ok: boolean;
  /**
   * Hangi basamakta soruldu.
   *
   * Basarinin birimi bu yuzden var: yalnizca `cardId` ile sayilinca
   * ogrenme testinin ALTI sorusu tek hucreye dusuyor ve en sonuncusu
   * (dinleme) butun kelimenin sonucunu belirliyordu — 21/30 dogru yapan
   * bir ders %0 gorunuyordu. Karsilastirma ayni basamakla yapilmali.
   *
   * v6 oncesi kayitlarda `null`.
   */
  step: Step | null;
  /** Kanca ipucuna basilarak mi bulundu — "yardimsiz mi" sorusu */
  ipucu: boolean;
  /** Dersin mi egzersizin mi cevabi — ikisi de sayilir, ayrimi durur */
  kaynak: 'ders' | 'egzersiz';
};

/**
 * Avatar: ya SETTEN bir ikon + renk, ya kullanicinin kendi fotografi.
 *
 * Fotograf 256px kareye kucultulmus bir data URL — cihazda duruyor,
 * hicbir yere gitmiyor. Ayri tutulmasinin sebebi ileriye donuk: bulut
 * senkronu gelirse ikon+renk zararsizca tasinir, FOTOGRAF kisisel veridir
 * ve ayri bir onay ister (bkz. NOTLAR).
 */
/**
 * Bir sure ucuncu bir secenek daha vardi: marka ikonu + renkli zemin.
 * Kaldirildi — hayvan portrelerinin yaninda sonuk duruyordu ve ayni isi
 * onlar daha iyi yapiyor. Eski bir kayitta kalmis olabilir diye
 * `profilDuzelt` onu hayvana ceviriyor (bkz. profil.ts).
 */
export type Avatar =
  /** Hazir hayvan resmi — fotograf yuklemek istemeyen icin */
  | { tip: 'hayvan'; ad: string }
  /** Kullanicinin fotografi: 256px kareye kucultulmus data URL */
  | { tip: 'foto'; veri: string };

/** Yerel profil — hesap degil. Bkz. profil.ts */
export type Profil = {
  /**
   * Kalici, rastgele, GORUNMEZ kimlik. Ad kimlik degildir; bu alan
   * olmadan ileride bulut senkronu "ayni kisi mi" sorusunu cevaplayamaz.
   * Uretildikten sonra asla degismez.
   */
  id: string;
  ad: string;
  avatar: Avatar;
  /** Cerceve ADI (bkz. cerceveler.ts). Kazanilmamis cerceve secilemez. */
  cerceve: string;
  /** ISO — cihazlar birlesirse hangisinin eski oldugu buradan bilinir */
  olusturuldu: string;
};

export type AppState = {
  /** Karsilama ekrani goruldu mu */
  onboarded: boolean;
  /**
   * Gosterilip "sonra" denen uyelik davetlerinin kimlikleri (bkz. davet.ts).
   * Eski kurulumlarda yok; okuyan taraf `?? []` ile karsiliyor.
   */
  uyelikDavetGorulen?: string[];
  /**
   * Yerel profil. Ilk acilista kendiliginden uretilir (bkz. db.ts
   * `profilSagla`); eski kurulumlarda bir sure yok olabilir, o yuzden
   * opsiyonel.
   */
  profil?: Profil;
  /**
   * Telaffuz sesi. Cevap acilinca kendiliginden calar; otobuste/derste
   * aniden ses cikmasin diye kapatilabilir. Dugmeye basarak dinlemek
   * bu ayardan bagimsiz, her zaman calisir.
   */
  sound: boolean;
  /** Gunluk yeni kelime hedefi (5/10/15). LIMIT_MAX asilamaz. */
  dailyLimit: number;
  streakCount: number;
  /**
   * SIMDIYE KADARKI en uzun seri — geriye gitmez.
   *
   * Cerceve kilitleri buna bakiyor, `streakCount`'a degil: seri kirilinca
   * kazanilmis bir cerceveyi geri almak CEZA olurdu ve bu urunun kurali
   * "odul var, ceza yok". Bir kez 7 gune ulasan, bir daha kaybetmez.
   *
   * v6 oncesi kayitlarda yok; `getState` onu mevcut seriyle dolduruyor.
   */
  bestStreak?: number;
  /** Seri koruma hakki. 7 gunde bir kazanilir, en fazla 2 tutulur. */
  freezes: number;
  /**
   * Gunluk etkinlik: tarih -> { r: calisilan kart, i: yeni kelime,
   * d: dogru cevap, y: yanlis cevap }
   *
   * `d`/`y` basari yuzdesi icin. Once yalnizca KAC kart calisildigi
   * tutuluyordu; "ne kadari dogruydu" sorusunun cevabi hicbir yerde yoktu.
   */
  days: Record<string, { r: number; i: number; d?: number; y?: number }>;
  /**
   * Gunluk hatirlatma saati (0-23) — `null` kapali.
   * Yalnizca native kabukta anlamli (bkz. reminder.ts).
   */
  reminderHour: number | null;
  /**
   * Hatirlatma dakikasi. `reminderHour` null ise anlamsiz.
   * Sonradan eklendi: eski kayitlarda yok, `EMPTY_STATE` 0 veriyor —
   * yani eski kullanicinin 19:00'i 19:00 kalir.
   */
  reminderMinute: number;
  /** YYYY-MM-DD, yerel saat */
  lastSessionDate: string | null;
  /**
   * Anonim kullanim olcumu acik mi (bkz. analitik.ts).
   *
   * Varsayilan ACIK ama Ayarlar'dan kapatilabiliyor. Ilk acilista onay
   * kutusu SORULMUYOR: bu uygulamanin en korunan yeri karsilama akisi —
   * "haa" anindan once bir izin diyalogu koymak, olcumun kazandiracagindan
   * fazlasini kapida kaybettirir. Ayarlar'da acikca yaziyor ve tek
   * dokunusla kapaniyor.
   *
   * Eski kayitlarda alan yok; yoklugu ACIK sayilir.
   */
  olcum?: boolean;
  /**
   * Kullanicinin bir tercihi ya da profili EN SON ne zaman degistirdi (ms).
   *
   * Senkron tercihleri bu damgaya gore birlestiriyor (bkz. senkron.ts).
   * Yokken tercihler paketin ders hareketine gore seciliyordu: telefonda
   * avatar degistirip bilgisayarda ders yapan kullanicinin yeni avatari
   * bilgisayarin eski profiliyle eziliyordu.
   *
   * Yalnizca KULLANICININ yaptigi degisiklik damgalaniyor (`tercihKaydet`).
   * Acilista kendiliginden uretilen profil damgalanmiyor; damgalansaydi
   * yeni kurulmus bos bir cihaz sunucudaki tercihleri ezerdi.
   */
  tercihDegisti?: number;
  /**
   * LGS bolumu (20 Ekim). Hangi yil sinava girecek: 2027 = 8. sinif eski
   * program (10 unite), 2028 = Maarif programi (kitaplar cikinca).
   * Sorulmadiysa yok; LGS ana ekrani once bunu soruyor.
   */
  lgsYil?: 2027 | 2028;
  /**
   * Calisilan unite (1–10). Ilk acilista "Okulda hangi ünitedesin?" ile
   * secilir, sonra unite yolundan degistirilir. Uniteler KILITSIZ.
   * Yeni kelimeler once bu uniteden gelir (bkz. content.ts `lgsDestesi`).
   */
  lgsUnite?: number;
  /**
   * Genel'deki "biliyorum / bilmiyorum" taramasi gosterildi mi (yapildi ya
   * da gecildi). Yalniz seviyesini "Biraz" ya da "Orta" diyen uyeye cikar.
   */
  taramaGoruldu?: boolean;
  /**
   * Unite testlerinin EN IYI sonucu: { "3": 8 } = 3. unitede 10'da 8.
   * Senkronda iki cihazin buyugu kalir (bkz. senkron.ts).
   */
  lgsTest?: Record<string, number>;
  /**
   * Bu paket bolumlere ayrildi mi (31 Ekim). Once Genel ve LGS tek veritabaninda,
   * tek senkron paketinde duruyordu; ayrilmamis paket gorulunce bir kez ikiye
   * bolunuyor (bkz. senkron.ts `paketiAyir`). Bayrak, ayni ayrimin bir daha
   * yapilmamasi ve eski sunucu paketinin LGS kartlarini Genel'e geri tasimamasi icin.
   */
  bolumAyrildi?: boolean;
  /**
   * LGS kalip ilerlemesi (31 Ekim, PLAN v3): "3-5" → { d: dogru cozulme sayisi,
   * t: son cozulme zamani (ms) }. Ders sonu "Pekistir" adiminda yaziliyor; d
   * arttikca kalip daha seyrek geri gelir (bkz. Pekistir).
   */
  lgsKalip?: Record<string, { d: number; t: number }>;
  /**
   * Profil KENDILIGINDEN mi uretildi (rastgele ad + hayvan, bkz. db.ts profilSagla).
   * 31 Ekim: bolumler ayrilinca LGS'yi bir cihazda ilk acan uyenin LGS kaydinda
   * profil yoktu, rastgele uretildi ve senkronda hesaptaki gercek adi ezebildi
   * (kullanici: "LGS'ye girdim, adim degisti"). Otomatik profil senkronda gercek
   * bir profile asla ustun gelmiyor; kullanici profili kaydedince bayrak kalkiyor.
   */
  profilOtomatik?: boolean;
  /** LGS diyalog ilerlemesi: "3-2" → dogru cozuldugu zaman (ms). */
  lgsDiyalog?: Record<string, number>;
  /**
   * Kitap modu (21 Ara): bolum no → { c: "Calistim" isaretlendigi zaman (ms),
   * a: yapilan online alistirmalarin adimlari }. Bkz. src/kitap/durum.ts.
   */
  kitap?: Record<string, { c?: number; a?: Step[] }>;
};

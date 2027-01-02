# Çalışma notları

Kararların **neden** öyle olduğunu tutar. Ne yapıldığı git geçmişinde,
nasıl çalıştığı README'de; burası sebepler için.

---

## 2026-09-18 — Merdiven, tek akış ve puanlama

Tek oturumda yapılan büyük yeniden kurgu. Sıralı olarak ne değişti ve niçin.

### Ölçüm bozuktu

`firstRecallOk` ilk tekrarda, yani kart hâlâ L3'teyken ölçülüyordu. L3 soru
yüzünde görsel, kanca **ve cümle** var — ve cümlelerin **%80'inde Türkçe
karşılık geçiyor** (`door/kapı → "Kapıda DUR"`). Yani neredeyse her zaman
`true` dönecekti. Ölçtüğü şey "hatırladın mı" değil **"okuyabildin mi"**ydi.

Bunu veriyle doğruladım: 100 kartın 80'inde cevap cümlenin içinde.

Ölçüm noktaları baştan tanımlandı: kancanın **ekranda olmadığı** basamaklardan
önce alınan hiçbir "doğru" kanca hakkında bir şey söylemiyor.

### İki eksen tek merdivene indi

`support` (3→0) + `stage` (recall/produce/listen) yerine tek `step` (1–6):

```
1 Eşleştirme · 2 Çoktan seçmeli · 3 Ters seçmeli
4 Harf dizme · 5 Yazma · 6 Dinleme
```

Sebep: kullanıcı iki ekseni anlamıyordu, kodda iki kavram taşımak da
gereksizdi. Kayıp: "kart uzun aralıkta ama hâlâ çok destekli" gibi ince
durumlar artık ifade edilemiyor — bilinçli takas.

Geçiş kuralı üç durumlu: **yanlış** geri · **kancayla doğru** yerinde ·
**yardımsız doğru** ileri. Ortadaki önemli — ipucu kullanmak başarısızlık
değil, aracı kullanmaktır; doğru cevabı geri atmak kullanıcıyı ipucundan
kaçınmaya, sonra tahmin etmeye iter.

### Beyan yerine ölçüm

Tanış'ta *"Kanca tuttu mu? [Tuttu] [Tutmadı]"* soruluyordu ve cevap ilk FSRS
notu oluyordu. Bu bir **beyan**dı. Kaldırıldı: artık tanışmanın hemen
ardındaki öğrenme testi hem ilk notu veriyor hem kancanın tutup tutmadığını
**ölçüyor**.

### Tek akış

Üç giriş noktası (Tanış · Tekrarla · Deste testi) tek "Başla"ya indi.
Kullanıcı her açılışta "hangisine basayım" diye düşünüyordu. Ders üç bölüm
hâlinde arka arkaya geliyor: yeni kelimeler → öğrenme testi → tekrar.

Deste kavramı tamamen kalktı — 20 numaralı kare "ilerleme göstergesi" değil
karar yükü yaratıyordu.

### Ders bütün

Yeni kelimeler önce bellekte tutulur, veritabanına ancak öğrenme testi
bitince yazılır. Önce her kart görülür görülmez yazılıyordu; yarıda çıkan
kullanıcının kartları "tanışıldı" sayılıp öğrenme testini hiç görmüyor,
ertesi gün 1. basamakta geri geliyordu — ne bitmiş ne bitmemiş.

Çıkışta kart içi uyarı: ne kaybedileceği açıkça yazıyor. Tarayıcının
`confirm()` kutusu kullanılmıyor — PWA'da bloklayan sistem diyalogu.

### Günlük hedef gerçek sınır

Bir ara tavan kaldırılmıştı; sonucu tekrar borcunun sessizce şişmesiydi.
Günde 15'in üstü, ertesi gün kaldırılamayan bir tekrar yığını demek.
Ayarlar'dan 5/10/15, **15 aşılamaz**. Dolunca ana ekran **"Hızlı tekrar"**a
döner ve gün boyunca orada kalır.

### Puanlama

"Nerede duruyorsun" altı satır sayı gösteriyordu — bir **dağılım**, bir
değerlendirme değil. Yerine iki yüzde:

- **Başarı** — cevapların ne kadarı doğru (Gün/Hafta/Ay). Bunun için
  doğru/yanlış **gün bazında** kaydedilmeye başlandı; önce yalnızca kaç kart
  çalışıldığı tutuluyordu.
- **Ustalık** — kelimelerin merdivendeki ortalama yüksekliği.

Ders bitişinde seansın kendi oranı, yanında **"N kelime bir basamak
ilerledi"**. İkincisi daha önemli: doğru cevap vermek ilerlemek demek değil.
Sıfırsa satır hiç gösterilmez.

### "Kelimelerin nerede" yanıltıcıydı

Panel basamakları birbirini dışlayan üç kutuya bölüyordu. Kullanıcı anlamadı;
açıklarken asıl sorun çıktı: gösterim **yanlıştı**. *"Tanıma 2"* yazınca
"sadece 2 kelimeyi tanıyorum" gibi okunuyor, oysa hepsini tanıyor — ikisi o
basamakta *duruyor*.

Beceri birikimli: 5. basamaktaki kelime 3'ten geçerek geldi. Panel artık
"Neler yapabiliyorsun" ve sayım birikimli — üç çubuk iç içe doluyor.

### Kalite panelleri kullanıcıdan çekildi

"Kancalar nasıl gidiyor" ve "Gözden geçirilecek kancalar" İlerleme
sekmesindeydi. Kullanıcı ikisini de anlamadığını söyledi — haklıydı, çünkü
ikisi de **öğrenene değil içerik yazarına** bakıyordu.

İki ayrı sorun vardı: öğrenen için gürültü, yazar için de tek kişinin verisi
karar vermeye yetmiyor. Bu ölçüm ancak çok kullanıcıdan toplanınca anlam
kazanır ve local-first olduğu sürece yazara zaten ulaşmıyor.

Sinyaller toplanmaya devam ediyor (yedeğe de giriyor), paneller geliştirme
panelinde duruyor. Backend geldiğinde asıl yerine oturur.

### Isı haritası kaldırıldı

12 haftalık takvim: serinin zaten söylediğini 84 kareyle tekrar ediyordu,
*"ceza yok"* ilkesine aykırı bir **kaçırılan günler defteri**ydi, telefon
genişliğine sığmıyordu — ve en önemlisi *çalıştığını* gösteriyordu, *ne kadar
iyi* çalıştığını değil. Düzenlilik tek satıra indi: "Son 7 günde 3 gün
çalıştın."

*(Kaldırılmadan önce gerçek bir hizalama hatası da bulunmuştu: son 84 gün
alınıp yedişerli dilimleniyordu, sütunlar haftanın rastgele bir gününden
başladığı için "Pt / Ça / Cu" etiketleri yanlış günleri gösteriyordu.)*

### Yazı karakteri: Fredoka → Nunito

Başlık fontunda **ğ, Ğ, İ, Ş, ş glifleri yoktu** — fontun tamamını indirip
glif tablosunu okudum: 320 glif, o beş harf yok. Türkçe bir uygulamada başlık
fontu olamaz.

Ayrıca `latin` @font-face'lerinde `unicode-range` eksikti. Aralığı olmayan bir
yüz tüm Unicode'u kapsadığını iddia edip `latin-ext`'i eziyor; `ş` aslında
latin-ext dosyasında **var**ken tarayıcı onu, o glifi içermeyen latin
dosyasına yönlendirip sistem fontuna düşürüyordu. Bu hata tek başına bile
gövde metnini bozuyordu.

`.word` kuralı katman dışında olduğu için Tailwind'in `font-semibold` /
`font-bold` sınıflarını da eziyordu — 20 yerde yazılı ağırlık sınıfı ölü
koddu, her başlık 600'de çiziliyordu.

### Telaffuz

Tarayıcının ses sentezi; dosya, backend, API anahtarı yok. **Nerede çaldığı
bilinçli:** kanca `sell ≈ sel` derken yanlış telaffuz öğretiyor, o yüzden
doğru ses kanca ekrandan kalkarken (3. basamak) devreye giriyor.

Ses seçiminde gerçek bir tuzak vardı: macOS'ta `en-US` listesinin yarısı
**şaka sesi** (Bahh meliyor, Boing zıplıyor, Zarvox robot) ve alfabetik ilk
sıra "Albert". Tercih listesi tutmazsa uygulama telaffuzu bir karikatür sesle
öğretecekti. `pickVoice` saf fonksiyona çıkarıldı ve gerçek macOS listesiyle
test edildi. İsimlerin yerelleştiği de ortaya çıktı ("Good News" → "İyi Haber").

### Giriş akışı

Üç adım: vaat → **kendin dene** → günlük hedef → doğrudan ilk ders.

2. adım asıl olan. Önce kart yalnızca *gösteriliyordu*; kullanıcı "güzelmiş"
deyip geçiyor ama kancanın işe yaradığına **inanmıyordu**, çünkü kendi
denemedi. Şimdi 15 saniyede kendi hafızasının çalıştığını görüyor.

**Eklenmeyenler:** isim sorma (hesap yok, karşılığı olmayan sürtünme) · seviye
testi (havuz sıklık sırasında) · çok ekranlı tur (kimse okumuyor) · ses izni
ekranı (telaffuz 3. basamakta başlıyor).

### Logo

Yatay kilit 28px başlıkta yazısı ~10px'e düşüyor, okunmuyordu — kilitler
~40px altında çalışmaz. Logo uygulama içinden tamamen kalktı, açılış ekranına
taşındı (orada işaret + isim + her açılışta değişen bir kanca çifti).
Başlıkta isim **metin** olarak duruyor.

---

## Tarayıcıda tıklayarak bulunan hatalar

Elle test olmadan hiçbiri görünmüyordu.

| Hata | Neydi |
|---|---|
| Kartlar kaydedilmiyordu | Ders bitiyor, veritabanı boş kalıyordu — `introduceCard` hiç çağrılmıyormuş |
| "Kancayı göster" yanlış yerde | L1/L2'de de çıkıyordu ama kanca zaten ekrandaydı; basınca **cümleyi** açıyor, cevabı sızdırıyordu |
| Geri bildirim etiketi ters | `Doğrusu  c̶a̶t̶` — yani "doğrusu cat" gibi okunuyordu |
| Şıklar yeniden karışıyordu | `secenekler` her render'da çağrılıyordu; ipucuna basınca seçenekler parmağın altında yer değiştiriyordu |
| Eşleştirmede hata görünmüyordu | Sadece Türkçe karo kızarıyor, İngilizce olan sessizce seçimi bırakıyordu |
| Düğmeler alt menünün altında | Egzersiz ve seçim ekranlarında; menü gizlenerek çözüldü |
| Kelimelerim'de çift hoparlör | |
| Türkçe sayı eki | "41'si doğru" yanlış — ekler sayının okunuşuna göre değişiyor (41'i, 6'sı, 3'ü). Ek gerektirmeyen ifadeye çevrildi |
| Deste testi tekrardan kolaydı | 4 şıklı ve çeldiriciler aynı desteden geliyordu; eleme ile geçilebiliyordu |

---

## Kart görselleri

100 kartın görseli Magnific üzerinden **Nano Banana Pro** (`imagen-nano-banana-2`)
ile üretiliyor. 4:3, `seed 20260918`, stil referansı olarak elle üretilmiş
`snake` kartı veriliyor.

**Tutarlılık nasıl sağlanıyor.** Bu hesapta LoRA / stil eğitimi yok, kütüphane
boş, flow tanımlı değil. Geriye üç kaldıraç kalıyor ve üçü birden gerekiyor:
aynı **stil referansı**, aynı **prompt iskeleti**, aynı **seed**. Üçünden biri
değişince çizgi kalınlığı ve palet kayıyor.

Prompt iskeleti sabit bloklardan kuruluyor: sahne tarifi → KOMPOZİSYON →
(insan varsa) YÜZ + KARAKTER → "beyaz kontur yok" → "kesinlikle düz dolgu" →
kontur ağırlığı → ARKA PLAN tonu → cansız nesnenin yüzü olmaz → metin kuralı.
Her kart yalnızca ilk satırını ve arka plan tonunu değiştiriyor.

### Üretimde öğrenilenler

| Ders | Neden |
|---|---|
| "Özne çerçeveyi doldursun" deme | Model bunu "taşır" diye anlıyor; 5 görselin 4'ü alt kenardan kesildi. Doğrusu: "%75 yükseklik, dört kenarda eşit boşluk, hiçbir şey kenarı geçmesin" |
| İnsanı tam gövde iste | Gövdesiz uzuv (`foot` ilk hali) kesik uzuv gibi çıkıyor, rahatsız edici |
| Kıyafeti açıkça yaz | Yazmayınca çıplak gövde çiziyor (`laugh` ilk hali) |
| Kalabalığı tek tek yasakla | `deep`'e denizaltı, batık gemi, hazine sandığı koydu; "balık yok, denizaltı yok, batık yok" deyince düzeldi |
| Ölçek farkını nesneyle kur | `large`'da insan + dev gömlek iki denemede de aynı boyda çıktı; iki kutu tek denemede tuttu |
| Spor/nesne adını tarif et | "football" → Amerikan futbolu topu. "round soccer ball with black pentagon patches" → doğru |
| Gölgeyi ayrıca yasakla | "NO drop shadow" yetmiyor, "NO ground shadow, NO ambient occlusion" da gerekiyor |
| 3B montaj parçası yasakla | `door`'da DUR levhasını duvara metal braketle monte etti; "flat against the wall, no bracket, no shadow, no 3D depth" ile düzeldi |

**Türkçe metin sorun değil.** `SATILIK`, `DUR`, `DİP`, `FUL`, `SON` hepsi ilk
denemede doğru çıktı — `İ` dahil. Metin gereken kartlarda kelimeyi prompt'a
yazmak güvenli.

### Kredi hesabı

| Aşama | Görsel | Kredi |
|---|---:|---:|
| İlk deneme (tuz, stil arayışı) | 2 | 150 |
| Deste 1 ilk tur | 5 | 375 |
| `door` + `dust` düzeltme turları | 6 | 450 |
| Deste 1 kalan üçü | 3 | 225 |
| Deste 2–5 | 20 | 1.500 |
| Düzeltmeler (`eye` `foot` `laugh` `large` `deep` `sun`) | 6 | 450 |
| Son iki düzeltme (`foot` `large`) | 2 | 150 |
| **Toplam** | **44** | **3.300** |

Görsel başına liste fiyatı 75 kredi. Teslim edilen 26 kart için 3.300 kredi
harcandı — kart başına **~127 kredi**, yani ortalama **1,7 deneme**. Kalan 74
kart için ham maliyet 5.550, aynı tekrar oranıyla gerçekçi tahmin **~6.700**.

### Boru hattı

`gorseller/<kart-id>.png` → `npm run import:images` → `src/assets/cards/<kart-id>.webp`
(800×600, 4:3, q82). `content.ts` klasörü `import.meta.glob` ile tarıyor —
`cards.json`'a dokunmaya gerek yok, dosyayı koyman yeter.

Kart başına ortalama **14 KB**. 100 kart ≈ **1,4 MB**; bu boyutta workbox
precache stratejisini değiştirmeye gerek yok.

> exFAT tuzağı: `gorseller/` içine kopyalarken macOS `._*` gölgeleri bırakıyor,
> importer bunları "tanınmayan kart id'si" diye uyarıyor. `find . -name '._*' -delete`.

---

## Android paketi

PWA iki yoldan telefona giriyor:

- **PWA kurulumu** — GitHub Pages adresini Chrome'da aç, "Uygulamayı yükle".
  `main`'e her push'ta kendini günceller. Günlük kullanım için bu.
- **APK** — Capacitor ile WebView'a sarılmış native paket. Sabit sürüm;
  kod değişince yeniden derlemek gerekir. Test ve paylaşım için.

**Neden Capacitor, neden TWA değil.** TWA'da adres çubuğunun kalkması için
`assetlinks.json`'un alan adının **kökünde** durması gerekiyor. GitHub Pages
projeyi `/hafizada-ingilizce/` alt dizininde servis ediyor; köke dosya koymak
ayrı bir `<kullanici>.github.io` deposu ister. Capacitor'da bu sorun hiç yok.

### APK nasıl çıkar

```
npm install
npm run build
npx cap add android          # android/ .gitignore'da, her seferinde üretilir
npm run icons:android        # uygulama simgesi + açılış — cap add üretmiyor
npm run icons:bildirim       # durum çubuğu ikonu — cap add üretmiyor
npm run android:release      # versionCode/versionName + imza yapılandırması
cd android && ./gradlew assembleDebug
```

Son iki betik `cap add android` **sonrasında** çalışmalı; ikisi de `android/`
içine yazıyor ve `android/` depoda tutulmuyor.

`icons:bildirim` atlanırsa bildirimin durum çubuğu ikonu uygulama simgesine
düşer ve beyaz bir leke olarak çıkar (bkz. aşağıda *Bildirim ikonu*).

Çıktı: `~/Library/Caches/hafizada-android/_app/outputs/apk/debug/app-debug.apk`
(~5 MB, 26 kart görseli dahil tamamen çevrimdışı).

### İki tuzak

**Gradle ara çıktıları exFAT'te duramıyor.** macOS her yeni dizinin yanına
`._ad` gölgesi bırakıyor, Gradle kaynak tarayıcısı bunu gerçek dizin sanıp
`'._drawable' is not a directory` ile patlıyor. `android/build.gradle`
`buildDirectory`'yi `~/Library/Caches/hafizada-android` altına alıyor — bu
blok `cap add android` sonrası **elle geri konmalı**, çünkü `android/`
depoda tutulmuyor.

**Java sürümü iki taraftan sıkışıyor.** Capacitor 8 **21+** istiyor (JDK 17
`invalid source release: 21` veriyor), Gradle 8.14 ise **25'i tanımıyor**
(`Unsupported class file major version 69`). Bir süre Android Studio'nun
kendi JDK'si kullanılıyordu; Android Studio güncellenince o JDK 25 oldu ve
derleme kırıldı. Doğru çözüm ikisinin arasında sabit bir sürüm:

```
brew install openjdk@21
export JAVA_HOME="/opt/homebrew/opt/openjdk@21"
export ANDROID_HOME=~/Library/Android/sdk
```

> Ders: derleme zincirini bir IDE'nin paketindeki sürüme bağlamak, IDE
> güncellenince sessizce kırılıyor. Sürümü projenin kendisi sabitlemeli.

### APK'yı telefona ulaştırmak

Tünel üzerinden **çalışmıyor**: uygulamanın service worker'ı o kaynağa kurulu
ve `navigateFallback: index.html` ayarı yüzünden `/hafizada.apk` isteğini
yakalayıp APK yerine uygulamayı açıyor. (`curl` bunu yaşamaz, service worker'ı
yoktur — yanıltıcı.) Çalışan yol: dosyayı Drive'a koyup telefondan indirmek.

---

### APK'da ses yoktu

Derlenen pakette telaffuz tamamen kayboldu: hoparlör düğmesi yok, Ayarlar'daki
"Telaffuz sesi" satırı yok, dinleme egzersizi yazmaya dönmüş. Hiçbiri hata
değildi — `telaffuzVar()` false döndüğü için üç yer de kendini doğru şekilde
gizledi. Eksik olan motorun kendisiydi.

**Sebep:** Android System WebView, Web Speech API'nin sentez tarafını
uygulamıyor; `speechSynthesis` orada tanımsız. Android **Chrome**'da var, yani
PWA kurulumunda uygulama konuşuyor, Capacitor APK'sında susuyor. iOS'un
WKWebView'ında API duruyor, orada sorun yok.

**Çözüm:** `@capacitor-community/text-to-speech` (8.0.2, `@capacitor/core >=8`
istiyor — bizim sürümle birebir). `speech.ts` artık üç durumlu bir motor
tutuyor: `web` · `native` · `yok`. Çağrı noktalarının hiçbiri değişmedi;
dosyanın başındaki *"aynı arayüz başka bir kaynağa bağlanabilir"* sözü tutuldu.

**Neden asenkron bir hazırlık adımı var.** Motorun varlığı köprüden geliyor,
render sırasında senkron sorulamıyor. İyimser davranıp düğmeyi hemen göstermek,
İngilizce ses verisi kurulu olmayan cihazda hiçbir şey yapmayan bir düğme
bırakırdı. Bu yüzden telaffuz açılışta "yok" sayılıyor, motor bulununca
`useSyncExternalStore` üzerinden arayüz kendiliğinden açılıyor —
`telaffuzVar()` yerine bileşenler `useTelaffuz()` kullanıyor.

**Native tarafta ses seçilmiyor.** `pickVoice`ın çözdüğü sorun macOS'a özgü
(şaka sesleri); Android'de varsayılan motor sesi zaten doğru tercih. Test
edilemeyen bir ses indeksi göndermek iyileştirmez, bozabilir. Web yolu ve
`pickVoice` testleri olduğu gibi duruyor.

**Boyut:** eklenti dinamik `import` ile çağrılıyor, web paketine girmiyor —
ayrı bir 1,7 KB parça olarak duruyor, yalnızca native kabukta indiriliyor.

---

## 2026-09-19 — v1 kapsamı: 26 kart ve tasarlanmış final

### Kapsamı görsel çiziyor

v1 artık 100 kart değil, **görseli hazır olan 26 kart**. Sebep parasal:
kalan 74 kartın görseli ~6.700 kredi ve elimizde tek bir D1/D7 verisi yok.
Kimsenin ulaşmadığı kartlara ödeme yapmak yerine küçük ama tam bir ürünle
çıkıp veriyi toplamak seçildi.

Kod tarafında sınır **elle tutulan bir liste değil**: `content.ts` yalnızca
`src/assets/cards/<id>.webp` dosyası olan kartları sete alıyor. Görsel
konulan kart kendiliğinden girer, `cards.json`'a dokunulmaz. Kalan 74 kart
dosyada duruyor, sette görünmüyor.

Neden ölçüt görsel: bu üründe görsel süsleme değil **yöntemin kendisi**.
Görseli olmayan kartta ekranda brief metni duruyordu — o kart kancayı
anlatmıyor, sadece bir kelime listesi oluyor. Yarım bir kartla çıkmak
yöntemin kendisini zayıf gösterirdi.

### Havuzun bitmesi bir kusur değil

26 kart, günde 10 hedefle ~3 günde biter. Eskiden o noktada ekran sıradan
bir *"Bugünlük tamam 🌿"*e düşüyordu — kullanıcı setin sonuna geldiğini
hiç anlamıyordu.

Artık iki yerde **final** var (`SetFinale`):

- **Seti bitiren dersin sonunda** — o dersin yüzdesi geri çekiliyor. O an
  "%80 aldın" anı değil "bitirdin" anı; iki başlık yan yana ikisini de
  küçültürdü. Yüzde zaten İlerleme'de duruyor.
- **Ana ekranda**, sonraki günlerde tekrar da kalmadığında.

Final yalnızca **yeni kelime getiren** derste çıkıyor. Set bittikten sonraki
tekrar dersleri de "set bitmiş" durumda biter; her seferinde kutlarsa
kutlama anlamını yitirir.

Finalin ortasındaki düğme **kanca panosu paylaşımı**. Gelir modeli kitle
üzerinden olduğu için paylaşım bir ekstra değil dağıtım kanalı, ve seti
bitiren kullanıcı paylaşmaya en yakın kişi. Altındaki satır bilinçli:
*"tekrarların devam ediyor"* — yoksa "bitti" kelimesi uygulamayı silmenin
davetiyesi olur.

Ana ekranda günlük hedef çubuğu da değişti: yeni kelime kalmadığı için
"0 / 10" her gün öyle kalacak ve kullanıcı yapmadığı bir şey yüzünden eksik
görünecekti. Set bitince çubuk "Set tamamlandı · 26 / 26" oluyor.

### Panoda 24 satır, başlıkta 26 yazıyordu

Kanca panosu en fazla 24 çift çiziyor ama başlığı `pairs.length`'ten
alıyordu. 26 kartlık sette bu, **"26 kelime, 26 kanca"** yazan ve 24 satır
gösteren bir görsel demekti — tarayıcıda çizdirmeden görünmüyordu. Sınır
26'ya çıkarıldı (tam set tek panoya sığsın) ve başlık artık çizilen satırı
sayıyor.

### Havuz testleri hangi havuza soruluyor

`judge`'ın "havuzdaki başka bir kelime asla *yakın* değil" davranışı
`short/shore` ve `dönmek/dövmek` çiftleriyle ölçülüyordu. Çiftlerin yarısı
görselsiz olduğu için artık v1 setinde yok; setin havuzuyla sorulunca
testler haklı olarak düştü.

Ayrım şu: **`judge`'ın sözleşmesi** tüm havuza sorulur (2. set geldiğinde de
geçerli olmalı), **setin kendi içinde çarpışma var mı** sorusu ise yalnızca
v1 setine. İkisi ayrı testler olarak duruyor.

---

## 2026-09-21 — Gün sınırı, ölçülen puanlama, renk sistemi

Yayın öncesi revizyon turu. İki karar geri alındı, iki ölçüm baştan kuruldu.

### Uygulama günün değiştiğini fark etmiyordu

Ana ekran, günlük hedefi dolduran bir günün **ertesinde de** "Hızlı tekrar"
diyordu. Sebep koddaydı: `new Date()` yalnızca render anında okunuyor, render
ise ancak veritabanı değişince ya da sekme değişince oluyordu. Telefonda
uygulama açık dururken gece yarısı geçilince ekran dünün durumunda donuyor.
`visibilitychange`, zamanlayıcı, gün kontrolü — hiçbiri yoktu.

`today.ts`: gün anahtarı bir store'da; sekmeye dönüşte, pencere odağında ve
dakikada bir kontrol ediliyor. Haber **yalnızca gün gerçekten değişince**
veriliyor — her tikte vermek bütün ekranı dakika başı boşuna çizerdi.
Zamanlayıcı tek başına yetmiyor (arka planda uyutuluyor), uygulamanın öne
gelmesi asıl güvenilir sinyal; ikisi birlikte tutuluyor.

Aynı temelin üstüne **"Yeni güne başla"** oturdu: o günün ilk girişinde
kahraman kart bunu söylüyor, ilk ders bitince normale dönüyor. Bilerek bir
**an**, sürekli bir etiket değil — gün içinde tekrarlanan bir "yeni gün"
anlamını yitirir.

### Geri alınan karar: doğrudan ilk derse girme

Karşılamadan sonra doğrudan derse giriliyordu ve gerekçesi "bir karar daha
eksilsin"di. Kötü tarafı şuydu: kullanıcı hazır olup olmadığı sorulmadan
derse düşüyor ve geri çıkmanın tek yolu *"ders yarıda kalacak"* uyarısı
oluyordu. Başlama kararı kullanıcıya geri verildi. Ana ekran boş kalmıyor:
ilk ders orada kendi kartı olarak duruyor (*"İlk dersin hazır"*).

### Geri alınan karar: "Dün" kapsamı

Egzersizdeki `🌙 Dün` kutusu sık sık boştu. Kullanıcının hatası değil,
**yapısal**: bir gün ara verildiğinde ya da o gün yalnızca tekrar yapıldığında
dün tanışılan kart yok. Aynı hata birinci kutuda daha büyüktü — `☀️ Bugün`
**set bitince sonsuza kadar** boşalıyor, çünkü artık hiçbir gün yeni kelime
gelmiyor.

Birim takvim gününden **derse** çevrildi: birinci kutu *en son ders*, ikincisi
*ondan önceki*. Tanım gereği çakışmazlar ve iki dersi olan herkeste ikisi de
dolu. Başlık da uyarlanıyor: bugün yeni kelime geldiyse "Bugün", gelmediyse
"Son ders". Boş kapsam kutusu artık basılamıyor — önce basılıyor, hiçbir şey
olmuyordu.

### Ayrı "eskileri tekrar et" düğmesi açılmadı

İstendi, açılmadı. Üç giriş noktasını tek *Başla*'ya indirmek bu ürünün en
büyük kazancıydı; tekrarı atlanabilir yapmak tekrar borcunu sessizce büyütür,
ki günlük hedefin 15'te sabitlenme sebebi de buydu.

Yerine üç küçük müdahale, üçü de aynı isteği karşılıyor:

- Dersin içinde **"Bölüm 2/3 · Tekrar"** göstergesi. Ayrı düğme isteği
  buradan doğuyordu: tekrarın derse dâhil olduğu görünmüyordu.
- Tekrar yükü ağırken *Başla*'nın altında ikincil **"Önce N tekrarı yap"**
  satırı — aynı ders, yalnızca **sıra** değişir, hiçbir bölüm atlanmaz.
- Egzersiz'de **⏰ Bekleyen tekrarlar** kapsamı: açıkça sadece tekrar isteyen
  oraya gidiyor.

Bölüm sırası artık tek bir listede duruyor; "önce tekrar" isteği tek satırda
ifade ediliyor ve ekranda bölüm sayısı yazmak mümkün oluyor.

### Başarı: iki tasarım hatası, ikisi de gerçek veriyle görüldü

**Birinci hata — toplu sayaç.** Doğru/yanlış gün bazında toplanıyordu
(`days[gün] = { r, i, d, y }`). Bir kelimeyi yanlış yapıp sonra üç kez doğru
yapınca gün %75 oluyordu: eski yanlış hiç silinmiyor, yalnızca seyreliyordu.
İstenen davranış "yeniden çalışınca düzelsin"di ve o sayaçla bu
**matematiksel olarak** karşılanamaz — hangi cevabın hangi kelimeye ait olduğu
bilgisi atılmış oluyor. Çözüm: her cevabı tek satır olarak tutmak (`answers`).
Ham veri durduğu sürece yüzdenin tanımı sonradan da değiştirilebilir.

**İkinci hata — birim kelime.** "Her kelimenin en son cevabı" kuralı ilk
gerçek derste çöktü. Öğrenme testi aynı kelimeyi **altı kez, gittikçe
zorlaşan** basamaklarda soruyor ve en sonda dinleme var:

```
door [0,1,0,1,1,0]   dust [1,1,1,1,1,0]   salt [1,1,1,1,1,0]
sell [1,1,1,1,1,0]   sick [0,0,1,1,1,0]
30 cevap · 21 doğru · ekranda yazan: %0
```

Beş kelimenin de son cevabı dinleme, beşi de yanlış. "Son cevap" *daha
sonraki bir çalışmada* anlamlı, **aynı testin daha zor basamağı** için değil;
karşılaştırma aynı basamakla yapılmalı. Birim `kelime × basamak` oldu, aynı
ders **%83** verdi. İstenen davranış da duruyor: aynı hücre yeniden
çalışılınca üzerine yazılıyor.

Geçişte başarı geçmişi **bilerek sıfırdan** başladı: eski toplu sayaçlar
kelime bazında geri üretilemiyor, ikisini tek rakamda toplamak iki farklı
şeyi karıştırmak olurdu. Kelime ilerlemesi (step/FSRS) etkilenmedi.

### "Neler yapabildin" merdivene değil yapılana bakıyor

Panel `step >= 3` ve `>= 5` eşiklerine bakıyordu. Sonucu: kullanıcı derste
kelimeyi ters seçmeli, harf dizme ve yazmayla doğru yapıyor, alt iki satır
yine **0** duruyordu — çünkü merdiven öğrenme testinde oynamıyor ve 3.
basamağa çıkmak günler sürüyor. Kullanıcı panelin bozuk olduğunu düşündü;
haksız değildi: *"neler yapabildin"* sorusunun cevabı "bugün baştan yazdın"
olmalı.

Artık cevap günlüğüne bakıyor: o basamakta **en az bir kez, kancaya basmadan**
doğru yapmış olmak yetiyor. Bunun için günlüğe `step` ve `ipucu` eklendi.

Bedeli bilinçli: **unutulan kelime de sayılmaya devam eder**, çünkü soru
"hâlâ biliyor musun" değil "yapabildin mi". "Hâlâ" sorusunun cevabı kalıcılık
yüzdesi. İki panel yan yana duruyor ve ayrı şeyler söylüyor.

### Öğrenme testi artık bir basamak kazandırıyor

Merdiven test *sırasında* hâlâ oynamıyor — kelime taze, oradan gelen başarı
kalıcı hafızanın kanıtı değil. Ama hiç basamak vermemenin sonucu şuydu: ilk
gün hiçbir şey ilerlemiyor, ders *"0 kelime ilerledi"* ile bitiyordu.

İlk ölçüt "testin **altı görevi de** temiz" oldu ve pratikte hiç tutmadı:
yukarıdaki gerçek derste beş kelimenin beşinde de en az bir hata var,
**hiçbiri ilerlemezdi**. Ölçüt tek ve nete indi: **2. basamağı (çoktan
seçmeli) kancaya basmadan doğru yapmak**. Aynı veride 5 kelimenin 4'ü
ilerliyor. Tavan yine 2 — tanıma tarafı; üretim basamakları (≥3) hâlâ yalnızca
gerçek tekrarla kazanılıyor.

### Aralıklı tekrar çalışmıyordu

Altı günlük tam bir tur (her gün 5 kelime, 26 kelimenin sonuna kadar) elle
oynanınca çıktı: **1., 2. ve 3. günde hiç tekrar gelmedi.** Veriye bakınca
sebep netti.

```
1 ders sonrası:   reps 6 · stabilite 2,3 gün
1 tekrar sonrası: reps 7 · stabilite 13,9 gün → vade 12–15 gün
26 kartın ortalama sıradaki vadesi: 7 gün (max 15)
```

Öğrenme testi aynı kelimeyi altı kez soruyor ve **her cevap FSRS'e ayrı bir
not** yazıyordu. FSRS her notu "aralıklı bir hatırlama" sayar; oysa altısı da
iki dakika içindeydi. Kelime daha ilk gün iki güne, ilk tekrardan sonra iki
haftaya fırlıyordu — kitaptaki *"cramming aralıkları şişirir"* hatası. Ürünün
bütün vaadi aralıklı tekrardı ve tam orası bozuktu.

**Düzeltme iki parça:**

1. **Öğrenme testi FSRS'e tek not verir**, o da testin sonunda (geçti → Good,
   geçemedi → Again). Anki'deki "öğrenme adımları → mezuniyet" düzeninin
   karşılığı. `learningCheck` artık yalnızca ölçüyor (`firstCheckOk`),
   zamanlamaya dokunmuyor.
2. **Aynı gün ikinci kez doğru bilmek aralığı uzatmaz.** Hızlı tekrar ve ders
   tekrarı aynı kelimeyi gün içinde defalarca soruyor. Yanlış cevap her zaman
   sayılır — bilmediğin kelimenin aralığı uzamamalı. Kural yalnızca mezun
   olmuş kartlar için; öğrenme adımındaki kart gün içinde birkaç kez sorulmak
   üzere tasarlanmıştır.

Aynı turla ölçülen sonuç: ortalama vade **7 → 3,2 gün**, ilk tekrar **4. gün →
2. gün**, ikinci tekrardan sonraki stabilite **13,9 → 7,3 gün**.

> Bu hata elle tek tek tıklayarak da bulunamazdı: tek bir ders kusursuz
> görünüyor. Ancak altı günlük turu koşturup `fsrs.reps` ile `stability`
> değerlerine bakınca ortaya çıktı.

### "Ustalık" kimseye bir şey söylemiyordu

Adı soruldu. Bir etiketi kullanıcı soruyorsa o etiket çalışmıyor demektir.
**"Kalıcılık"** oldu ve kutunun altına tek satır tanım kondu. Sayının kendisi
değişmedi: merdivendeki ortalama yükseklik.

### Logo: mavi kare rozetten iki renkli beyne

Eski işaret mavi yuvarlak kare + beyaz kare çerçeve + sarı çapraz izdi ve
**kurumsal** duruyordu. Sebebi tek cümleyle: **taşıyıcı kap, işaretin
kendisinden daha baskındı** — kare çerçeve herhangi bir SaaS ikonu olabilirdi,
içindeki form hiçbir şey anlatmıyordu.

**Instagram'daki kimlikle kopukluk asıl sorundu.** Hesabın profil fotoğrafı
siyah daire + beyaz "Hafızada" + **sarı bantta "İNGİLİZCE"**, ve aynı rozet
18 gönderinin hepsinde filigran; 5.000'den fazla takipçi onu tanıyor. Yani
sarı bant zaten markanın işaretiydi, uygulamanın mavi karesi ise oraya hiç
bağlanmıyordu.

**Neden beyin.** Kategori taraması: Duolingo baykuş, Babbel konuşma balonu,
Busuu/Memrise tek harf, Mondly küre — hepsi maskot, harf ya da balon, renk
neredeyse hep yeşil/mavi. Beyin bu kategoride yok; beyin *Lumosity · Elevate ·
Peak* gibi **zihin egzersizi** uygulamalarının işareti. Normalde bu bir
kategori hatası olurdu — ama bu markanın adı **Hafızada**, vaadi hafıza
teknikleri, Instagram bio'su bile *"Hafıza Teknikleri ile Kolay İngilizce"*.
Beyin burada süs değil, **farkın kendisi**.

**Seçilen biçim:** dikey ortadan ikiye ayrılmış beyin — sol yarı lacivert,
sağ yarı sarı, ortada kenetleniyor. İki dil, tek hafıza. Dört aday (beyin+`≈`,
beyin+fosforlu iz, iki yarım beyin, beyin+balon) 160/72/**40** pikselde yan
yana konup seçildi; küçük boyda ayakta kalan tek aday buydu. Elenenlerden biri
öğreticiydi: **beynin üzerinden geçen çapraz sarı iz 40 pikselde "yasak"
işaretine dönüşüyor** — eğik çizgi evrensel olarak "hayır" demek.

**Boru hattı vektöre taşındı.** Eski kaynak 1,1 MB'lik bir PNG'ydi ve tüm
türevler ondan kırpılıyordu: 40 pikselde kenarlar dağınıktı, rengi değiştirmek
dosyayı yeniden üretmek demekti. Üretilen görsel vektöre çevrildi
(`brand/logo-isaret.svg`), renkleri marka paletine **sabitlendi** (izleyici
#1C2940/#FECC47 çıkarmıştı, #16233A/#FFD23F'e çekildi) ve bütün türevler
artık o tek dosyadan geliyor.

**İki varyant zorunlu çıktı.** Lacivert zeminde beynin lacivert yarısı
kayboluyor ve geriye yarım beyin kalıyordu; koyu zeminde o yarı krem oluyor.
Sarı her iki zeminde de aynı.

**Yazı tipi tuzağı.** Kilit yazısı Nunito 800 olmalı ama `public/fonts`
altındakiler **woff2** ve resvg woff2 okumuyor — hata da vermiyor, yazıyı
sessizce çizmiyor. Üstelik font iki alt kümeye bölünmüş: `ı` latin'de,
`İ/ğ/ş` latin-ext'te. fontTools ile ikisi 800 ağırlığında örneklenip
birleştirildi, `brand/fonts/Nunito-800.ttf` o dosya.

### Ana ekranın boşluğu: iki deneme, iki geri alma

Uzun ekranda kahraman bloğun üstünde geniş bir boşluk kalıyor. İki şey denendi,
ikisi de çıkarıldı — kayda geçsin ki tekrar denenmesin.

**Günün kancası** — hedef çubuğunun üstünde tek satır (`boat ≈ bot`), o günün
dersinden, gün içinde sabit. Çıkarıldı: hemen altındaki *"Son tanıştıkların"*
şeridi zaten aynı kancaları gösteriyor; satır o bilgiyi ikinci kez yazmaktan
başka bir şey yapmıyordu. (Önce kahraman bloğun **altındaydı** ve orada
tekrar daha da göze batıyordu; üste taşımak da kurtarmadı.)

**Marka filigranı** — işaret %5 opaklıkta, üst şeritte, kenardan kırpılmış.
Çıkarıldı: boşluğu kapatıyordu ama ekrana hiçbir şey **katmıyordu** ve
ortadayken kelime şeridinin arkasına yayılıp o bölgeyi lekeli gösteriyordu.

Çıkan ders: **o boşluk bir sorun değil, bir sonuç.** Ana ekranın işi tek karar
verdirmek; boşluk o kararın etrafındaki sessizlik. Doldurmak için konan her
şey ya bilgiyi tekrar ediyor ya da hiçbir şey söylemiyor. Bir gün oraya bir
şey girecekse, **kendi başına bir işi olan** bir şey girmeli — boşluk
doldurmak bir iş değil.

### Renk sistemi

Palet zaten genişti ama tek renk taşıyordu: `blush` hiç kullanılmıyor, her
seçili kutu aynı maviydi. Renk artık anlam taşıyor ve **iki eksen birbirine
karışmıyor**: kapsam renkli, egzersiz tipi lacivert.

Merdivenin üç bölgesi üç renk (tanıma mavi · geçiş sarı · üretim nane) ve
bunlar İlerleme'deki çubukların **aynı** renkleri — iki ekran aynı şeyi aynı
renkle söylüyor.

Kart yüzüne ve soru ekranına dokunulmadı: `spark` (kanca sarısı) başka hiçbir
yerde vurgu rengi değil. Kancanın yanına ikinci bir renk girerse kanca dikkat
çekmeyi bırakır.

---

## 2026-09-22 — İkon seti: emojiden markaya

### Emoji marka değildir

Arayüzün her yerinde emoji vardı: alt menüde `🌱 🎯 📊 ⚙️`, egzersiz
kapsamlarında `☀️ 🌙 ⏰ 🩹 🕰️`, merdivenin altı basamağında `🔗 ✅ 🔄 🔤 ✍️ 🔊`.
Tek tek bakınca sorun görünmüyordu; sorun **kimin çizdiğiydi**.

Emojiyi uygulama çizmiyor, **cihazın yazı karakteri** çiziyor. Yani aynı ekran
Android'de Noto, iOS'ta Apple Color Emoji, masaüstünde bir üçüncüsüyle
görünüyordu — üç ayrı stil, üç ayrı çizgi kalınlığı, üç ayrı palet. Hiçbiri de
logonun iki rengini taşımıyordu. Uygulamanın en çok tekrar eden görsel öğesi,
markanın hiç söz sahibi olmadığı tek öğeydi.

20 ikonluk set bunun için üretildi: lacivert çizgi + sarı vurgu, logonun
kendisiyle aynı iki renk.

### Kaynak sayfa doğrudan kullanılmadı — üç sebep

`brand/ikon-sayfasi.png` **kaynak**, `src/assets/ikonlar/` **üretim**; arada
`tools/make-ui-icons.mjs` var. Ara adımın her biri gerçek bir kusuru kapatıyor:

1. **Renk.** Model kremi `#FBF3D7`, laciverdi `#0B203A`, sarıyı `#FFCC08`
   çizdi; markanınkiler `#FFF7E4`, `#16233A`, `#FFD23F`. Yan yana konunca
   görülüyor: ikonun sarısı kancanın sarısından daha turuncu. Her piksel
   markanın **tam token değerine** yazılıyor.
2. **Ters varyant.** Seçili sekme, seçili kapsam kutusu ve dinleme düğmesi
   koyu zeminde; lacivert ikon orada kayboluyor. Ters varyantta mürekkep
   logonun kremine döner, sarı yerinde kalır.
3. **Optik boyut.** Her çizim hücresini farklı dolduruyor. Uzun kenardan
   sığdırmak yetmiyor: `harf` beş karo genişliğinde ve o yolla komşularının
   yanında küçük kalıyordu. Ölçek **√alan**'a göre veriliyor, tuval yine de
   aşılmıyor.

> Ders: üretilen varlık **kaynak**tır, ürün değil. Araya bir üretim adımı
> koymak "elle düzelt"ten ucuz: aynı kusur bir daha gelirse yine düzelir —
> ve elle kırpmak, kusuru üretimin kendisine yazmak demekti.

### İki ikon yanlış adla gelmişti

Kırpılmış dosyalar arasında `ara.png` bir **hoparlör** çizimiydi,
`dinleme.png` ise harf karoları. İkisi de yanlış yerdeydi ve sebebi yine
kırpmaydı — kaynak sayfaya bakınca hoparlörün `ses`, karoların `harf`
olduğu, `ara`nın ise hiç çıkarılmamış **büyüteç** olduğu görüldü.

Setteki adlar **ne gösterdiğine** değil **nerede kullanıldığına** göre anılıyor:
`ses` bir hoparlör çizimi ama uygulamada telaffuzun adı.

### Kırpılmış PNG'ler kaynak sanılmıştı

Depoda `brand/ikonlar/` altında 20 tane 64px'lik PNG duruyordu ve bunlar
"ikonlar" sanılıyordu. Ekranda üç ayrı kusur çıktı, üçü de aynı kökten:

- `egzersiz`in (hedef tahtası) **alt halkası düz kesikti**.
- `bugun` ve `zor`un üstünde, gövdeden boş bir satırla ayrılmış **yabancı
  çubuklar** vardı.
- `harf` (harf karoları) ile bir başka karo çizimi **neredeyse aynıydı**;
  ikisini iki ayrı ikon sanıp birini kelime listesine koymuştum.

Kök sebep: ikonlar tek tek üretilmemişti. Hepsi **tek bir sayfada**,
5×5'lik bir ızgarada birlikte çizilmişti ve o sayfadan gözle kırpılmıştı.
Dar kutular şekilleri kesiyor, komşu hücrelerden parça bulaştırıyordu —
ve beş karo genişliğindeki `harf` ikonu **ortadan ikiye bölünmüştü**. İki
"ayrı" karo ikonu aslında aynı ikonun sol ve sağ yarısıydı.

### Yeniden üretmek değil, yeniden indirmek

Kullanıcı "tekrar indirip ayarlar mısın" dedi ve doğru olan buydu: sayfa
Magnific'te duruyordu (`iGdE85Q3uK`). **Var olan bir üretimi indirmek kredi
harcamıyor**, yalnızca üretmek harcıyor — yani kredi bitmiş olması bu işi
engellemiyordu.

İndirilen sayfa 1152×928: hücre başına ~230px, eldekinin **4 katı
çözünürlük**. İçinde bir de hiç çıkarılmamış **büyüteç** varmış, artık
arama kutularında duruyor. Model dört ikonu ikişer kez çizmiş; ikizlerden
sarı vurgusu olanı alınıyor, çünkü setin kuralı "her ikonda bir sarı
vurgu" ve vurgusuz olan onu bozuyordu (`bekleyen` bu yüzden değişti).

Kırpmayı artık göz değil ölçüm yapıyor: satır izdüşümünden satır bantları,
**her satırın kendi içinde** sütun bantları. Sütunları tüm sayfadan aramak
işe yaramıyor — geniş `harf` ikonu üstteki sütun boşluklarını kapatıp
ızgarayı 5 yerine 4 sütun gösteriyor.

Bir ikon kopuk parçalardan oluşabiliyor (hoparlörün konisi ile ses dalgaları
arasında 5 piksel var), o yüzden 40 pikselden yakın bantlar birleştiriliyor;
hücreler arası boşluk 80 pikselden geniş olduğu için eşik ikisini ayırıyor.

### Krem zemin alfaya nasıl çevrildi

Sayfanın zemini krem, ikonların olması gereken yer şeffaf. Sert bir renk
anahtarı (krem → şeffaf) kenarları tırtıklı bırakırdı: çizginin kenarındaki
piksel krem ile mürekkebin **karışımı**.

Onun yerine her piksel iki karışım doğrusuna izdüşürülüyor
(zemin→mürekkep, zemin→kanca): hangi doğruya daha yakınsa rengi o, doğru
üzerindeki konumu da alfası. Yumuşak kenar korunuyor, renk tam token oluyor.

İki renk + alfa rampası 16 girdilik palete rahat sığıyor. 40 dosya
128 pikselde **114 KB** — eski 64 piksellik setten (151 KB) küçük.

### Kelime listesi kart destesi taşıyor

"Kelimeler" listesine konan karo ikonu `harf`in yarısı çıkınca yeri boşaldı.
Liste artık `kartlar` (kalpli kart destesi) taşıyor — Egzersiz'deki "Kartlar"
kutusuyla **aynı ikon**. Zorlama değil: ikisi de aynı şeyi gösteriyor,
öğrendiğin kartlar.

> Ders: "set tamam görünsün" diye boş slotu doldurmak, boş bırakmaktan kötü.
> Bir ikonun iki anlamı olması, bir kavramın ikonsuz kalmasından daha çok
> karıştırıyor — üstelik buradaki "iki ikon" hiç var olmamıştı bile.

### `dark` kartı kendi çerçevesiyle gelmişti

100 kartı yan yana dizince biri ayrıksı duruyordu: `dark`. Sebebi kırpma
değil, **çizimin kendisiydi** — model onu tuvalin ortasına, etrafında geniş
boş pay bırakan bir yuvarlak dikdörtgen içine çizmişti. İçerik 1200×896'lık
tuvalin yalnızca %62'sini kaplıyordu ve `cover` o payı olduğu gibi koruyordu.

`import-images.mjs` artık listelenen id'lerde çerçeveyi atıyor: içeriğin sınır
kutusu bulunuyor, sonra kutu 4:3'e **genişletiliyor** — kırpılmıyor. Kenarda
226 piksel pay olduğu için genişletme gerçek piksellerden geliyor; uydurma
zemin eklenmiyor, çizimden de bir şey kesilmiyor.

Liste elle tutuluyor, kural otomatik değil: kartların çoğunda zemin düz bir
renkle kenardan kenara doluyor ve orada "içerik kutusu" çizimin *kendisi*
olur — kırpmak onları yakınlaştırıp bozardı.

> Dikkat: kancası "dark ≈ **dar**" ve görsel notu "iki duvar arasında daralan
> karanlık sokak". Yani sokağın dar olması yöntemin kendisi; düzeltilen şey
> çizimin kendi çerçevesi içinde küçük kalmasıydı.

### Sette çalışmayan tek ikon: harf

`harf` artık tam ve doğru ama **beş karo genişliğinde**, yani 4:1 bir çizim.
Egzersiz kutusundaki 20 pikselde 20×5 piksele sıkışıyor ve koyu bir leke
olarak okunuyor. Rayı kesip kırpmak yeni bir kesik kenar yaratacağı için
elle düzeltilmedi; kredi gelince o hücre üç karo olarak yeniden çizilmeli.

### `ikon` alanı resim değil, AD taşıyor

`exercise.ts` merdivenin kurallarını tutuyor ve **saf** — DOM yok, varlık yok,
test edilebilir. Basamağa doğrudan resim URL'si koymak o saflığı bozardı.
Onun yerine `IkonAd` taşıyor; adın hangi dosyaya düştüğünü yalnızca
`icons.ts` biliyor.

Bu bağ **çalışma anında** kuruluyor, yani tip sistemi göremiyor: `brand/`
içinde bir dosyanın adı değişip `IKONLAR` listesi eski adda kalırsa derleme
sessizce geçer, ekranda ikon kaybolur. `icons.test.ts` tam bunu tutuyor —
her adın iki dosyası var mı, ve üretilen her dosya listede mi.

### Paketin yarısı base64'e gömülüyordu

İlk derlemede 40 ikonun 17'si dosya, 23'ü **base64 olarak paketin içinde**
çıktı. Sebep Vite'ın varsayılan 4 KB sınırı: set tam ortasına düşüyor. İki
sonucu vardı — ana paket ~100 KB'lik base64 ile şişiyor ve *aynı setin*
ikonları birbirinden farklı davranıyordu.

`assetsInlineLimit` bir işlevle daraltıldı: `/assets/ikonlar/` altındakiler
hiç gömülmüyor. Uygulama zaten çevrimdışı, servis çalışanı `**/*.png`'yi
ön-belliyor — dosya olmaları hiçbir şey kaybettirmiyor, ana paket 573 KB'den
476 KB'ye indi.

> Tuzak: `assetsInlineLimit` işlevi `true` dönerse **zorla gömer**. İlk
> yazılışta yüklem ters kurulmuştu ve kart görselleri o dala düşüp ana paketi
> 2,3 MB yapmıştı. Doğrusu: `false` = gömme, `undefined` = her zamanki sınır.

### Sette olmayan üç ikon

`🔥` (seri), `❄️` (seri koruma) ve `🎉` (set finali) hâlâ emoji — setin bu üçü
için çizimi yok ve üretim kredisi bitti. Elle çizilen, setin çizgi kalınlığını
tutturamayan bir alev koymaktansa tanınır bir emoji bırakmak daha az kötü.
Kredi gelince üretilecek ilk üç ikon bunlar.

`✓`, `←`, `›` ise **tipografik** ve öyle kalmalı: onlar ikon değil, işaret.

### Bildirim ikonu: örnek değer üretimde kalmış

`capacitor.config.json` Capacitor'un **belgelerindeki örnek değeri**
taşıyordu: `smallIcon: "ic_stat_icon_config_sample"`. Eklenti böyle bir
drawable göndermiyor (`@capacitor/local-notifications` içinde yalnızca
`ic_transparent.xml` var), yani ad hiçbir şeye çözülmüyor ve Android
uygulama simgesine düşüyordu — durum çubuğunda **beyaz bir leke**.

Günlük hatırlatma gerçekten gönderildiği için (Ayarlar'daki o satır, APK'da)
bu görünen bir kusurdu.

**Neden logo kullanılamadı.** Durum çubuğu ikonu bir ALFA MASKESİDİR: Android
bütün opak pikselleri beyaza boyar, renk atılır. Logonun dolu beyin formu
böyle olunca 24 pikselde tanınmaz bir lekeye dönüşüyor — denendi, görüldü.

**Çözüm ikon setinden geldi.** Setteki çizimler *çizgi* çizimi; içleri şeffaf
olduğu için siluete çevrilince yapılarını koruyorlar. `ogren` (filiz) seçildi:
zaten "Öğren" sekmesinin sembolü, yani bildirim uygulamanın kendi diliyle
"öğrenme vakti" diyor. 24 pikselde okunuyor.

`iconColor` da değişti: `#16233A` → `#4F92F6`. Bildirim gölgesinde küçük ikon
bu renkle boyanıyor; koyu lacivert, koyu temadaki gölgede kayboluyordu.
Marka mavisi hem açık hem koyu gölgede okunuyor.

**Yerleştirme ayrı bir adım.** `android/` depoda tutulmuyor, her seferinde
`cap add android` ile üretiliyor; `@capacitor/assets` ise launcher ve açılış
ekranını üretiyor, bildirim ikonunu **üretmiyor**. Bu yüzden
`npm run icons:bildirim` `cap add android` SONRASINDA çalıştırılmalı —
tıpkı build.gradle'daki `buildDirectory` bloğu gibi.

> Betik çalıştırılmazsa davranış bugünküyle aynı kalır (ad çözülmez,
> uygulama simgesine düşer), yani unutmak bir gerileme yaratmıyor —
> sadece düzelme olmuyor.

---

## 2026-09-22 — Ders içinde ritim: geçiş anı

### İstek kutlamaydı, çıkan şey kutlama olmadı

İstek şuydu: *"her aşama bittikten sonra kutlama olsun, tebrikler bitirdiniz
tarzı"*. Altında gerçek bir kusur vardı — ders **uzun bir düz akış**. Beş
kelime × altı basamak = otuz soru, arada hiçbir kapanış hissi yok.

Ama kutlama yanlış araçtı, üç sebeple:

1. **Ödül enflasyonu.** Bu üründe kutlanacak iki an zaten var ve ikisi de
   nadir: ders sonu (`SessionDone`) ve setin bitmesi (`SetFinale` — dosyanın
   kendi yorumunda "bir kez yaşanan an" diye geçiyor). Her aşamaya tebrik
   koymak o ikisini düzleştirir.
2. **Akış maliyeti.** Bu ürünün en büyük kazancı üç düğmeyi tek "Başla"ya
   indirmekti. Aşama başına kutlama, her aşamanın arasına bir duraklama
   koyar.
3. **Yanlış şeyi kutlamak.** 1-2. basamakta kanca ekranda duruyor —
   `olculebilir()` bu yüzden orada `false` döndürüyor. Oradaki doğru
   "kanca tuttu" demiyor. Katılımı ödüllendirmek, "beyan yerine ölçüm"
   ilkesinin tam tersi.

Onun yerine **geçiş anı**: ne kapandı, kaç doğru, ne açılıyor. Tebrik dili
yok, konfeti yok, sayı gerçek.

### Kaç tane olacağı zaten belliydi

İlk öneri "bölüm araları" idi (2 geçiş) ama kodu okuyunca görüldü ki öğrenme
testi merdivenin **altı basamağını da** sırayla koşuyor
(`ADIMLAR.flatMap(...)`) — yani kullanıcının tarif ettiği aşamalar gerçekten
var. Dosyanın tepesindeki açıklama hâlâ "merdivenin 1-2. basamağı" diyordu,
bayat kalmış; düzeltildi.

Altı geçiş fazlaydı, ikisi azdı. Doğru sayı **üçtü** — çünkü merdivenin üç
bölgesi zaten iki ekranda yaşıyordu: Egzersiz'de basamak kutularının rengi
(mavi/sarı/nane), İlerleme'de "Neler yapabildin" çubukları. Geçiş anı yeni
bir kavram icat etmiyor, var olanı tekrar ediyor:

| Basamak | Renk | Geçişte |
|---|---|---|
| 1–2 | mavi | **Tanıdın** → "Şimdi kanca ekrandan kalkıyor" |
| 3–4 | sarı | **Hatırladın** → "Şimdi kelimeyi baştan sen yazacaksın" |
| 5–6 | nane | **Ürettin** |

Başlıklar **geçmiş zaman**: bölge bittiğinde gösteriliyor, yani az önce
yapılan şey. "Tanıma" değil "Tanıdın".

### Üç bölge artık tek kaynakta

`BOLGELER` + `bolgelereBol()` `exercise.ts` içinde — modül saf kalıyor, ikon
ve renk **ad** olarak taşınıyor (`ADIM`'ın `ikon` alanıyla aynı desen).
Egzersiz ve İlerleme ekranları bir gün buradan beslenebilir.

### Runner'a dokunulmadı

Motor bir basamağın bittiğini dışarı vermiyor. Ona olay eklemek yerine
öğrenme testi **bölge bölge koşturuluyor**: her bölge kendi `Runner`'ını
alıyor, `onDone` zaten aradığımız sınır. Motorun sözleşmesi değişmedi.

Son bölgenin geçişi aynı zamanda bölümün geçişi — üst üste iki ekran
çıkmasın diye `bolumGecisi('ogrenme')` bilerek `null` dönüyor. Son bölümün
ardından geçiş anı hiç gösterilmiyor: orada `SessionDone` var ve asıl
kutlama o.

### Ertelenen: hesap

Aynı turda "kullanıcı oluşturma mantıklı mı" diye soruldu. Cevap **hayır,
bu aşamada değil** — gerekçesi "Sırada" listesindekiyle aynı: yayın → D1/D7
→ sonra karar. Kayıt duvarı "haa" anından önce konursa hesabın kurtardığından
fazlasını kapıda kaybettirir.

İstenen şeyin özü hesap değilmiş: *"kendi hesabı gibi görsün, yedeği yine
cihaza alsın, ismini kendi seçsin"*. Bu **yerel profil** demek ve sunucusuz
yapılabilir; ileride bulut gelirse bu profil çapa olur. Ayrı bir tura bırakıldı.

> Dikkat: yerel profil "kaç kişi kullanıyor" sorusunu ÇÖZMÜYOR. Cihazda duran
> bir isim kimseye ulaşmaz; sayım ayrı bir iş ve tek yolu anonim bir ping
> (ya da APK Play'e girerse Play Console).

---

## 2026-09-22 — Yerel profil, avatarlar ve çerçeveler

### Kredi bitmemişti

Bu turun başında "Magnific kredisi bitti" varsayımıyla üç iş ertelenmişti:
beş karolu `harf` ikonu, `🔥`/`❄️`/`🎉` emojileri ve çerçeve fikri.
Bakiye kontrol edilince **192.535 kredi** çıktı (planın 216.000'inin
23.465'i harcanmış). Erteleme gereksizmiş.

> Ders: "kredi yok" bir varsayımdı, bir ölçüm değil. Maliyeti olan bir
> karar vermeden önce bakılacak bir sayı varsa bakılır.

### Hesap değil, PROFİL

İstek "kullanıcı oluşturma" diye başladı, konuşunca özü çıktı: *"kendi
hesabı gibi görsün, yedeği yine cihaza alsın, ismini kendi seçsin"*.
Yani istenen şey hesap değil, **kimlik hissi**.

Kurulan şey tamamen yerel: e-posta yok, şifre yok, giriş yok, sunucu yok.
Uygulama içinde her yerde "profil" denir — "hesap" denirse insanlar
verilerinin bulutta olduğunu sanıp yedek almayı bırakır ve veri kaybı
**artar**.

**Profil kendiliğinden oluşur.** İlk açılışta ad ve avatar üretilir
(`profilSagla`), kullanıcıya "adın ne" diye sorulmaz. Kayıt duvarı yeni
bir uygulamanın en pahalı ekranıdır ve "haa" anından önce konursa
kazandırdığından fazlasını kapıda kaybettirir. İsteyen Ayarlar'dan
değiştirir, istemeyen hiç fark etmez.

**Ad ile yüz aynı yerden geliyor.** Otomatik ad sıfat + hayvan
("Meraklı Tilki") ve avatar da o hayvan. Kullanıcı hiçbir şey yapmadan
kendine ait bir şeye bakıyor. `HAYVANLAR` listesi ile avatar klasörü
ayrışırsa profil adsız bir yüze düşer — test ikisini karşılaştırıyor.

### İleride bulut istenirse ne işe yarar

Soru buydu ve cevabı net: **ad ve fotoğraf değil, `id` işe yarar.**

`Profil.id` rastgele, kalıcı, görünmez bir kimlik. Ad kimlik değildir —
iki kişi de "Meraklı Tilki" olabilir, kullanıcı adını her gün
değiştirebilir. Bu alan olmadan bulut senkronu geldiğinde *"bu aynı
kişinin yeniden kurulumu mu, yoksa başka biri mi"* sorusu cevapsız kalır
ve herkes sıfırdan başlar. Üretildiği an dışında hiç değişmiyor,
kullanıcıya hiç gösterilmiyor, hiçbir yere gönderilmiyor — ama **yedeğe
giriyor**, yani cihaz değiştiren kişi kimliğini de taşıyor.

`olusturuldu` ikinci yarısı: iki cihaz birleşirse hangisinin eski olduğu
oradan bilinir.

> Yine de: yerel profil **"kaç kişi kullanıyor"u çözmüyor.** Cihazda duran
> bir isim kimseye ulaşmaz. Sayım ayrı bir iş; tek yolu anonim bir ping
> (aynı `id` kullanılabilir) ya da APK Play'e girerse Play Console.

**Fotoğraf ayrı tutuldu.** `Avatar` birleşim tipinde `foto` ayrı bir dal:
bulut senkronu gelirse hayvan/ikon seçimi zararsızca taşınır ama fotoğraf
**kişisel veridir** ve ayrı bir onay ister.

### Çerçeveler satılmıyor, kazanılıyor

İstek "oyunlardaki premium çerçeveler, hatta bazen satılıyor" idi. Altı
çerçeve üretildi (halka, halat, taşlı, defne, güneş, kraliyet) ama
satılmıyorlar: **gerçek ilerlemeyle** açılıyorlar — 10/25/50 kelime,
7 günlük seri, seti bitirmek. Şart "uygulamayı 3 gün aç" gibi bir
katılım ölçüsü değil, iş ölçüsü; bu üründe ödül yapılan şey için verilir.

Hak edilmemiş çerçeve **okurken** düzeltiliyor (`gecerliCerceve`): yedek
başka cihazdan gelirse ya da ilerleme sıfırlanırsa profil varsayılana
düşer. Kayda dokunulmuyor — koşul yeniden sağlanırsa çerçeve geri gelir.

### Çerçevenin deliği ölçülüyor — bu işin can alıcı yeri

Altı çerçeve aynı sayfada çizildi ama birbirinin aynı değil: defnenin
yaprakları dışa taşıyor, dikenli taç çok daha geniş, kraliyetin tepesinde
taç var. Hepsini aynı **dış** kutuya oturtmak işe yaramaz — o zaman iç
delikler farklı büyüklükte olur ve avatar kimi çerçevede taşar, kiminde
ortada küçücük kalır.

Hizalama bu yüzden dışarıdan değil **içeriden**: her çerçevenin deliği
flood fill ile bulunuyor (merkez + yarıçap), sonra çizim o delik sabit
bir orana gelecek şekilde ölçekleniyor ve delik merkezi tuval merkezine
oturtuluyor. Kutu merkezi kullanılamazdı: taç yüzünden çizim simetrik
değil, delik kutunun ortasında durmuyor.

Oran da elle yazılmıyor. En geniş çerçeve (dikenli taç) deliğin 1,67 katı
olduğu için delik ancak 0,58 olabiliyor; üretim bunu hesaplayıp
`olcu.json`'a yazıyor, `Avatar` bileşeni oradan okuyor. İki yerde tutulan
bir sayı, çerçeve seti değişince avatarın sessizce kayması demekti.

### Çerçeveler madeni kademeye döndü

İlk set altı ayrı süslemeydi (halka, defne, taşlı, dikenli, halat,
kraliyet) ve hepsi lacivert + sarıydı. Ekranda görülünce eksik olan şey
belli oldu: **hangisinin daha değerli olduğu anlaşılmıyordu.** Altı farklı
şekil, altı eşit görünüm — sıra ancak altındaki yazı okunarak biliniyordu.

Son dördü madeni kademeye çevrildi: **bakır → gümüş → altın → platin**.
Kademe artık renkten okunuyor. İlk ikisi markanın kendi dilinde kaldı —
başlangıç çerçevesinin arayüzün geri kalanıyla aynı dilde olması doğru.

Bu, "düz dolgu, gradyan yok" kuralının bilerek delindiği tek yer: bunlar
arayüz ikonu değil, **kazanılan nesneler**. Üretim tarafında da ayrı bir yol
gerekti — `boya()` her pikseli iki karışım doğrusundan birine indirgiyor,
madeni geçişler onlarca ton taşıyor. `renkliKes()` alfayı zeminden
uzaklıkla veriyor ve rengi karışımdan geri çözüyor
(`F = (P − (1−a)·BG) / a`), yoksa yarı saydam kenarlarda krem bir hale
kalıyordu.

### Seri kırılınca çerçeve geri alınıyordu

Çerçeve kilidi `streakCount`'a, yani **mevcut** seriye bakıyordu. Yani 7
günlük seriyle Gümüş'ü açan biri bir gün kaçırınca çerçeveyi kaybediyordu.

Bu bir ceza ve serinin kendi kuralıyla çelişiyor: *"ödül var, ceza yok —
kırılınca suçlayıcı bildirim gelmez"*. Kazanılmış bir nişanı geri almak,
suçlayıcı bildirimden daha ağır.

`AppState.bestStreak` eklendi: yalnızca büyüyen bir sayı, her seans
sonunda `max` ile güncelleniyor. Kilitler ona bakıyor. Eski kayıtlarda
alan yok, `getState` onu mevcut seriyle dolduruyor — geçmişteki daha uzun
bir seri bilinmiyor ama kullanıcıyı bugün sahip olduğundan geride
göstermek yanlış olurdu.

> Ders: "kazanıldı" ile "şu an geçerli" ayrı şeyler. Bir rozet ikincisine
> bağlanırsa rozet değil, kira olur.

### Seçim halkası resimden büyüktü — iki ayrı sebep

Hayvan seçme ızgarasında seçili olanın etrafındaki halka resimden belirgin
biçimde genişti, bozukluk gibi duruyordu. İki sebebi vardı ve ilki
düzeltilince ikincisi ortaya çıktı.

**Birincisi:** `Avatar` sabit piksel ölçüsüyle çiziliyordu (68px) ama düğme
ızgara hücresi kadar genişti; halka düğmeyi sarıyor, resim içeride küçük
kalıyordu. `w-full` sınıfı işe yaramıyordu çünkü satır içi `style` onu
eziyor. `boyut="tam"` eklendi: sabit piksel yerine kapsayıcıyı dolduruyor,
iç çember de yüzdeyle veriliyor.

**İkincisi — asıl inatçı olan:** `Avatar`'ın kökü `inline-grid`'di. Satır
içi bir öğenin altında **taban çizgisi boşluğu** kalıyor, yani kapsayıcı
düğme resimden birkaç piksel uzun oluyor ve halka bir daire değil hafif
oval, resimden büyük bir şekil olarak çiziliyordu. `grid`'e (blok seviyesi)
çevrilince boşluk kayboldu: düğme 61,6×61,6, resim 61,6×61,6.

Halka kalınlığı da 3px'ten 2px'e indi.

> Ders: "ölçüyü büyüttüm, hâlâ oturmuyor" dendiğinde ölçü değil YERLEŞİM
> modeline bakılmalı. Tarayıcıda görülen boşluğun kaynağı çoğu zaman
> yazılan bir sayı değil, öğenin satır içi mi blok mu olduğudur.

### Ana ekranda iki bölüm yüzeysizdi

"Bugünün hedefi" çubuğu ve "Son tanıştıkların" cipleri sayfanın zemininde,
kartların arasında **yüzer halde** duruyordu. Ekrandaki her şey bir yüzeyin
üzerindeyken tek başına duran o iki satır eksik görünüyordu — bu uygulamanın
dili kart: *"beyaz, yuvarlak, yumuşak gölgeli bir nesne"*.

İkisi de karta alındı. İki küçük ama gerekli ayrıntı:

- İlerleme çubuğunun zemini `white/70`'ten `sunken`'a döndü — beyaz kartın
  üzerinde beyaz çubuk görünmüyor.
- Kanca çipleri de `white`'tan `sunken`'a; aynı sebep.

"Son tanıştıkların" yanındaki **"12 kelime" sayacı kaldırıldı.** O bölüm bir
ölçüm değil, son öğrenilenlere bakma yeri; sayı zaten hemen üstteki hedefte
ve İlerleme sekmesinde duruyor. İki yerde duran sayı, üçüncü yerde gürültü.

### Geri alınan: ikon avatarları

Avatar olarak marka ikonu + renkli zemin de seçilebiliyordu (23 × 6 = 138
kombinasyon). Ekranda görülünce kalktı: **hayvan portrelerinin yanında
sönük duruyordu.** Çizilmiş, ifadeli, renkli dokuz yüzün yanına iki renkli
bir arayüz ikonu koymak, ikisini de zayıflatıyor — biri profil resmi gibi
durmuyor, diğeri de artık "tek seçenek" olmanın netliğini kaybediyor.

Seçenek sayısı düştü ama seçim kolaylaştı: hayvan ya da kendi fotoğrafın.

Tip birleşiminden de çıkarıldı, yani artık üretilemez. Eski bir kayıtta
kalmış olabilir diye `profilDuzelt` okurken onu hayvana çeviriyor —
tercihen **adın kendi hayvanına** ("Şen Baykuş" → baykuş).

> Ders: bir seçenek eklemek bedava değil. Yanına konduğu şeyi de
> değiştiriyor.

### Emojiler bitti

`seri`, `koruma`, `kutlama` ikinci ikon sayfasıyla geldi; `🔥 ❄️ 🎉`
kalktı. Arayüzde artık `✓`, `←`, `›` dışında emoji yok — o üçü de
tipografik işaret, ikon değil.

İkinci sayfanın ilk denemesi **dolu siluet** olarak geldi ve setin çizgi
diliyle örtüşmedi. Atılmadı, stil açıkça tarif edilip bir kez yeniden
üretildi: *"bunlar KONTUR ikonları, içi boş, dolu glif değil"*.

---

## 2026-09-22 — "Bunu biliyorum" ve kancanın bedeli

### İstek kelime seçtirmekti, çıkan şey o olmadı

İstek şuydu: ilk derste kullanıcı kendi kelimelerini seçsin, bir de
"rastgele seç" düğmesi olsun. İkisi de yapılmadı, sebepleriyle:

**Rastgele** mevcut sırayı bozar. Sıra rastgele değil, tasarlanmış:
sıklık sırası + ilk beş kartta zayıf kanca yok (`far ≈ far` gibi kartlar
yöntemin ne yaptığını göstermiyor, bilerek geriye itilmişler). Rastgelelik
özgürlük değil; iyi bir sıralamayı kötüsüyle değiştirmek.

**İlk derste seçtirmek** üç sebeple en kötü an: (1) kullanıcının karar
verecek bilgisi yok — kelimeleri bilmediği için buradalar, (2) ilk beş
kart vitrin, kendi seçerse ilk izlenimi "bu zaten aynı kelime" olabilir,
(3) "tek akış, tek karar" kazancını en kırılgan noktada harcar.

Ama altındaki ihtiyaç gerçekti. İnsanların kelime seçmek istemesinin
sebebi genelde *"bunu zaten biliyorum, boşa çalışmayayım"*dır — bu
**planlama değil tepki**, ve tepki çok daha ucuz.

### Kayma, kararın kilit taşı

"Biliyorum" denince yerine sıradaki kelime kayıyor. Alternatif ders
kısalmasıydı ve o günlük hedefi **yalancı** yapardı: "5/5 kelime" derken
aslında 4 öğrenilmiş olurdu. Hedefin anlamı korunması gereken şeydi.

Kaymanın şartı: atlanan kelime **günlük sayacı yememeli**. `introduced:
false` bunu kendiliğinden sağlıyor.

### `introduced: false` bir numara değil, doğru olan

Kelime uygulamada öğrenilmedi: kanca gösterilmedi, soru sorulmadı, hiçbir
şey ölçülmedi. Onu "öğrenilmiş" saymak veriyi kirletirdi.

Yan faydası büyük: `introduced` süzen **her yer** onu kendiliğinden eliyor —
puanlama, set bitişi, günlük sayaç, kapsamlar, paylaşım panosu. Elle
elenmesi gereken yalnızca iki yer kaldı (`nextBatch` ve `dueQueue`) ve
ikisi de açıkça yazıldı.

> Ders: doğru veri modelini seçmek, yirmi yerde "bunu da ele" yazmaktan
> ucuz. Bayrak eklemeden önce var olan alanın ne anlattığına bakılmalı.

### Kancaya basmanın bedeli — sanılandan azmış

"Kancaya basınca olumsuz etkisi olmasın" istendi. Koda bakınca çıkan:
zaten neredeyse yok.

| | |
|---|---|
| Başarı yüzdesi | doğru sayılıyor, `ipucu` süzülmüyor |
| FSRS zamanlaması | `Rating.Good`, aralık normal uzuyor |
| "Neler yapabildin" | o cevap sayılmıyor ama sonradan kancasız yapınca sayılıyor |
| `unaidedOk` / `hookRevealCount` | yalnızca geliştirme paneline gidiyor |
| **Merdiven** | **yerinde kalıyor** — tek gerçek etki |

Merdiven ilerlemesi bilerek engelli: merdivenin tek işi *"artık kancasız
yapabiliyor musun"* sorusuna cevap vermek. Kancayla ilerletirsek yeteneği
değil katılımı ölçer ve kullanıcı 6. basamakta kanca yokken çuvallar.

**Eksik olan ceza değil, geri bildirimdi.** Kancayla doğru bilince ekranda
hiçbir şey olmuyordu: "Doğru" yazıyor, merdiven kımıldamıyor, sebebi
söylenmiyor — bu cezalandırılmış gibi hissettiriyor. Tek satır eklendi:
*"kancayla bildin · bir dahakine kancasız dene"*. Puanlamaya dokunulmadı.

### Kenarda duran kusur

`unaidedOk` ilk ölçülebilir cevapta **bir kez** yazılıp bir daha
güncellenmiyor; tek bir erken an kalıcı damga bırakıyor. Kullanıcıya zararı
yok (yalnızca geliştirme paneli) ama ölçüm olarak zayıf. Bilerek bu turda
dokunulmadı.

---

## 2026-09-22 — Kullanım ölçümü (kendi Supabase tablomuz)

### Bu karar "veri toplamıyoruz" sözünü bitiriyor

Uygulamanın en net özelliklerinden biriydi ve Play'in Veri Güvenliği
formunu "hiçbir veri toplanmıyor" diye doldurmayı planlıyorduk. Artık
öyle diyemeyiz.

O yüzden kodla **birlikte** yasal metinler de yazıldı. Play'de asıl
ret/kaldırma sebebi analitik kullanmak değil, **beyan uyuşmazlığıdır**.

### Önce Firebase kuruldu, sonra Supabase'e geçildi

Bir tur Firebase Analytics kurulu kaldı. Sonra Supabase hesabının zaten
açılmış olduğu ortaya çıktı — ve ikisinin **aynı işi yapmadığı** yanlış
anlaşılmıştı. Karşılaştırma:

| | Firebase | Supabase |
|---|---|---|
| Panolar | Hazır (retention, huni) | Yok — SQL yazılır |
| Veri kimde | Google'da | Bizde |
| Paket | ~45 KB ayrı parça | `fetch` ile **0 KB** |
| KVKK | Google'a aktarım ayrıca anlatılır | Tek işleyen, barındırma |

Asıl soru *"kaç kişi kullanıyor, geri geliyorlar mı"* ve Supabase buna
fazlasıyla yetiyor. Firebase'in fazlası (hazır panolar, huni, A/B) bu
aşamada gerekmiyor — 0 kullanıcıda değil, 1.000'de gerekir.

Geçiş ucuzdu çünkü `analitik.ts` baştan **sınır** olarak yazılmıştı:
uygulamanın geri kalanı yalnızca `olay()` çağırıyor, arka ucu tanımıyor.
Değişen tek dosya o oldu. Toplam JS 553 → 509 KB.

> Ders: dış bir servisi doğrudan çağrı noktalarına serpiştirmek ucuz
> görünür; bir sınır dosyası yazmak, fikir değiştirince bedava çıkar.

### SDK yok

`@supabase/supabase-js` ~40 KB getirir ve karşılığında auth, realtime,
storage verir — hiçbirini kullanmıyoruz. Tek ihtiyacımız bir INSERT;
PostgREST düz bir HTTP ucu, `fetch` yetiyor.

### Kuyruk: çevrimdışı çalışan bir uygulamada şart

Olaylar `localStorage`'da biriktirilip 5 saniyede bir toplu gönderiliyor.
Gönderim başarısız olursa kayıtlar **kuyrukta kalıyor** — uygulama
çevrimdışı çalışabildiği için "gönderemedim, attım" ölçümün yarısını yok
ederdi. Kuyruk 200 kayıtla sınırlı; sayfa gizlenirken `keepalive` ile
boşaltılıyor.

Kalıcı hatada (4xx — şema uyumsuzluğu gibi) kuyruk temizleniyor, yoksa
sonsuza kadar aynı hatayı tekrarlardı.

### Supabase kurulumu

Şema artık **panelde değil, depoda**:
`supabase/migrations/20260922000000_olaylar.sql`.

Bir süre bu SQL burada, bu dosyada duruyordu ve SQL Editor'e elle
yapıştırılıyordu. Böyle olunca "üretimdeki tablo hangi halde" sorusunun
cevabı hiçbir yerde yazmıyordu. Artık `supabase db push` uyguluyor ve
değişiklikler yeni bir migration dosyası olarak birikiyor.

Migration'ın kendisi neden öyle yazıldığını anlatıyor; buraya
tekrarlanmayacak kadar yorumlu. Üç karar özetle:

- **`ad` sütununda enum/check yok.** Kısıtlasaydık, kodda yeni bir olay
  eklenip migration unutulduğunda sunucu 4xx döner, istemci de 4xx'i
  "kalıcı hata" sayıp kayıtları atardı — sessiz ve geri dönülmez veri
  kaybı. Yazım hatasını zaten `type Olay` yakalıyor.
- **RLS yalnızca INSERT.** `anon` anahtarı gizli değil, APK'dan
  çıkarılabilir. Güvenliği sağlayan şey anahtarın saklanması değil, bu
  politika: kimse yazılanı geri okuyamaz, güncelleyemez, silemez.
- **`olustu` istemciden, `alindi` sunucudan.** Cihaz saati yanlış
  olabilir; ikisinin farkı saat kaymasını gösteriyor.

#### Saklama süresi — artık bağlı

`public/gizlilik.html` 5. maddede kullanım olaylarının **en fazla 24 ay**
saklanacağı yazıyor. Bir süre bunu yapan hiçbir şey yoktu: metin söz
veriyor, kod tutmuyordu.

`pg_cron` ile bağlandı (`20260922000100_olaylar_saklama_zamanlamasi.sql`):
her ayın 1'i 04:00 UTC'de `bakim.olaylari_temizle(24)` çalışıyor. Ayrı
migration dosyası, çünkü `pg_cron` her projede açık değil — tablo her
koşulda kurulsun, zamanlama takılırsa yalnızca kendisi takılsın.

Fonksiyon `ay = 0` ile çağrılıp gerçekten sildiği doğrulandı.

#### Kurulum yapıldı — ve iki hata çıktı

Şema 22 Eylül 2026'da uygulandı (Supabase MCP üzerinden, `apply_migration`).
İkisi de ancak gerçekten çalıştırınca ortaya çıkan iki hata vardı:

**1. İndeks hiç çalışmıyormuş.** `(kimlik, (olustu::date))` yazılıydı,
Postgres reddetti: *"functions in index expression must be marked
IMMUTABLE"*. `timestamptz → date` çevirimi sunucunun TimeZone ayarına
bağlı. Bu SQL aylardır NOTLAR'da duruyordu, demek ki **hiç
çalıştırılmamış** — panele elle yapıştırma yöntemiyle de aynı hatayı
alacaktık. Şemayı migration'a taşımanın karşılığını ilk gün verdi.
Düzeltme: düz `(kimlik, olustu)`.

**2. Ölçüm sorguları yanlış günü sayıyormuş.** Aynı `olustu::date`
sorgularda çalışıyor (STABLE yeterli) ama **UTC'ye göre** gün kesiyor.
Türkiye UTC+3; gece 00:00–03:00 arası ders yapan biri bir önceki güne
düşüyordu. Hem günlük aktif kullanıcıyı hem D1/D7'yi kaydıran sessiz bir
hata. Düzeltildi: `at time zone 'Europe/Istanbul'`.

#### RLS iddia ettiğini yapıyor mu — ölçüldü

"Yalnızca INSERT" bir niyet beyanı olarak kalmasın diye `anon` rolüyle ve
gerçek HTTP ucuyla denendi:

| Deneme | Sonuç |
|---|---|
| INSERT | 201 — yazdı |
| SELECT | `[]` — 0 satır |
| DELETE | HTTP 204 döndü ama **0 satır silindi** |
| UPDATE | 0 satır |
| `bakim.olaylari_temizle()` RPC | 404 / permission denied |

DELETE'in 204 dönmesi ilk bakışta korkutucu: PostgREST politika olmadığı
için 0 satır etkileyip yine de "başarılı" diyor. Satır sayısı kontrol
edildi, hiçbir şey silinmemişti.

Uçtan uca da denendi: uygulama başsız tarayıcıda açıldı, `uygulama_acildi`
olayı kuyruğa girdi, 5 sn sonra POST 201 aldı, kuyruk boşaldı ve satır
tabloya düştü. Giden tek kimlik rastgele UUID; isim, fotoğraf, cevap,
konum yok. `alindi - olustu = 5 sn` — toplu gönderim penceresinin kendisi.

#### Fonksiyon neden `public` dışında

PostgREST yalnızca `public` şemasını dışa açıyor. `olaylari_temizle`
orada olsaydı, `security definer` bir silme fonksiyonu anon anahtarıyla
RPC olarak çağrılabilirdi — yani herkes ölçümü süpürebilirdi. O yüzden
`bakim` şemasında ve `anon`dan yetkisi alınmış durumda.

### Ölçüm sorguları

**Gün sınırı UTC'de değil, Türkiye saatinde.** Sorguların ilk hali düz
`olustu::date` yazıyordu; o, sunucunun TimeZone ayarına (Supabase'de UTC)
göre gün kesiyor. Türkiye UTC+3 olduğu için gece 00:00–03:00 arasında ders
yapan biri **bir önceki güne** sayılırdı — hem günlük aktif kullanıcıyı
hem D1/D7'yi sessizce kaydıran bir hata. Onun yerine açıkça
`at time zone 'Europe/Istanbul'`.

```sql
-- Günlük tekil kullanıcı
select (olustu at time zone 'Europe/Istanbul')::date gun,
       count(distinct kimlik) kisi
from olaylar where ad = 'uygulama_acildi'
group by 1 order by 1 desc;

-- D1 / D7: ilk günden sonra geri gelen oranı
with olay as (
  select kimlik, (olustu at time zone 'Europe/Istanbul')::date gun
  from olaylar
),
ilk as (select kimlik, min(gun) g0 from olay group by 1)
select
  count(*) filter (where var1)::float / nullif(count(*), 0) d1,
  count(*) filter (where var7)::float / nullif(count(*), 0) d7
from (
  select i.kimlik,
    exists (select 1 from olay o where o.kimlik = i.kimlik and o.gun = i.g0 + 1) var1,
    exists (select 1 from olay o where o.kimlik = i.kimlik and o.gun = i.g0 + 7) var7
  from ilk i
  where i.g0 < (now() at time zone 'Europe/Istanbul')::date - 7
) t;
```

`nullif(count(*), 0)` da sonradan eklendi: henüz 7 günü dolmuş kimse
yokken payda sıfır oluyor ve sorgu bölme hatasıyla patlıyordu. Yayının
ilk haftasında tam olarak bu durumda olacağız.

### Üç kural (değişmedi)

1. **Yapılandırma yoksa sessizce kapalı.** Adres ve anahtar
   `VITE_SUPABASE_*` ortam değişkeninden; yoksa hiçbir şey gönderilmiyor
   ve Ayarlar'daki anahtar bile görünmüyor.
2. **Kullanıcı kapatabilir.** Varsayılan açık ama ilk açılışta izin
   diyaloğu **sorulmuyor**: karşılama akışı bu ürünün en korunan yeri.
3. **Kişisel veri gönderilmiyor.** Tek kimlik `Profil.id`.

### Olay adları sabit liste

`type Olay` bir birleşim tipi, serbest metin değil. Serbest olsaydı bir
gün `ders_bitti`, başka gün `dersBitti` yazılır ve tabloda iki ayrı olay
birikirdi. Yazım hatası artık derlemede yakalanıyor.

### Sürüm tek kaynaktan

Ayarlar'da elle `"0.1.0"` yazılıydı ve paketin sürümüyle ayrışabilirdi.
Artık `package.json`'dan derleme sabiti olarak geliyor (`__APP_VERSION__`)
— hem ekranda hem ölçüm kayıtlarında aynı sayı.

### Play Veri Güvenliği formu için cevaplar

Uygulama veri **topluyor** (artık "hayır" denemez). Beyan edilecekler:

| Kategori | Ne | Amaç |
|---|---|---|
| Uygulama etkinliği | uygulama içi olaylar | Analiz |
| Cihaz veya diğer kimlikler | uygulamanın ürettiği rastgele numara | Analiz |

Konum **beyan edilmez** — Firebase'den farklı olarak toplamıyoruz. Hepsi
için: aktarım şifreli · kullanıcı silme talep edebilir · veriler
satılmıyor · reklam yok.

### Android tarafı

Firebase kaldırılınca `google-services.json` gereği de kalktı. Supabase
düz HTTPS olduğu için native tarafta **hiçbir kurulum gerekmiyor**.

---

## Ortam

`/Volumes/TwinMOS` **exFAT**. macOS her dosyanın yanına `._` gölgesi bırakıyor;
git bunları `.git/objects` içinde gerçek pack sanıp `non-monotonic index`
hatası veriyor, vitest de test dosyası sanıp parse hatası veriyor. `.gitignore`
ve vitest `exclude` ile kapatıldı. Yine de çarparsa: `find . -name '._*' -delete`.

---

## 2026-09-22 — Yedekleme buluta değil, kullanıcının kendi Drive'ına

### Fikir büyük okundu, küçüğü doğruydu

İstek "Supabase + Google hesabıyla bulut senkronizasyonu" diye geldi ve
ben bunu tam bir hesap sistemi olarak okudum: kullanıcı tablosu, misafir→
hesap göçü, iki cihaz arası çakışma çözümü, satır bazında "son yazan
kazanır". Buna göre beş başlıklı bir risk listesi çıkardım.

Kastedilen o değilmiş. İstenen şey WhatsApp'taki gibi: **Ayarlar'dan
"Yedekle" deyip Google hesabını seçmek, yedek kullanıcının kendi
Drive'ına gitmek.** Kayıt yok, hesap yok, sürekli senkron yok.

Fark küçük görünüyor ama analizin dördünü buharlaştırıyor:

| Endişe | Tam senkronda | Kendi Drive'ına yedekte |
|---|---|---|
| Çakışma çözümü | Gerekli (`guncellendi` damgası şart) | Yok — yedek bir anlık görüntü |
| Misafir→hesap göçü | Kural yazılmalı | Yok |
| Kullanıcı tablosu + RLS | Gerekli | Yok |
| Yasal metinler | Baştan yazılır | **Değişmiyor** |

Son satır en önemlisi. `public/gizlilik.html` birinci paragrafta
"yalnızca kendi cihazında durur; **bize hiç ulaşmaz**" diyor. Tam senkron
bunu yalan yapıyordu. Kendi Drive'ına yedekte veri bize değil kullanıcının
kendi hesabına gidiyor — cümle doğru kalıyor, e-posta toplamıyoruz, Play
Veri Güvenliği beyanı olduğu gibi kalıyor.

### Aşama 1: paylaş menüsü, hiç OAuth yok

Karar: önce OAuth'suz olanı yapmak, "sonra gelişecek" diye not düşmek.

Yedek dosyası zaten üretiliyor (Ayarlar → Yedek al). Tek eklenen şey onu
Android'in paylaş menüsüne vermek; kullanıcı oradan "Drive'a kaydet"i
seçiyor. Geri yükleme de dosya seçiciyle.

Bunun bedeli: Google'a tek bir OAuth isteği gitmiyor, doğrulama süreci
yok, SHA-1 yok, keystore bağımlılığı yok, Play beyanı değişmiyor. Kimlik
doğrulamayı **işletim sistemi** yapıyor, biz değil. Maliyet ~1 gün.

Karşılığında kaybedilen tek şey otomatiklik: kullanıcı her seferinde elle
seçiyor. Gerçek entegrasyon (bkz. Sırada) bunu çözecek ama release
keystore'a bağlı olduğu için yayından önce yapılamaz — ters sırada
yapılırsa aynı iş iki kez yapılır.

## 2026-09-22 — APK derlemesi Java 21 istiyor

`./gradlew assembleDebug` şu hatayla düştü:

```
Cannot find a Java installation ... matching: {languageVersion=21}
```

Java 21 **kuruluydu** (`/opt/homebrew/opt/openjdk@21/...`) ama `JAVA_HOME`
17'yi gösteriyordu ve Gradle toolchain'i brew'un dizininde bulamadı.
Çözüm, derlemeye 21'i açıkça vermek:

```
JAVA_HOME=/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home \
  ./gradlew assembleDebug
```

Kalıcı çözüm istenirse `JAVA_HOME`'u kabuk profilinde 21'e çekmek ya da
`android/gradle.properties` içine `org.gradle.java.home` yazmak. İkincisi
depoya girer ve başka makinede yanlış yolu gösterir; o yüzden yapılmadı.

## 2026-09-22 — Yedek paylaş menüsüne bağlandı (Drive, Aşama 1)

Aşama 1 yapıldı: yedek dosyası artık işletim sisteminin paylaş menüsüne
gidiyor, kullanıcı oradan Drive'ı seçiyor. Tek bir OAuth isteği yok.

### Plan "~1 gün, hiç eklenti yok" diyordu — değilmiş

Aşama 1 tasarlanırken varsayım şuydu: dosya zaten üretiliyor, tek eklenen
şey `navigator.share`. Koda bakınca varsayım düştü ve sebebi **daha önce bir
kez çarptığımız duvarın aynısıydı**.

Android System WebView `navigator.share`'i uygulamıyor — tıpkı
`speechSynthesis`i uygulamadığı gibi (bkz. *APK'da ses yoktu*). Üstelik
`a.download` da orada çalışmıyor. Yani APK'da "Yedekle" düğmesi **hiçbir şey
yapmayan bir düğme** olacaktı; Android Chrome'da (PWA kurulumu) ise
çalışacaktı. Sessiz kalite hatalarının tam da kaçınılmak istenen türü.

Çözüm `speech.ts` ile aynı desen: üç durumlu bir geçit.

```
native — Capacitor kabuğu: önbelleğe yaz, URI'yi paylaş menüsüne ver
web    — tarayıcının kendi navigator.share'i
indir  — klasik a.download (masaüstü)
```

`@capacitor/share` + `@capacitor/filesystem`, ikisi de **dinamik `import`**
ile — web paketine giren bayt sayısı sıfır, ayrı parça olarak yalnızca native
kabukta iniyor. Ana paket 506,4 → 507,6 KB; o 1,2 KB geçidin kendi kodu.

### Neden iki dosya tek kapıdan geçiyor

`share.ts` içinde `paylas()` diye özel bir yardımcı vardı ve **aynı kusuru
taşıyordu**: kanca panosu da APK'da paylaşılamazdı. İki ayrı düzeltme yazmak
yerine `dosya.ts` tek kapı oldu; `share.ts` artık onu çağırıyor.

Kanca panosunun APK'da çalışması bu turda istenmemişti — bedava geldi, çünkü
düzeltilen şey paylaşımın kendisi değil, **dosyayı dışarı verme yolu**.

### Önbellek dizini, belgeler değil

Native yol dosyayı `Directory.Cache`'e yazıyor. Bu dosya bir **çıktı**,
saklanacak veri değil: kullanıcı Drive'a kopyaladıktan sonra işletim sistemi
onbelleği temizleyebilir. `Documents` seçilseydi her yedekleme cihazda kalıcı
bir çöp bırakırdı.

### İptal iki dilde geliyor

Web tarafı `AbortError` atıyor, Capacitor'ın Share eklentisi ise platforma
göre değişen bir **metin** ("Share canceled" / "cancelled"). İkisi de
yakalanmazsa vazgeçen kullanıcının dosyası bir de ayrıca inerdi — yani
"vazgeç" düğmesi dosya indirirdi.

### Arayüz metni yola göre değişiyor

Paylaş menüsü açılacaksa düğme **"Yedekle"**, dosya inecekse **"Yedek al"**.
Aynı düğmeye iki farklı şey yaptırıp tek isim vermek, ikisinden birinde yalan
söylemek olurdu.

### Kalan

Native taraf `npx cap add android` sırasında kendiliğinden kuruluyor (`add`
zaten `sync` çalıştırıyor), yani APK adımları değişmiyor. `android/` **zaten
duruyorsa** eklentiler girmez; o durumda `npx cap sync android` gerekir.

Paylaş menüsü **gerçek cihazda denenmedi** — telaffuz ve bildirim ikonuyla
aynı sırada bekliyor.

---

## 2026-09-22 — Play yayını: sürüm ve imza

APK'ya kadar olan her şey **debug** derlemesiydi. Play'e çıkmak üç şeyi
değiştiriyor ve üçü de `android/` depoda tutulmadığı için ayrı bir adım
gerektiriyor.

### versionCode her derlemede 1'e dönüyordu

`cap add android` üretilen `build.gradle`'a her seferinde aynı şeyi yazıyor:

```
versionCode 1
versionName "1.0"
```

Play ise her yüklemede versionCode'un **artmasını** şart koşuyor. İlk yükleme
geçer, ikinci güncellemede yine 1 üretilir ve Play reddeder. *"android/
tutulmaz"* kararı tek başına Play'e çıkmaya yetmiyor.

`tools/android-release.mjs` eksik parçayı kapatıyor: sürümü `package.json`'dan
alıp enjekte ediyor.

**Neden `package.json`.** Sürüm zaten tek kaynaktan geliyor — Ayarlar ekranı
`__APP_VERSION__` ile, ölçüm kayıtları `surum` sütunuyla oradan besleniyor.
Android'in ayrı bir sayı taşıması, kullanıcının ekranda gördüğü sürüm ile
Play'deki sürümün sessizce ayrışması demekti.

**Kod şeması:** `major*10000 + minor*100 + patch` — `1.2.3` → `10203`.
Yalnızca minor ve patch 100'ün altında kaldıkça monoton artıyor; aşılırsa
sessizce çakışırdı, o yüzden betik açıktan kontrol edip patlıyor. Play daha
küçük bir versionCode'u kabul etmiyor ve **geri dönüş yok**.

### İmza bilgileri depoya girmiyor

Aynı betik `signingConfigs.release` bloğunu da enjekte ediyor; değerleri
`android-imza.properties`ten okuyor. O dosya ve `*.jks` `.gitignore`'da.

Dosya yoksa blok yine yazılıyor ama boş kalıyor: debug derlemesi çalışmaya
devam eder, release derlemesi *"imzasız"* diye düşer. Sessizce imzasız bir
paket üretmektense açıkça patlaması iyi.

> **Keystore kaybolursa uygulama bir daha güncellenemez.** Play aynı imzayı
> şart koşuyor ve kurtarma yolu yok. Dosyanın ve parolanın yedeği depoda
> değil, ayrı bir yerde durmalı.

### Play APK değil AAB istiyor

Yeni uygulamalarda `.aab` zorunlu:

```
cd android && ./gradlew bundleRelease     # Play'e yüklenecek
cd android && ./gradlew assembleRelease   # kendi dağıtımın için imzalı APK
```

İkisi de aynı keystore'la imzalanıyor.

### İmzasız paket sessizce üretiliyordu — iki tur sürdü

İlk yazılışta `signingConfig signingConfigs.release` **koşulsuz** bağlıydı ve
imza bloğu keystore yokken boş kalıyordu. `bundleRelease` şunu verdi:

```
Execution failed for task ':app:signReleaseBundle'.
> java.lang.NullPointerException (no error message)
```

1 dakika 17 saniye derledikten sonra, eksik olanın ne olduğunu söylemeyen bir
NPE. Bağlama koşullu yapıldı — ama tek başına bu da yetmiyordu: dosya yokken
bu sefer **imzasız bir AAB sessizce üretiliyor** ve bu ancak Play'e yükleyip
reddedilince anlaşılıyor. Sessiz bir başarı, okunur bir hatadan kötü.

Çözüm `gradle.taskGraph.whenReady`: görev grafiği hazır olur olmaz bakıyor,
derlemeye hiç başlamadan **18 saniyede** düşüyor ve hangi dosyanın eksik
olduğunu satır satır yazıyor. Debug derlemesi etkilenmiyor.

> Kaçış tuzağı: hata metni önce bir JS şablon dizgisinden, sonra Groovy'den
> geçiyor. `
` ikisinde de çözülüp dizgiyi ikiye bölüyor ve `build.gradle`
> hiç derlenmiyordu — **debug dahil her şey** kırılmıştı. Metin Groovy'nin üç
> tırnaklı dizgisinde, kaçışsız.

### İmza dosyası BOM'la yazılınca Gradle "null" diyor

İlk imzalı derleme şununla düştü:

```
A problem occurred evaluating project ':app'.
> Cannot convert 'null' to File.
```

Sebep `android-imza.properties`in **UTF-8 BOM**'uyla yazılmış olmasıydı.
Java'nın `Properties.load`u dosyayı ISO-8859-1 okuyor ve BOM baytlarını
(`EF BB BF`) **ilk anahtarın adına** yapıştırıyor: `storeFile` değil
`﻿storeFile`. Değer null kalıyor, Gradle da BOM'dan hiç söz etmeden
"null" diyor.

Windows'ta tuzağa düşmek **varsayılan davranış**: PowerShell 5.1'de
`Set-Content -Encoding utf8` tam da BOM'lu yazıyor. `android-release.mjs`
artık dosyanın başına bakıp BOM'u sessizce temizliyor.

### Üretilen paketler doğrulandı

```
bundleRelease + assembleRelease → BUILD SUCCESSFUL (38 sn)
app-release.aab  5,35 MB   jarsigner: "jar verified"
app-release.apk  5,48 MB   apksigner: Verifies (v2 scheme)
```

Debug APK 6,5 MB'tı; release'in daha küçük olması beklenen (debug simgeleri
ve test altyapısı yok).

`v1 scheme: false` bilerek — JAR imzası yalnızca API 24 altı için gerekiyor,
bizim `minSdk` zaten 24.

**İmza sertifikasının SHA-1'i:**

```
6a:37:b9:61:aa:27:bb:60:c5:89:1a:3b:99:3c:40:5c:b3:7b:40:14
```

Bu değer Faz 2'de (gerçek Drive entegrasyonu) OAuth istemcisi için
gerekecek — notlarda *"release keystore'un SHA-1'i"* diye geçen şey bu.
Artık var.

### sdkmanager kaldırılmış

`sdkmanager --licenses` ve `sdkmanager "platforms;android-36"` artık uyarı
basıp **boş dönüyor**: Google yerine `android` CLI'ını koymuş.

```
android sdk install "platforms;android-36"
android sdk install "build-tools;36.0.0"
```

Lisans onayı da ayrı bir adım değil, kurulumun içinde. Eski komut hata
vermeden hiçbir şey yapmadığı için fark edilmesi zor.

### Windows — doğrulandı

- **JDK 21** (Microsoft OpenJDK 21.0.12), `JAVA_HOME` makine düzeyinde
- **Android SDK**: cmdline-tools + platform-36 + build-tools 36.0.0 +
  platform-tools, `ANDROID_HOME` = `%LOCALAPPDATA%\Android\Sdk`, ~426 MB
- `./gradlew` yerine `gradlew.bat`
- exFAT'e özgü `buildDirectory` bloğu **gerekmiyor** — o `._` gölgeleri
  macOS'un sorunuydu

Capacitor 8'in istediği: `compileSdk 36`, `minSdk 24`, AGP 8.13.

`assembleDebug` **BUILD SUCCESSFUL**, APK 6,5 MB. Paket içi doğrulandı
(`aapt2 dump badging`): `com.hafizada.ingilizce`, versionCode **10000**,
versionName **1.0.0**, minSdk 24, targetSdk 36.

Derleme sırasında `SDK XML version 4 ... only understands up to 3` uyarısı
çıkıyor; AGP ile SDK araçlarının farklı zamanlarda çıkmasından, zararsız.

> Tuzak: `npm run android:release | Select-Object -First 4` betiği **erken
> öldürüyor** — PowerShell boru hattını kapatıyor ve node dosyayı yazmadan
> ölüyor. Çıktı normal göründüğü için fark edilmiyor; `versionCode 1` kalıyor.

---

## 2026-09-23 — Cihaz turundan çıkanlar

İlk gerçek telefon turu. Telaffuz sorunsuz çıktı. Geri kalanı bu bölüm.

### Cihazda doğrulananlar — ölçümle

Telefonda denenen her şey **ölçüm kayıtlarıyla** karşılandı; "çalışıyor
gibi görünüyor" ile yetinilmedi:

| Ne | Kanıt |
|---|---|
| Telaffuz | Cihazda duyuldu; `sesVar` true, Ayarlar satırı görünür |
| Paylaş menüsü | `yedek_alindi {yol: "native"}` — menü gerçekten açıldı |
| Telefona kaydet | `yedek_alindi {yol: "telefon"}` |
| Hatırlatma + saat seçici | `hatirlatma_degisti {saat: 1, dakika: 46}` |
| Bildirim ikonu | Cihazda görüldü |
| Geri tuşu | Cihazda denendi |
| Profil fotoğrafı | `profil_degisti {avatar: "foto"}` |

`yol` alanının değeri bu yüzden konmuştu: *"Android'de paylaş menüsü
gerçekten açılıyor mu"* sorusu tek bir telefonun tarifiyle değil, kayıtla
cevaplandı.

### Saat seçici `change`i iki kez gönderiyor

```
hatirlatma_degisti  {saat:1, dakika:46}  01:45:12
hatirlatma_degisti  {saat:1, dakika:46}  01:45:12
```

Android'in saat seçicisi tek seçim için iki olay üretiyor. `ders_bitti`
ile aynı sınıftan: zarar ölçümle sınırlı değil, bildirim de iki kez
kuruluyordu. `hatirlatmayiAyarla` artık gelen değer mevcutla aynıysa
hiçbir şey yapmadan dönüyor.

> Bu iki çift kaydın ikisi de ancak ÜRETİMDE, gerçek cihazda ortaya çıktı.
> Tarayıcıda tıklayarak da, testle de görünmüyorlardı — ölçümün ilk
> karşılığı bu oldu.

### Uygulama simgesi hiç üretilmiyormuş

Kurulan APK'da **Capacitor'ın varsayılan simgesi** duruyordu. 21 Eylül'de
"düzeltildi" diye kayda geçmişti ama düzeltmenin yarısı yapılmış: kaynaklar
`resources/` altına konmuş, onları Android'e çeviren adım hiçbir yere
bağlanmamış. `@capacitor/assets` bağımlılıklarda bile yoktu.

`android/app/src/main/res/mipmap-*/ic_launcher.png` dosyalarının tarihi
**11 Eylül** — yani Capacitor'ın şablonundan beri hiç değişmemişler.

Bildirim ikonuyla birebir aynı sınıftan bir boşluk: `android/` depoda
tutulmadığı için `cap add` sonrası çalışması gereken bir adım var ve o adım
unutulunca hiçbir hata vermiyor, sadece yanlış görsel kalıyor.

`npm run icons:android` eklendi, YAYIN.md'deki zincire girdi.

### Geri tuşu — iki ayrı iş

**Ekrandaki düğme** tipografik `←` karakteriydi, 36×36 kutu içinde.
Karakterin çizgisi yazı tipinden geliyor ve ince kalıyordu; kullanıcı
"bulamıyorum" dedi. Artık SVG çizim (2.75 kalınlık, ikon setiyle aynı dil),
48×48, dolu beyaz zemin ve halka. Sorun yalnızca dokunma hedefi değil
**kontrasttı**.

**Donanım geri tuşu** hiç ele alınmamıştı: nerede olursan ol, geri =
uygulamadan çık. Ders ortasında yanlışlıkla basan kullanıcı dışarı
düşüyordu.

Gezinme URL tabanlı değil state tabanlı, yani tarayıcının geçmişi "nerede
olduğumuzu" bilmiyor — o bilgi ekranlarda. `geri.ts` bir işleyici yığını
tutuyor; her ekran kendi davranışını kaydediyor.

> **Öncelik, kayıt sırası değil.** React `useEffect`leri çocuktan ebeveyne
> koşuyor: iç ekran ÖNCE kaydolur, App SONRA. Sırayla gidilseydi en son
> kaydolan (App) en üstte çıkar ve iç ekranlar hiç söz alamazdı.

> **İşleyici ref'te tutuluyor.** Doğrudan kaydedilseydi yalnızca ilk
> render'ın kapanışı kaydolur ve state hep başlangıç değeriyle okunurdu —
> Egzersiz'in `calisiyor` kontrolü sonsuza kadar `false` görür, App de her
> zaman çıkış onayını açardı. Sessizce yanlış çalışan türden.

Sıra: açık bir akış varsa kapat → sekme ana sekme değilse oraya dön → ana
ekranda çıkış onayı. Onayda birincil düğme **Vazgeç**; çıkış ikincil.

### Yedekleme: paylaş menüsü kısıtlanamıyor

İstek "sadece Drive ve telefondaki klasör görünsün"dü. **Mümkün değil** —
paylaş listesini Android hazırlıyor, içinde hangi uygulamaların görüneceğini
seçen bir API yok.

Menüyü kısıtlamak yerine menüye alternatif kondu: **"Telefona kaydet"**
dosyayı doğrudan `Belgeler/Hafizada/` altına yazıyor, menü hiç açılmıyor,
ekranda nereye kaydedildiği yazıyor. Yanında **"Paylaş"** duruyor.

`Directory.Documents` bilerek — kanca panosunun kullandığı `Cache`in aksine
kalıcı ve kullanıcı dosya yöneticisinden görebiliyor. Yedeğin bulunabilir
olması tek işi.

Gerçek Drive entegrasyonu (tek dokunuş, menü yok) hâlâ Faz 2; tek engeli
olan release keystore SHA-1'i artık var.

### Hatırlatma saati serbest

Dört sabit seçenek vardı (9/13/19/21) ve gerekçesi "az seçenek, hızlı
karar"dı. Kullanıcı serbest seçim istedi — haklı: günün hangi saatinde
çalışıldığı kişiye göre değişiyor ve dördünden biri tutmuyorsa hatırlatma
tamamen işe yaramaz hale geliyor.

`type="time"` kullanıldı: Android WebView burada **sistemin kendi saat
seçicisini** açıyor. Kendi çarkımızı çizmek hem daha kötü çalışırdı hem
cihazın 12/24 saat tercihini bilmezdi. `reminderMinute` eklendi; eski
kayıtlarda yok, varsayılanı 0, yani eski kullanıcının 19:00'ı 19:00 kalıyor.

---

## 2026-10-04 — Web yayını, üyelik ve senkron

Tek günde web sürümü yayına çıktı, tasarım dili değişti ve üyelik
gerçekten bir şey ifade eder hale geldi. Sıra şu: **alan adı → tasarım →
üyelik → senkron.**

### Alan adı ve yayın

`hafizada.com` alındı (Natro), DNS **Cloudflare**'de. Depo `ingilizce`
olarak yeniden adlandırıldı; kullanıcı sitesi (`hasanozdemiryz-blip.github.io`)
alan adını taşıyor ve proje depoları ondan miras alıyor:

| | |
|---|---|
| `hafizada.com/` | tanıtım sayfası (portal deposu) |
| `hafizada.com/ingilizce/` | uygulama (`ingilizce` deposu) |

**HTTPS'te saatler kaybedildi.** A kayıtları doğruydu, Cloudflare proxy'si
kapalıydı, CAA engeli yoktu, proje deposu çakışmıyordu — GitHub yine de
sertifika üretmiyordu. Eksik olan **AAAA kayıtlarıydı**. Dördü eklenince
(`2606:50c0:8000::153` … `8003::153`, hepsi gri bulut) sertifika dakikalar
içinde onaylandı ve HTTPS zorlaması açıldı.

> Apex alan adında GitHub Pages AAAA istiyor. Belgelerde "önerilir" diyor
> ama pratikte sertifika üretimi bunsuz başlamıyor.

### Tasarım: ölçülen değerler

Memrise referans alındı. İlk denemede dili doğru okuyup **değerleri tahmin
ettim** ve ortaya karikatürü çıktı — kullanıcının tepkisi "kaba durdu"
oldu, haklıydı. İkinci turda memrise.com'un hesaplanmış stilleri tarandı:

| | Memrise | İlk denemem |
|---|---|---|
| Başlık ağırlığı | 700 | 900 |
| Kenarlık | 2px | 3–4px |
| Sert gölge | `0 2px 0` | `4px 4px 0` |
| Düğme köşesi | 6–8px | hap (999px) |
| Harf aralığı | normal | −0.028em |
| Sarı | `#FFC000` | `#FFD23F` |

**Ders:** referans alırken gözle bakma, `getComputedStyle` ile ölç. Her
boyutta yaklaşık iki katına çıkmışım.

Yazı tipi Archivo'dan **Nunito**'ya döndü: Memrise'ın Boing'i yuvarlak
geometrik, Archivo sıkı bir grotesk — sertliğin bir kısmı oradan geliyordu.
Nunito zaten uygulamanın başlık fontu, yani tanıtım sayfasıyla uygulama
artık aynı yüzü kullanıyor.

**İki register, tek marka.** Tanıtım sayfası kalın çerçeve + sert gölge +
koyu bölümler (tanımadığını ikna etmesi gerekiyor); uygulama açık, yumuşak,
krem (her gün geleni yormaması gerekiyor). Memrise'ın kendi ayrımı da bu.

Uygulama paleti gök mavisinden **kreme** döndü, geniş ekranda alt sekme
çubuğu **beyaz yan menüye** dönüşüyor — tek bileşen iki biçim veriyor,
sekme listesi bölünmüyor.

### Üyelik

Sihirli bağlantıyla başladı, **e-posta + şifreye** döndü. Şifresiz yol
tamamen kaldırıldı: iki giriş yolu sunmak kullanıcıyı hangisini
kullandığını hatırlamak zorunda bırakıyor.

**Üyelik = onay + ad.** E-posta onayı tek başına yetmiyor. E-posta ile
kayıt olana ad, seviye ve hedef soruluyor; **Google ile girende ad
sağlayıcıdan geldiği için üyelik ilk anda tamam** ve bilgi adımı hiç
görünmüyor. (Kullanıcının düzeltmesi: "normal sistemlerde nasılsa öyle
olsun.")

Bilgi `user_metadata`da, ayrı tablo yok — oturumla birlikte geldiği için
"tamamlamış mı" sorusu açılışta ek istek olmadan cevaplanıyor.

**Google kodda hazır, sağlayıcı kapalı.** `VITE_GOOGLE_GIRIS=1` secret'ı
verilene kadar düğme görünmüyor; kapalıyken göstermek tıklayan herkese
Google hata sayfası demek.

### İlerleme senkronu — hesabın asıl sebebi

Bir süre üyelik yalnızca "hesap"tı: e-posta vardı, ilerleme cihazdaydı ve
arayüz "telefonunu değiştirsen de devam edersin" diyordu. **Yalandı.**
Proje taramasında yayını durduran tek şey buydu.

Sunucuda kullanıcı başına **tek satır, tek jsonb paket** (`public.ilerleme`,
RLS ile kendi satırına kilitli). Kart başına satır granüler senkron
sağlardı ama her ders sonunda onlarca upsert ve satır bazlı çakışma çözümü
demekti; havuz 300 kelime ve hesabı tek kişi kullanıyor.

**Çakışmayı sunucu değil istemci çözüyor** (`birlestir`, saf, 15 test):

| Ölçek | Kural |
|---|---|
| Kartlar | Kart bazında **son hareket eden**; eşitlikte ileri basamak |
| Seriler | En büyüğü |
| Günler | Aynı gün iki cihazda → en yüksek sayaç (toplamak iki katına çıkarırdı) |
| Cevaplar | Birleşim, tekrarlar ayıklanmış, son 3000 |
| Tercihler | Daha **taze** paketinki |

**Yayına almadan yakalanan hata — paketin tazeliği.** `yereliOku` paketi
*şimdiki zamanla* damgalıyordu, yani yeni kurulmuş boş bir cihaz sunucudaki
paketten hep taze görünüyordu. Çıkış yapıp tekrar giren kullanıcı adını,
günlük hedefini ve serisini kaybederdi. Damga artık **verinin kendisinden**
hesaplanıyor (en son cevap, en son kart hareketi, son ders günü); hiçbir
hareketi olmayan cihaz sıfır döner ve her karşılaştırmayı kaybeder.

> Genel ders: "ne zaman paketlendi" ile "veri ne zaman değişti" aynı şey
> değil. Senkronda ikincisi lazım.

**Çıkışta temizlik.** Çıkan kişinin ilerlemesi cihazda kalmıyor. Önce
gönderiliyor, sonra siliniyor; senkron tutmazsa çıkış **yapılmıyor** ve
sebebi söyleniyor.

**Hesap silme** edge function ile (`hesap-sil`): kullanıcı silmek yönetici
yetkisi istiyor, o anahtar tarayıcıya konulamaz. Silinecek kimlik gövdeden
değil **jetondan** okunuyor. Onay için `SİL` yazdırılıyor.

### Üç hata ve sebepleri

Kullanıcı üç şikâyet etti, üçünün de sebebi farklı çıktı:

| Şikâyet | Sebep |
|---|---|
| "Bilgileri doldurdum, hâlâ tamamla diyor" | Veritabanında kayıtlıydı; `getSession` **depodan** okuyor ve kullanıcının eski halini taşıyabiliyor. Açılışta `getUser` ile tazeleniyor |
| "Kayıtlı adrese posta gelmiyor, uyarı da yok" | Supabase kullanıcı sayımını engellemek için **hata döndürmüyor**, sessizce hiçbir posta göndermiyor. Tek işaret `identities` dizisinin boş olması |
| "Giriş yap derse atıyor" | Kod doğruydu. **Servis çalışanı eski paketi tutuyordu.** `controllerchange` dinlenip sayfa bir kez yenileniyor |

> Üçüncüsü en sinsisi: ben "düzelttim" diyordum, kullanıcıda eski paket
> çalıştığı için düzelmiyordu. PWA'da sürüm geçişi kurulmadan hata
> ayıklamak zaman kaybı.

### Görsel üretimi

Kart reçetesi (`tools/gorsel-recetesi.md`) aynen kullanıldı — aynı stil
referansı, aynı `seed 20260918`, aynı iskelet. Üretilenler:
`brand/anasayfa/` altında üç bölüm çizimi (kulaklık, merdiven, cihazlar) ve
`kisiler/` altında dört kullanım sahnesi. Toplam **~600 kredi**.

İki ders: "%75 yükseklik" demek yetmiyor, kenarlara dayanınca "WIDE empty
margin" diye ayrıca yazmak gerekiyor; ve bant zeminini görselin kendi köşe
tonundan almak kırpmayı tamamen gereksiz kılıyor (`zeminTonu`).

### Akşam turunda çıkanlar

Kullanıcı canlıda gezip tek tek bildirdi; dördü de gerçek hataydı.

**Giriş yapınca ana sayfaya atıyordu.** Başarılı girişten sonra `onKapat`
aynı tikte çağrılıyor ve o kapanış, giriş anındaki **eski render'ın**
kapanışı oluyor — oradaki `uye` hâlâ `null`. "Girmemiş" sanıp geri
gönderiyordu. Kapanışın sebebi artık tahmin edilmiyor, açıktan
bildiriliyor: `onKapat(girisYapildi)`.

> Genel kural: bir geri çağrı "şu an durum ne" diye React state'ine
> bakıyorsa ve o durum aynı tikte değişiyorsa, cevabı **çağıran** vermeli.

**Hesap silme hiç çalışmıyordu.** Edge function `jsr:@supabase/supabase-js`
ile yazılmıştı; Edge Runtime bu biçimi desteklemiyor ve işlev **hiç
başlamıyordu**. İstemci "hesap silinemedi" görüyor, sebebi hiçbir yerde
görünmüyordu. `npm:` biçimine geçildi. Doğrulama da ağ geçidinden alınıp
işlevin içine taşındı (`verify_jwt: false`): geçit doğrularsa hatayı o
döndürüyor ve istemciye anlamsız bir gövde gidiyor.

> Edge function yazarken `npm:` kullan. Ve dağıttıktan sonra jetonsuz bir
> `curl` at — işlev başlıyor mu, orada görülüyor.

**Ad değişmiyor sanıldı, aslında eski paket çalışıyordu.** Yerelde test
edildi, anında değişiyordu. Gün boyunca üç ayrı "düzelmedi" bildiriminin
ikisi bu yüzdendi. Sürüm geçişi düzeltmesi (`controllerchange`) yayında
ama bir kez elle `Unregister` gerekiyor.

**Profil ile hesap karışıyordu.** Ad iki ayrı yerden değiştirilebiliyordu
ve biri diğerini sessizce eziyordu. Artık üyenin adı yalnızca hesaptan;
profil ekranında avatar, fotoğraf ve çerçeve kalıyor.

### Tarayıcıda doğrulama tuzağı

`Page.captureScreenshot` kaydırılmış sayfada değil, **çalışan bir
zamanlayıcı** varken takılıyor. Slider'ın `setInterval`'i sayfayı hiç
durağan bırakmıyordu. Her ekran görüntüsünden önce:

```js
for (let i = 1; i < 9999; i++) { clearInterval(i); clearTimeout(i); }
// + geçişleri kapatan bir <style>
```

## 2026-10-05 — Kullanıcı turu: üyelik kararlılığı, senkron, ders ekranı

Kullanıcı canlıda gezip bir liste getirdi. Sebepler:

| Şikâyet | Sebep | Çözüm |
|---|---|---|
| Bilgiler doldurulduğu halde yenilenene kadar "üyeliğini tamamla" | `useUyelik` anlık görüntüsü yalnızca **kimliği** karşılaştırıyordu; aynı kişinin `bilgi`si değişince ekran tazelenmiyordu | Nesne karşılaştırması |
| Girişliyken "10 kelimeyi kaydetmek için üye ol" anlık çıkıp kayboluyor | SDK açılıştan sonra iniyor; şerit ve ders sonu daveti `hazir`ı beklemiyordu | `hazir` olmadan davet gösterilmiyor |
| Google hesap sormadan giriyor | — | `prompt: select_account` |
| Telefonda avatar/fotoğraf değişmiyor | Senkron tercihleri **paketin ders hareketine** göre seçiyordu; telefonda avatar değişip bilgisayarda ders yapılınca eski profil yenisini eziyordu | `tercihDegisti` damgası (`tercihKaydet`), tercihler kendi damgasıyla birleşiyor; tercih değişince senkron tetikleniyor |
| Gizli sekmede ilerleme "kendiliğinden" geldi | Oturumsuz okuma **mümkün değil** (anon anahtarla `ilerleme` sorgusu boş döndü, RLS doğru). Gizli sekmede Google hesap sormadan aynı e-postayla girmiş; Supabase aynı e-postayı tek hesap sayıyor | Hesap seçimi artık soruluyor |
| Gece yarısı hedef dolmamış göründü | Kartlar **görüldükleri anın** tarihiyle yazılıyordu; 00:00'ı geçen ders iki güne bölünüyordu | Ders başladığı güne yazılıyor (`dersBasi`) |

**Canlı testte ikinci sebep çıktı — yarış.** Damga tek başına yetmedi:
profil ekranı kapanır kapanmaz senkron başlıyor, yeni avatar ondan **sonra**
kaydediliyordu. Ölçüm: 100 ms'de `tilki`, 300 ms'de senkron eski `kedi`yi
geri yazmış. `yereleYaz` artık yazmadan önce cihazı **aynı işlemin içinde**
yeniden okuyup birleştiriyor; ağ beklenirken yazılan hiçbir şey
(profil, ayar, cevap) ezilmiyor. Profil de kapatmadan önce yazılıyor.
Canlıda gerçek hesapla doğrulandı: yerel ve sunucu ikisi de yeni avatarda.

> Genel ders: senkronda "hangi paket daha taze" tek soru değil. Ders
> ilerlemesi ve tercihler ayrı zamanlarda, ayrı cihazlarda değişiyor —
> her birinin kendi damgası olmalı.

**Ders ekranı.** Yazma kutusu ekranın dibinden kartın hemen altına alındı.
Yönergeler ("Ne duyuyorsun?", "Türkçesi hangisi?") 14px soluktan 18px
kalına çıktı (`Yonerge`); hoparlörler büyüdü (dinleme 128px, küçük
düğmeler 44/56px). Geri düğmesi 48px + `-ml-2`'den 40px'e, kenardan boşluklu.

**Metin sadeleştirme.** Kullanıcıya iç işleyişi anlatan cümleler çıkarıldı
ya da kısaltıldı ("kartlar + 6 basamak", "merdivende ne kadar yukarı",
"her alıştırma bir kez sayılır…", "üstü serbest değil"…). Yeni kelimelerin
gece 00:00'da geldiği Ayarlar'da ve hedef dolunca ana ekranda yazıyor.

**Doğrulanmayan:** giriş gerektiren akışlar (bilgi adımı, Google hesap
seçimi, girişli açılışta davetin görünmemesi) kullanıcının hesabıyla
`localhost:5173`'te denenecek — bende test hesabı yok.

## 2026-10-05 (öğleden sonra) — Giriş/çıkış, site çatısı, blog

**Uygulama.** Girişten sonra "Giriş yapıldı" ekranı (ad/seviye/hedef isteğe
bağlı; zorunlu bilgi adımı kalktı). Avatara dokununca hesap menüsü: profil,
ayarlar, **çıkış — iki dokunuş**. Çıkış eskiden Ayarlar'ın dibinde, "Hesabı
sil"in yanında ve kırmızıydı. Girişli kullanıcı deneme dersini görmüyor;
denemede "Atla" var. Tıklanabilir her şeyde el imleci (Tailwind 4 düğmede
varsayılan oku bırakıyor). Sürekli duran "✓ Giriş yapıldı" rozeti kullanıcı
isteğiyle kalktı; menüde e-posta duruyor.

**Site tek kabuk.** `tools/site.mjs` + `site/`: ana sayfa, iletişim, yasal
sayfalar, blog ve kelime sayfaları aynı menü ve footer'la üretiliyor; eski
`anasayfa/sablon.html` kalktı. Görseller artık dosya (`varliklar/`), ana
sayfa 248 KB → 24 KB. `public/*.html` yasal sayfaları yönlendirme oldu
(Play Console'daki adres bozulmasın).

**Yasal metinler senkrona göre güncellendi.** "Verilerin cihazından hiç
çıkmaz" diyordu; senkrondan beri üye için doğru değildi. Üyelik verileri,
iletişim formu ve uygulama içi hesap silme eklendi. Avukat okuması yok.

**Kelime sayfaları: 100 değil 20.** Önce setin tamamı sayfalaştırıldı;
kullanıcı "çok riskli değil mi" diye sordu, haklıydı:

- Kancalar ürünün asıl değeri ([[blarma-rakip]]); yüzünü aramaya açmak
  kopyalanmayı kolaylaştırır.
- "X ne demek" aramalarında Google kendi çeviri kutusunu ve sözlükleri
  gösteriyor; yeni sitenin oradan trafik alması zor.
- Aynı şablondan yüz sayfa "toplu üretilmiş içerik" sayılıp bütün sitenin
  sıralamasını düşürebilir.

Karar: blog + sıklık sırasına göre ilk **20** kelime (`VITRIN`). Blogdaki
yayında olmayan kelime bağlantıları üretimde düz yazıya dönüyor. Search
Console verisi gelince (4–6 hafta) genişletme kararı verilecek.

**İngilizce arayüz.** `src/dil.ts` + `src/dil/en.ts`: anahtar Türkçe
metnin kendisi (`t('Devam')`), sözlükte ~400 karşılık. Kart içeriği
(Türkçe anlam, Türkçe kanca) çevrilmiyor — yöntem Türkçe konuşana göre.
Dil değişince uygulama yeniden açılıyor (modül düzeyindeki listeler bir
kez çevriliyor). `dil.test.ts` üç şeyi yakalıyor: sözlükte olmayan
anahtar, `t()` dışında kalan Türkçe metin, Türkçe harfi olmayan ama
çevrilmemiş metin ("Atla" böyle kaçmıştı) ve yer tutucu uyumsuzluğu.

> Varsayılan **Türkçe**, tarayıcı diline göre otomatik seçim yok:
> tarayıcısı İngilizce olan Türk kullanıcılar güncellemeyle bir anda
> İngilizce arayüze düşerdi. Seçim karşılama ekranında ve Ayarlar'da.

> Sayfa `lang="en"` iken CSS `uppercase` "İngilizce"yi "İNGILIZCE"
> yapıyor; marka kilidi `lang="tr"` taşıyor.

**İletişim formu açık.** CLI girişi bu makinede çalışmadı (TTY'siz ortam
tarayıcı akışına izin vermiyor), kurulum panelden yapıldı: SQL editörde
migration, Edge Functions → editörden `iletisim`, **Verify JWT kapalı**.
Alıcı/gönderen/tuz varsayılanları kodda; tek sır `RESEND_API_KEY`.
**Kullanıcı e-posta bildirimi istemedi** ("panelden bakarım, daha az
uğraş"); anahtar eklenmedi, mesajlar Table Editor → `iletisim`te okunuyor
(`eposta_gitti = false`). Yasal metinler buna göre: e-postayla iletim yok.
İleride bildirim istenirse yalnızca sır eklemek yetiyor, kod hazır. Gönderen
`iletisim@hafizada.com` — giriş postaları da Resend'de aynı alan adından.

## 2026-10-06 — Kart incelemesi ve 166 yeni görsel (set 266)

**İnceleme** (`kart-inceleme.xlsx`, kaynak `tools/kart-inceleme.json`): 300
kartın her biri tür (G gerçek ses kancası 134 / O tanıdık-ödünç 132 / Y
yalnızca okunuş 34), kalite, kategori, sözcük türü ve önerilen kararla.
38 kart "düzelt"; çoğuna yeni kanca önerisi var (chew ≈ çiğ, brake ≈
bırak, shake ≈ şeyh, sugar ≈ şu gar…). Kullanıcı hatalılara sonra bakacak.

**Üretim:** 100 görsel (+4 yeniden), ~7.800 kredi. Seçim: görselsiz,
düzeltme gerektirmeyen, kalite ≥2 kartlar (`tools/gorsel-sirasi.json`).
Düzeltilecek kartların görseli kanca netleşince — yoksa eski kancayı
resmeder. Dersler reçetede.

**Sete girme kuralı değişti:** sınıf ("tutan"/"kurtarılabilir") değil
**görsel** belirliyor. 32 kurtarılabilir kart incelemede "kalsın" çıktı
(key ≈ keyif, arm ≈ armut) ve görselleriyle sete girdi.

**İkinci parti (aynı gün):** kalan 66 hazır kart da üretildi (+2 yeniden:
`net` üstten kesik, `week` çok küçük), 5.100 kredi (bakiye 5.460 düştü;
360'ın kaynağı bilinmiyor). Set **266**. Görseli olmayan 34 kartın hepsi
"düzelt" ya da kalite 1 — kanca netleşince. Zayıf kalanlar: `draft`
(taslak yerine renkli ev çizdi), `valve` (boru kenardan kenara); istenirse
yenilenir (150 kredi). Magnific bakiyesi 6 Ekim sonunda 146.052.

İndirme ve inceleme ızgarası artık depoda: `tools/gorsel-indir.sh`,
`tools/gorsel-izgara.mjs`; adım adım akış `tools/gorsel-recetesi.md`'de.

**Kanca panosu** en fazla 104 kanca çiziyor; set 104'ü geçince tamamı
sığmıyor. Başlık/paylaşım metni çizilen sayıyı yazıyor (yalan yok). Çoklu
pano ileride.

**Site:** vitrin 20 kelime artık açık liste — set büyüdükçe kayıp
Google'daki adresleri kırmasın.

## 2026-10-07 — Telefon düzeltmeleri, favicon, İngilizce ana sayfa

- **Snake karşılaması yalnızca "Hemen başla"ya** (`/ingilizce/?basla=1`,
  `src/karsilama.ts`). Başka yoldan gelen başlamamış, girişsiz kullanıcı
  tanıtım sayfasına `replace` ile gidiyor; çıkış/hesap silme de `replace`.
  Geri/ileri gezintisi asla karşılama açmıyor. APK, ana ekran uygulaması
  ve geliştirmede karşılama her zaman açık (tanıtım sayfası yok). Döngü
  emniyeti: 5 sn içinde ikinci yönlendirme yapılmıyor. Ayarlar → Sıfırla
  artık kullanıcıyı uygulamada tutuyor.
- **Klavye:** `interactive-widget=resizes-content` artık global değil;
  yalnızca `Runner` (ders/egzersiz) açıkken (`src/klavye.ts`). Yazı alanlı
  pencereler (giriş, giriş yapıldı, hesap silme) telefonda üstte duruyor —
  altta olunca klavye sayfayı yukarı itiyordu.
- **"Giriş yapıldı" geri tuşunda tekrar çıkıyordu:** Google dönüşünde
  depoda zaten oturum varsa yeni giriş sayılmıyor.
- **Yükleme bildirimi kapalı** (`beforeinstallprompt` → `preventDefault`).
- **Favicon seti:** `npm run icons` → `public/favicon.ico` (16/32/48) ve
  `favicon-96x96.png`; site kökünde de `/favicon.ico`.
- **İngilizce ana sayfa** `/en/` (`site/sayfalar/anasayfa.en.html`), üst
  şeritte TR | EN seçici, ana sayfalarda `hreflang`. Kabuk metinleri
  `KABUK` sözlüğünde, küçük parçalar `EN_PARCA`da (eşleşmezse derleme
  durur). Seçici `hafizada-dil`i yazıyor — uygulama da o dilde açılıyor.
  Diğer sayfalar yalnızca Türkçe. **Ana sayfa metni değişirse iki dosya.**

## 2026-10-07 (akşam) — UX incelemesi ve geliştirme turu

Uygulama telefon boyutunda ilk açılıştan 2. güne denendi, rakipler
incelendi; plan: https://claude.ai/artifact/KLeXfAaCkf2sZRUbSbiPTR.
**Karar: ders içeriği kısaltılmıyor** (altı basamak, soru sayısı aynı);
yalnızca gereksiz dokunuş ve ekranlar azaltıldı.

Her madde **ayrı commit** — beğenilmeyen tek tek `git revert <commit>`:

| Commit | Ne |
|---|---|
| `d525928` | Tanışma kartında kelime okunuyor + dinleme düğmesi |
| `360b6ff` | Doğru cevapta 1,6 sn sonra kendiliğinden geçiş; yanlışta duruyor |
| `db9f020` | Dersteki ara ekranlar (`Gecis`) ve "BÖLÜM 1/2" etiketi kalktı; tek ilerleme çubuğu |
| `1612cdc` | Ana ekran: üyelik şeridi yok, ders kartında anlam yok, tekrarlı başlıklar düzeldi |
| `3673588` | Üyelik davetleri tek metin (`DAVET_METNI`, ders sonu + Ayarlar) |
| `64ee3cb` | Metin temizliği: "·" ve "—", uzun açıklamalar |
| `123d9a8` | Öğrenme testinde soru türleri karışık sıra (`kademeliKaristir`) |
| `dbca61b`, `e8619f1` | Ders sonu ekranı öğrenilen kelimeleri kancalarıyla gösteriyor |
| `f5eb450` | Egzersiz: "Hızlı pratik" + 3 hazır seçenek, ayrıntı "Kendin seç" altında |
| `5b1b607` | İlerleme: set çubuğu (X / 266), tek doğruluk satırı, sağlam kelimeler |
| `cffa160` | Ayarlar: sık kullanılanlar üstte, yedek/ölçüm/sürüm "Gelişmiş" altında |
| `7cf1e57` | Site: kahramanda mini ders, sarı şerit kalktı, tek slogan, "—" ayıklandı |

**Bilerek yapılmayanlar:**
- İlk derslere "en güçlü kancalar": `kart-inceleme.json`'a göre ilk 10
  kelimenin 9'u zaten kalite 3 (yalnızca `salt` 2). İçerik sırasına
  dokunulmadı.
- İlerleme'ye takvim: ısı haritası daha önce bilinçli kaldırılmıştı
  (bkz. `Progress.tsx` başı); yerine set çubuğu.
- **Web'de hatırlatma bildirimi (Web Push) — kullanıcı kararıyla YOK**
  (7 Ekim: "gerek yok"). Yapılmak istenirse gerekenler: VAPID anahtar
  çifti (gizli anahtar Supabase sırrı), `bildirim_abonelik` tablosu,
  gönderen işlev ve zamanlayıcı (pg_cron). Android uygulamasındaki
  yerel hatırlatma duruyor.

## 2026-10-07 (öğleden sonra) — Ders akışı üç küçük değişiklik

Kullanıcı istedi, onayladı:
- **Tekrar seçimi:** öğrenme testi bitince sırada tekrar varsa ders kendiliğinden
  tekrara geçmiyor; "Yeni kelimeler tamam! N kelime tekrar bekliyor" ekranı
  çıkıyor → [Tekrarı yap] / [Şimdilik bitir]. Bitir derse sayılan kelimeye
  tekrarları katmıyor; tekrarlar ana ekranda bekliyor. Olaylar:
  `tekrara_gecildi`, `tekrar_atlandi`. "Tekrar önce" derste değişiklik yok.
- **Soru türleri yine sıralı:** `123d9a8` (karışık sıra, `kademeliKaristir`)
  geri alındı.
- **Harf dizme kutuları büyük:** boyut kelime uzunluğuna göre (≤4 harf 64×72,
  5 harf 56×64, 6 harf 48×56, 7 harf 40×56); 360px telefona sığıyor.
- **Kelime üretme kuralları depoda:** `tools/kanca-kurallari.md` (CLAUDE.md'den
  bağlı) — başka makinede de aynı mantıkla üretilsin.

Yerelde geçici önizleme sayfasıyla denendi (1 kelimelik ders + 3 tekrar):
harf kutuları ve seçim ekranı doğru, "Şimdilik bitir" sayımı doğru.

## 2026-10-07 — Kanca cümlesi turu ve 100 yeni kelime

**Kural:** kanca ile anlam AYNI SAHNEDE ve birbirine bir şey YAPIYOR, mümkünse
saçma/abartılı. "gibi" benzetmesi ve "=" kalıbı yok. (Kanca yönteminin bilinen
kuralı: etkileşen, tuhaf imge akılda kalıyor.) Kullanıcının örneği:
"Pilav gibi kabarık yastık" → **"Biri yastığın üstüne pilav dökmüş."**

Durum (görselli 266 kart): **104 cümle "=" kalıbında** (89'u O/tanıdık,
10'u G, 5'i Y: "Bot = tekne", "Kap = fincan" — sahne yok), **21 cümle "gibi"
benzetmesi** (17'si G). Örnek öneriler (onaylanmadı):

| Kelime | Şu an | Öneri |
|---|---|---|
| pillow ≈ pilav | Pilav gibi kabarık yastık | Biri yastığın üstüne pilav dökmüş |
| ball ≈ bal | Bal damlası top gibi | Topa bal sürmüşler, eller yapış yapış |
| eye ≈ ay | Gözü ay gibi parlıyor | Ay gökten düşüp gözüne kaçtı |
| wing ≈ vinç | Vinç kolu kanat gibi | Vinç, kuşu kanadından kaldırıyor |
| moon ≈ mum | Ay mum gibi ışık verir | Aya kocaman bir mum dikmişler |
| pinch ≈ pençe | Pençe gibi çimdikler | Kedi pençesiyle kolumu çimdikledi |
| cup ≈ kap | Kap = fincan | Fincan kabın içine düşmüş |

**Durum (7 Ekim, Mac):** 1. adım yapıldı → `kanca-cumleleri.xlsx` (puanlar ve
öneriler `tools/kanca-cumleleri.json`, tablo `node tools/kanca-cumleleri.mjs`;
elle yazılan kararlar yeniden üretimde taşınır). İlk turda 204 öneri vardı;
kullanıcı "çok dağıttın" dedi ("Şort kısa" zaten iyi, fazladan öğe ekleme).
İkinci tur az dokunuşla yapıldı. Üçüncü turda "X bir Y" tanım cümleleri sahneye
çevrildi (kullanıcı: "Bot küçük bir tekne" zayıf → "Botla tekneye çarptık";
görsel maliyeti ölçüt değil). Görselsiz 34 kart da aynı mantıkla tabloya
eklendi (öncelik 0, en üstte; çoğuna yeni gerçek-kelime kanca). Son hal: 300 kart,
137 öneri (35 yeniden + 34 ilk kez çizilecek görsel).
Öneriler kısa: kanca + anlam + tek fiil, birbirine bir şey yapıyorlar.
Kancanın İngilizce başka kelimeye benzediği yerde dikkat: bot ayakkabı → "boot".
**1. iş BİTTİ (7 Ekim):** kullanıcı hepsini onayladı (lose: luzer → lazer,
"Kedi lazeri kaybetti"). 137 cümle + 43 kanca `kart-havuzu-300.xlsx`e işlendi,
`content/cards.json` yeniden üretildi. 69 görsel üretildi (+4 yeniden: floor,
torch kenara taştı; rinse prenses gibi; chalk gövdesiz el), 73 × 75 = 5.475
kredi. **Set 300/300.** Sahneler `tools/gorsel-sahneleri.json`'da. Yayında
(7 Ekim, iki depo push'landı).

**Yeni kelimeler (sıradaki):** 100 aday `yeni-kelimeler.xlsx` (veri
`tools/yeni-kelimeler.json`, tablo `node tools/yeni-kelimeler.mjs`; setle ve kendi
içinde çakışma denetliyor: bir kartın kancası başka kartın anlamı olamaz). 72
güçlü, 27 orta ses benzerliği. Kullanıcı hepsini onayladı (rob: "rob" yerine
"robot" → "Robot bankayı soydu"). Havuza 301-400 olarak eklendi (zorluk
çoğu Kolay; sınıf ses 3 → Tutan, 2 → Kurtarılabilir), sahneler
`tools/gorsel-sahneleri.json`'da. 100 görsel + 9 yeniden (book bükülmemiş, cow
kavun bal gibi, hat palet, tooth ×2 dişle basmıyor, tower/tie kenara taştı, doll
ürkütücü, rob "BANK" yazısı) = 109 × 75 = 8.175 kredi. **Set 400/400.**
Yayında (7 Ekim).


## 2026-10-18 — Üç bölüm planı: İngilizce · LGS · Kids (konuşuldu, kod yok)

Bu gün yalnızca konuşuldu; kod, görsel, kredi yok. Kararlar ve açık sorular
aşağıda. Site deposu bu makinede (Windows) 3 commit gerideydi, çekildi.
Magnific bakiyesi **81.465** (7 Ekim notu 130.152 diyordu; ~48.700 kayıt dışı,
büyük ihtimalle Instagram — kontrol et).

### Bölümler ve site

- **Sekme şeridi** (örnek: tidalcolors.com üst şeridi): her sekmede küçük
  "HAFIZADA" + büyük bölüm adı, seçili sekme beyaz ve sayfayla birleşik. Sıra
  **İngilizce · LGS · Kids**. Sitede ve uygulamada aynı şerit.
- Adresler: `/` = İngilizce (mevcut ana sayfa; Google'daki adresler bozulmasın),
  `/lgs/`, Kids için `/kids/` ya da `/cocuk/` (**açık**). Her sekmenin kendi menüsü.
- **Uygulama tek kalır** (`/ingilizce/`, kurulu PWA bozulmasın); bölüm profilde
  tutulur, "Hemen başla" bulunduğun sekmenin bölümüyle açar.
- **Renkler değişmeyebilir; her bölümün kendi temalı süsü var** (mevsim değil,
  bölüm): menü altında bayrak dizisi, logodan sarkan bir şey, şeritte silik desen.
  Kids: balon, yıldız, pastel boya, ABC küpü, uçurtma. LGS: kalem, cetvel,
  kronometre, optik form Ⓐ Ⓑ Ⓒ Ⓓ, "LGS'ye X gün" rozeti. İngilizce: sade (**açık**).
  Önerilen: kendi SVG çizimimiz, emoji değil (22 Eylül "Emoji marka değildir")
  — **onay açık**. Mevsim süsü (23 Nisan vb.) ileride aynı yapıya eklenebilir.
- **Kids = okuma yazma bilen çocuklar (2–6. sınıf).** Harf dizme ve yazılı kart
  kalır; cümle kısa, sahne çocuğa uygun, sıra konuya göre. 13 yaş altı: hesap
  veliden, ölçüm velinin onayıyla (KVKK; Play'e dönülürse Families politikası).

### Müfredat (araştırıldı)

MEB İngilizce programı Maarif Modeli'ne kademeli geçiyor (TTKB, 13 Ağustos 2025).
2026-27'de 8. sınıf **eski programda**; 7. sınıf yeni modelde.

| | Program | Gruplama |
|---|---|---|
| **LGS Haziran 2027** | eski | 10 ünite: Friendship, Teen Life, In the Kitchen, On the Phone, The Internet, Adventures, Tourism, Chores, Science, Natural Forces |
| **LGS 2028+** | Maarif | 8 tema: School Life & Education, Classroom Life & Learning, Personal Life & Well-Being, Family Life & Home, Neighbourhood & City & Social Life, World & Culture, Nature & Global Problems, Universe & Future |
| Kids 2–4 (Maarif) | yeni | 6 tema: School, Classroom, Personal, Family, Homes & Neighbourhood, City & World (5. sınıfta +Nature, +Universe) |

Kararlar: LGS bir **kelime havuzu**; her kelime hem eski ünite hem yeni temayla
etiketlenir (2027'de ünite görünümü, 2028'de tema). 8. sınıf tahmini **~1.000
kelime** (ingilizceciyiz'de yalnız 1. ünite ~149). LGS'de çok **kalıp ifade**
(hang up, do the laundry) ve çok tanıdık kelime (internet, download) var.
Kaynak: **MEB ders kitaplarının sözlükleri** (EBA PDF) — siteler yalnız ünite adı veriyor.

### Kart türleri, seviye

- **Kanca kartı** (ses benzerliği + sahne) ve **Resim kartı** (kanca yok;
  anlamı canlandıran sahne + kısa cümle). Önce kanca zorlanır
  (`kanca-kurallari.md`), çıkmazsa resim kartı. Girişte seçim: "Sadece
  kancalılar" / "Hepsi (kancalı + resimli)" — **isim açık**. LGS'de varsayılan
  "Hepsi" (sınav bütün kelimeleri ister).
- **Seviye 1–3** (A1/A2/B1 + sıklık). Üyelikte sorulan seviye
  (`uyelik.ts` `SEVIYELER`) **kaydediliyor ama hiçbir yerde kullanılmıyor**;
  başlangıç noktası olacak: Hiç bilmiyorum → S1 baştan; Biraz → S1, bilinenler
  hızlı geçilir; Orta → S2 + 2 dk tarama ("Bunu biliyorum" üstüne). LGS'de
  "Hangi ünitedesin?" sorusu daha işe yarar olabilir (**açık**).
- Kartta yeni alanlar: bölümler, seviye, konu (`kart-inceleme`'deki 18 kategori),
  LGS ünite/tema, tür (kanca/resim/ifade). Ortak kelimenin kartı ve görseli tek.

### Güvenlik kuralı — Kids ve LGS (kullanıcı, 18 Ekim)

Kanca, cümle ve görselde kötü çağrışım yok: silah/şiddet/suç, alkol/sigara/gece
hayatı, din/siyaset, korku/ölüm/kan, engel-beden-görünüşle alay, romantik ima,
taklit edilebilir tehlike. Kural `kanca-kurallari.md` ve `gorsel-recetesi.md`'ye
yazılacak; görsel prompt'una çocuğa uygunluk satırı. Mevcut 400 kartta cümle
taramasında çıkanlar: `gun` (silah sesi), `night` (nayt klup), `shake` (şeyh),
`slap` (tokat), `rob` (banka soygunu), `eat` ("it"), `referee` (polis, sınırda).
Görseller ızgarayla gözden geçirilecek (bedava). Ortak kelimede yalnız cümle
sorunluysa bölüme özel cümle; görsel de sorunluysa yeniden üretim. Bazı kelimeler
Kids'e hiç girmez (`gun`).

### Öğrenme sistemi

Üç ayrı sistem yok; çekirdek (merdiven, aralıklı tekrar, ölçüm) tek, bölüm
kelimeyi ve birkaç ayarı belirler. Yalnız içeriğin zorladıkları: resim kartı
akışı (kanca basamağı yerine sahne), kalıp ifade kartı (LGS), seviye + tarama,
ünite/konu seçimi, **cümle içinde 4 şıklı soru** (LGS'nin ölçtüğü şey; en
değerli tek ekleme, görsel kredisi istemez), Kids'e yıldız/rozet + veli özeti.
Bilerek yok: lig, sıralama, sosyal (4 kayıtlı kullanıcı; önce ölç).

### Görsel maliyeti (fiyatlar `simulate_cost` ile, 18 Ekim)

Nano Banana Pro 1K da 2K da **75**, 4K 150; `images_split_grid` **bedava**.
2K'da **2×2 ızgara** → 4 kart × 1024×768 → **~19 kredi/kart** (aynı model, seed,
referans). Ucuz modeller (stil kayabilir): Flux.2 Klein 30, Seedream 5 Flash 35,
Nano Banana 50, NB2 Lite 60, Z-Image 5. Tahmin: açılış ~550 görsel ≈ 17.000,
hedeflerin tamamı ~1.300 görsel ≈ 40.000 (eski yöntemle ~165.000 — bakiyeye
sığmaz). **Üretim en sona**; önce ~300 kredilik deneme (Pro 2×2 ×2, Z-Image ve
Klein 4'er kart), kullanıcı onayıyla.

### SEO (Google'da "hafizada.com")

- İkon görünmüyordu: dosyalar doğru, **Google'ın favicon servisi ikonu zaten
  döndürüyor** (beyin); favicon 7 Ekim'de geldi, arama sonucu yeniden taramayla
  güncellenir. Search Console → URL denetimi → ana sayfa → dizine eklenmesini iste.
- Sonuç altında Gizlilik / İletişim / Kullanım koşulları çıkıyor: güçlü başka
  sayfa yok. Öneri: yasal sayfalara `noindex`; asıl çözüm içerik.
- İçerik: kelime sayfaları 20 → 400 (15 Kasım kararı öne alınabilir), LGS 10
  ünite sayfası (önemli 20 kelime + tam liste + üyeliksiz mini test + PDF +
  "uygulamada çalış"), "LGS'de en çok çıkan kelimeler" (çıkmış sorulardan,
  rakiplerde yok), Kids sınıf ve konu sayfaları + yazdırılabilir kartlar,
  görsel site haritası, ağaç şeklinde iç bağlantı, öğretmenler dağıtım kanalı.
  Hepsi aynı kelime verisinden `tools/site.mjs` ile üretilir.
- **Search Console (18 Ekim, son 3 ay):** dizinde 32 sayfa (5 dışarıda: 3
  yönlendirme — normal; 2 "keşfedildi"). 410 gösterim, **3 tıklama** (hepsi ana
  sayfa), ortalama konum 11,6 (2. sayfa başı); %80 mobil. Gösterimin çoğu kelime
  sayfalarında: `boat` 128 ("boat ne demek" 104), `door` 49, `full` 34, `salt`
  24; blog "Türkçeye benzeyen kelimeler" 51. Kelime sayfaları **0 tıklama**:
  "X ne demek" aramasını Google kendi çeviri kutusuyla yanıtlıyor (tıklamasız
  arama) ve sayfa ince (~100 kelime). Sonuç: kelime sayfaları zenginleşmeli
  (Türkçe harfle okunuş, İngilizce örnek cümle + çevirisi, ünite/konu bağı, mini
  test, görsel) ama asıl hedef Google'ın kutuyla cevaplayamadığı aramalar:
  "8. sınıf 1. ünite kelimeleri", "İngilizce hayvan isimleri resimli",
  "Türkçeye benzeyen İngilizce kelimeler". Kullanıcı ana sayfa, `/kelimeler/`,
  `/blog/` için dizine ekleme istedi (18 Ekim). Favicon tüm alan adı için tek;
  kelime sayfaları da yeniden taranınca gelir.

### Müfredat kelimeleri çıkarıldı (18 Ekim akşam)

Ders kitaplarının **sözlük sayfaları** ayıklandı → `tools/mufredat/`
(`sozluk-ayikla.mjs` → `sozluk.json`, `karsilastir.mjs` → `mufredat.json`,
`excel.mjs` → Excel). Excel Masaüstü'nde `mufredat-kelimeleri.xlsx` (depoda değil).
PDF'ler depoda değil (1,3 GB); kaynak ingilizceciyiz.com sayfalarındaki Drive
bağlantıları (OGM Materyal yalnız lise; EBA'da doğrudan bağlantı bulunamadı):

| Sınıf | Kitap | Program | Sözlük | Drive id |
|---|---|---|---|---|
| 2 | MEB | Maarif | s.129, `kelime : anlam` | `1OEt1Uzc9q9jXTx8AP2JznL_3R0xPfTV2` |
| 3 | MEB | Maarif | s.149 | `1jbDlpaMssHkGWfz1KMn1qdAqOC_x6Qag` |
| 4 | MEB | eski | s.143, yalnız kelime | `1LVc4oXVAL96m9HB8VA1EU6uBTRylyYp7` |
| 5 | MEB | Maarif | s.167 | `1S0r_qzFpOcKCboIByiUB75d_YzxOkqu5` |
| 6 | MEB | Maarif | s.160, `(n)` etiketli | `1xVr89kpZBFda8d6VABk4bHfYJliyXZp0` |
| 7 | Bilim ve Kültür (2026-27 onaylı) | Maarif | s.189, `kelime - anlam` | `17Ckfx2kDGQT3t3sKdgGbQZ03Jzn7Jgf3` |
| 8 | Bilim ve Kültür | eski | s.169, yalnız kelime, 10 ünite | `1SXdk_3FU-GUOz5XcWV3f6z64F3vuCp1e` |
| 8 | MEB Mastermind | eski | s.142–151, ünite başına numaralı 40 | Mediafire `51k3o67mbio5ccs` (tarayıcıdan elle) |

İndirme: `https://drive.usercontent.google.com/download?id=<id>&export=download&confirm=t`;
metin `pdftotext -layout -enc UTF-8 -f <sayfa> -l <son>`. Mediafire bağlantıları
(MEB 7 ve 8 eski) komut satırından inmiyor.

**Sayılar (iki 8. sınıf kitabıyla):** 1.762 benzersiz kelime/ifade (1.453 tek
kelime, 309 kalıp ifade). Kids (2–6) 1.277; LGS çekirdeği (7–8) 604; **8. sınıf
eski program 429** (10 ünite, ünite başına 55–72). **Mevcut 400 kartın 191'i
müfredatta** (168'i Kids, 43'ü LGS); 209'u hiçbir sözlükte yok (genel
İngilizce). Yeni kart gereken tek kelime Kids + LGS: **~1.262**. Sınıf başına
ilk kez geçen: 2→238, 3→298, 4→85, 5→318, 6→338, 7→153, 8→332.

**Dikkat:** sözlükler yalnız o yılın **anahtar** kelimeleri. 8. sınıfta Bilim ve
Kültür ünite başına ~20, MEB 40 kelime veriyor; ingilizceciyiz'in 1. ünite listesi 149 (kitaptaki
bütün kelimeler). LGS ünite sayfaları için 8. sınıf kitabının metninden ünite
ünite tam kelime çıkarmak gerekecek (temel kelimeleri alt sınıf listeleriyle
eleyerek). Ünite/tema eşlemesi 6. ve 7. sınıfta yaklaşık: sayfa iki sütun ×
iki tema dizilmiş, sütun okuması bazı kelimeleri komşu temaya yazıyor.

**Müfredat farkı — öneri:** LGS sorusu yalnız 8. sınıf programından. Öğrenciye
"Hangi yıl LGS'ye gireceksin?" sorulur: **2027** → eski 8. sınıf 10 ünite;
**2028+** → Maarif 8. sınıf (kitap 2027-28'de çıkacak; o zamana kadar Maarif
5–7 + eski 8 kesişimi). Kelime tek havuz, her kelimede iki etiket (ünite ve
tema). Kids tamamen Maarif temalarıyla (2026-27'de yalnız 4. sınıf eski
kitapta; kelimeleri konu ile temaya bağlanır).

## 2026-10-19 — LGS havuz analizi, bölüm kilidi, satış notları

Kullanıcı: "LGS havuzu düşük geldi; sınavda 6–7. sınıf kelimeleri de çıkıyor mu?"
İnternette "LGS kelimeleri" diye aranınca her kaynak "8. sınıf ünite kelimeleri"ne
çıkıyor; sınavdan sayım yapan yok. Biz iki kaynağı birleştirdik (kredi yok).

**Yöntem** (`tools/mufredat/lgs-havuz/`, betik başlıkları nasıl yeniden
üretileceğini yazıyor):
- 8 sınav (LGS 2018–2025 İngilizce) PDF → metin (pypdf; bu Mac'te pdftotext yok).
  Kelimeler kök hâline getirildi (basit çekim + düzensiz fiiller).
- **Tam ünite listeleri:** ingilizceciyiz.com 8. sınıf 1–10. ünite, toplam 1.294
  satır, **1.075 benzersiz** (bizim sözlük listemiz 418). Fark: biz kitabın
  sözlük sayfasını almıştık, onlar kitapta geçen bütün kelimeleri.
- Elenenler: durak kelimeleri (the, of, can…), soru talimatı (following, blank,
  according…), **temel** = Oxford A1 ve müfredatta 2–4. sınıf ya da hiç yok
  (friend, go, phone — 8. sınıf bunları biliyor).

**Sonuç — katmanlar:**

| Katman | Kelime | Sınavda geçen |
|---|---:|---:|
| A — mevcut 8. sınıf sözlüğü | 416 | 94 |
| B — tam ünite listesinden ek | 711 | 92 |
| C — sınavda çıkmış 5–7. sınıf (temel olmayan) | 59 | 59 |
| D — sınavda çıkmış, müfredatta yok (A2+) | 39 | 39 |
| **Yeni LGS havuzu** | **1.225** (465'i ifade) | |

- **Evet, sınavda alt sınıf kelimeleri çıkıyor:** C katmanı ve ayrıca 310 temel
  kelime (friend, birthday, help…). Ör.: rule, secretary, visit (5. sınıf), news,
  train (7.), social, mark, activity (6.), hobby, camping, tidy.
- Mevcut 418'in yalnız 94'ü sınavda geçmiş; sınav kelimelerinin büyük kısmı
  listemizin dışında → "LGS kelimeleri" = 8. sınıf sözlüğü tanımı dar.
- **Kartı olmayan 776:** 381 tek kelime (15'i çekimli tekrar; CEFR: a2 132,
  b1 64, yok 111) + 395 ifade (75'i sohbet kalıbı → ünite kalıbına; kalan 320'nin
  çoğu tanıdık birleşim → kalıp/test; gerçek kart ~100). **Tahmin: ~450 yeni kart.**
- Rakiplerde olmayan site sayfası fırsatı: "LGS'de gerçekten çıkmış kelimeler,
  kaç sınavda geçtiğiyle" (D/C katmanı dahil).

**Çocuk için Genel + LGS'den gelebilecekler:** Çocuk = 2–6. sınıf müfredatı
1.277 kelime. Genel kartında 168, LGS kartında 63, yeni LGS havuzunda (kartsız)
132 → **~360 hazır ya da LGS ile birlikte üretilir.** Müfredat dışı ama çocuğa
uygun başlangıç kelimeleri de var (Genel 74: car, boat, ball, sugar…; LGS 58:
concert, secret, oven…) — güvenlik taramasından geçerse (gun gibi elenir) Çocuk'a
bonus. Geriye Çocuk'a özel ~900 yeni kart kalıyor (çoğu Aşama 7c'de Genel'le ortak).

**Kullanıcı kararları (19 Ekim):** KARARLAR 13 (odak LGS 2027), 14 (üye kendi
bölümünde kalır), 15 (LGS havuzu büyür, Genel'e akar). Test üretimden önce,
kullanıcının giriş yaptığı Chrome oturumundan; üst menüde bozukluk var.

### Satış notları (öneri, karar yok)

Bugünkü site satış için değil "ücretsiz" için yazılmış:
- **Kök (`/`) Genel'i satıyor, bu yılın ürünü LGS.** Alıcı veli, kullanıcı 8.
  sınıf. Öneri: ana sayfa üstünde LGS'ye görünür giriş (geri sayım + "LGS
  kelimeleri" düğmesi) ya da `/` ilk ekranında iki büyük kapı (LGS / Genel).
  Google adresleri bozulmaz.
- **"Ücretsiz · Reklamsız" her yerde** (hero, SSS "Ücretli mi? Hayır", alt bilgi).
  Ödeme gelmeden önce dil değişmeli: "Ücretsiz başla" (ör. ilk ünite / ilk 50
  kelime açık) + tam erişim ücretli. SSS'deki "Hayır" kaldırılır.
- **"8. sınıfın bütün İngilizce kelimeleri"** (veliler paragrafı) bugün 418 ile
  doğru değil; havuz büyüyünce "1.200'e yakın kelime ve kalıp, sınavda çıkmış
  olanlar işaretli" güçlü ve doğru bir vaat olur.
- Veli için kanıt: veli özeti (haftada kaç kelime, ünite testi sonucu),
  örnek ünite, "sınav verisinden" rozeti. Sosyal kanıt henüz yok (4 üye).
- Bölüm kilidi (KARARLAR 14) ürünleri ayırıyor → ayrı fiyat: LGS paketi (sınava
  kadar), Genel (aylık/yıllık), Çocuk (veli). Fiyat kararı kullanıcıda.

**LGS platformu farklı renk/tasarım mı?** Öneri: iskelet aynı, **tema farklı** —
sitedeki gibi LGS vurgusu mavi (`#5ec8ff`), Genel sarı, Çocuk turuncu; LGS'ye özgü
öğeler (geri sayım, ünite ilerleme çubuğu, "sınavda çıktı" rozeti). Üye kendi
bölümünde kaldığı için "bu benim LGS ürünüm" hissini güçlendirir; bileşenler
ortak kaldığı için bakım iki katına çıkmaz. Karar kullanıcıda.

## Sırada

### 2 Ocak: INSTAGRAM YAYIN KANALI (BURADAN DEVAM)
- **KARAR (Hasan):** esas olan `Hafizada-Ingilizce-Uygulama-Plani-2027-01.pdf`; ondan sapılmaz. Kanal adı "Hafızada İngilizce | Ücretsiz Dersler", hitap **"siz"**, haftada **5 mesaj**: Pzt tavsiye, Çar anket, Cmt 14 kelimelik kitapçık, Paz sabah sesli tekrar, Paz akşam 14 soruluk mini sınav. Yorumları Hasan yanıtlar.
- Ses: bütün sesler Serkan, Hasan'ın verdiği metin aynen, başta "aklıma geldi" ses logosu.
- Site: `/kanal/` bölümü diğer sistemden bağımsız (`/kanal/50-kelime/`, `/kanal/2026-12-26/`, `#dinle`, `#sinav`). Site üretimi bu klasörü silmez.
- **Durum:** her şey hazır. Site bölümü YAYINDA (2 Ocak, bağlantılar denendi). Hasan "açalım" deyince: telefondan kanalı açar, mesajları atar → bio. Mesajlar masaüstünde `Yayin Kanali - 50 Kelime/KANAL-MESAJLARI.txt`.
- Araçlar: `tools/kitap-pdf/hediye.mjs [hafta başı Cmt]` (kitapçık + sayfa), `ders.py` (sesli ders), `kanal.mjs [site klasörü]` (toplar).
- **Kanal açılınca:** katılım bağlantısı `tools/kitap-pdf/kanal.json`a yazılır → `hediye.mjs`, `hediye.mjs 2026-12-26`, `kanal.mjs <site>` → push; "Kanala katılın" düğmesi çıkar.
- **Ölçüm:** kanal sayfaları `olaylar` tablosuna isimsiz olay yazar (platform `kanal`), Clarity de var; "Reddet" ikisini de durdurur. Rapor: `tools/kitap-pdf/olcum.sql`.
- **Takvim (Hasan, 2 Ocak):** 2–3 Ocak açılışa özel. 3 Ocak: 11.00 kitapçık, 13.00 ses, 16.00 tanışma anketi (5 seçenek, "Günlük konuşma" dahil), 20.30 sınav. 4 Ocak'tan itibaren normal düzen: 4 tavsiye, 6 anket ("nerede zorlanıyorsunuz"), 9 kitapçık (2–8 Ocak), 10 ses + sınav.
- **Yapılacak (satıştan önce):** `1400-ingilizce-kelime-hasan-ozdemir.pdf` içinde de ~2.100 yerel bağlantı var; `uret.mjs`te hediye.mjs'deki gibi `<base>` kaldırılacak. Yayında değil.
- Sonraki hafta 9 Ocak: kitapçık (2–8 Ocak kelimeleri), 10 Ocak ses + sınav. Yatay YouTube videosu (`ders-youtube.mp3`) ileride.
- **Karusel çakışması (2 Ocak 16:30):** Business Suite'teki eski 20 Aralık planı unutulmuştu; kalan tek eski gönderi (5 Ocak) silindi. Planlamadan önce HEM Instagram takvimine HEM Business Suite'e bak. 2 Ocak akşamı hepsi kontrol edildi, çakışma yok.

### 30 Aralık kararları (Hasan) ve durum
- **Ders 4 aşama + PDF + "Kelime kitabım" CANLIDA** (main 5879ec3, site 1e55bbd). İlk soru "Anlamını seç" (dirt → kir); "İngilizcesini seç" yalnız Egzersiz'de. Ayrıntı main'deki NOTLAR'da; `kitap` dalına ileride `main` birleştirilecek.
  "Ders içeriği kısaltılmaz" (7 Ekim) kararı ana ders için bununla değişti; bütün aşamalar Egzersiz'de duruyor.
- **Kitap satışı ertelendi**, `kitap` dalı bekliyor, yayınlanmaz. Satışa geçilirse uygulamadaki PDF'ler kapanır (`PDF_ACIK = false`).
- **Videolar:** kelime girişi 1.5x, kalıp girişi 1.4x, gövde 1.2x, kapanış 1.4x. "Bir daha asla unutmayacaksın" açılışı KARAR 21'in bilinçli istisnası.
- **Karuseller:** 2 günde bir 16:30, 31 Ocak'a kadar hazır. Kelimeler yalnız paylaşılmış videolardan; Şubat'tan itibaren en baştan sırayla, zayıflar ve kullanılanlar atlanarak (liste instagram/NOTLAR.md'de).
- **Sistem postu** 30 Aralık 16:30'a planlı. Instagram bio ve YouTube kanal açıklaması LGS'siz yenilendi. YouTube'da videolar 31 Ocak'a, Gönderiler karuselleri 30 Ocak'a kadar planlı.
  Instagram ve Story'de Meta günlük sınır koydu (429); kalanlar DURUM.md'de.
- Planlama durumu: `instagram/varliklar/plan11/DURUM.md` (yalnız ana bilgisayarda).


### 2 Ocak 2027: durum ve sıradaki planlama
- **Instagram 19 Ocak'a kadar planlı, Story 31 Ocak'a kadar, YouTube 31 Ocak'a kadar.** Sınır: aynı anda 45 planlı gönderi. **9 Ocak'ta 20–26 Ocak (18), 15 Ocak'ta 27–31 Ocak (12)** planlanacak; ayrıntı `instagram/varliklar/plan11/DURUM.md`.
- **Ölçüm:** 7.933 takipçi. wish + count (31 Ara) 22,4 B izlenme, 565 takip, reklamsız. Reklamsız günlük takip: 14–30 Kas 18, 1–9 Ara 54, 20–31 Ara 82, 28–31 Ara 170. Kısa videolar (16–17 sn) daha çok izletiyor. YouTube 100 abone, videolar 1.000–1.300'de duruyor; ay sonuna kadar dokunulmayacak (Hasan).
- **Konuşuluyor, karar YOK:** yayın kanalı + ücretsiz 50 kelimelik PDF (kelimeler paylaşılan ve iyi tutanlardan; haftalık 3 paylaşım önerisi Hasan'a yetersiz geldi). Kitlenin %56'sı 45+. Şirket/satış da konuşuluyor.

### BURADAN DEVAM — 29 Ara: SATIŞ ERTELENDİ (şirket/vergi netleşene kadar), videolar "takip et"
**KARAR (Hasan, 29 Ara):** şirketsiz satış riskli göründüğü için Shopier satışı ertelendi; iptal değil. `kitap` dalı hazır bekliyor, yayınlanmıyor.
**Videolar:** Ocak'ın bütün Instagram videoları "takip et", YouTube videoları "abone ol" kapanışına çevrildi (`kapanis.json` durum `once`).
Kitap kapanışlı halleri silinmedi: `instagram/varliklar/kitap-kapanisli-yedek/` (video, icerik, takvim, plan). Satış açılırsa oradan ya da durum `satista`.
**Videolar HAZIR ve kontrol edildi (29 Ara):** Instagram 66 video + 7 karusel, YouTube 66 video; 30 Ara – 31 Oca. HİÇBİRİ PLANLANMADI, Hasan "başla" diyecek.
**Sıra ("başla" gelince):** Instagram 1. hafta → YouTube 1. hafta → Instagram 2. hafta … (Reels/YouTube 12:00 ve 20:00, Story 13:00 ve 21:00, karusel 16:30).
**SONRA ders sistemi (KARAR, Hasan 29 Ara; 7 Ekim "ders içeriği kısaltılmaz" kararının yerine):** ana ders 4 aşama: kartı gör → anlamından seç (3) → harf dizme (4) → yazma (5).
Eşleştirme, çoktan seçmeli, dinleme, cümle Alıştırmalar'da açık kalır. Ders sonunda "İstersen tekrar için PDF'ini indir" (o dersin kelimeleri);
profilde "Kelime kitabım": öğrenilen kelimeler 100'lük ciltler, hepsini bitiren kendi bölümünün tam PDF'ini alır. PDF telefonda üretilir, sunucuda durmaz.
Sistemin gerisi aynı kalır. Üyesiz + üye olarak uçtan uca test edilip YAYINA ALINACAK (Hasan "başla" deyince). Satışa geçilirse PDF kalkar.
**Durum okuması (29 Ara):** Instagram 7.128 takipçi; 28 günde Instagram'dan gelen 63 cihaz ders başlattı, 18'i bitirdi, 6'sı başka gün döndü.
Search Console 28 gün: 245 gösterim, 2 tıklama, 90 sayfa dizinde. YouTube 28 gün: 31,1 B görüntüleme, 89 abone.

### 28 Ara: SİSTEM YAYINA HAZIR, Shopier bağlantısı bekleniyor (SATIŞ ERTELENDİ, yukarı bak) (dal `kitap`, CANLIYA ALINMADI)
**"YAYINLA" DENİNCE (sırayla):** 1. Shopier bağlantısını `site/shopier.txt`'ye yaz (tek satır; yanlış adres derlemeyi durdurur).
2. Test hesabı + HFZTEST kodlarını sil (SQL aşağıda). 3. `kitap` → `main` birleştir, push (uygulama otomatik yayın; 28 Ara'da çakışma yoktu).
4. `npm run site -- ../hasanozdemiryz-blip.github.io`, commit + push. 5. Canlıda telefon + bilgisayar kontrolü. 6. Hasan gerçek sipariş verir, teslim denenir.
7. Bio, sabit video. 8. Depoyu gizli yap (Koşullar'dan GitHub paragrafı çıktı).
**Uçtan uca test (28 Ara, yayın düzeninde derleme, gerçek Supabase):** kodsuz Bölüm 1 / kilitler, kayıt + e-posta, yanlış kod, onay bağlantısı,
giriş, uydurma/kullanılmış/doğru erişim kodu, 2-60-117. bölümler, 4 alıştırma açılışı (ters seçmeli sonuna kadar), Çalıştım, Hatırla, ad kaydı,
çıkış, şifre sıfırlama, ilerlemenin geri gelmesi, hesap silme: HEPSİ GEÇTİ. Deneme hesabı silindi. Denenmeyen: e-postadaki 6 haneli
kodun doğru haliyle girilmesi (posta kutusu yok; bağlantı yolu denendi), gerçek Shopier siparişi.
**Kodlar:** 100 gerçek kod veritabanında; liste YALNIZ bu bilgisayarda: `kodlar/2026-12-27-genel.csv` (depoda yok).
**Yasal metinler** kitaba göre yenilendi (Shopier siparişi, erişim kodu, Hesabım); Hesabım'a "Kullanım istatistikleri" anahtarı eklendi.
**Shopier paketi:** metin `tools/shopier-urun.md`, görseller `node tools/shopier-gorsel.mjs` → `kitap-cikti/shopier/`.
**YouTube (Ocak):** eski 66 video kitap kapanışıyla yenilendi: `instagram/cikti/youtube-ocak-2027/`, 30 Ara – 31 Oca, günde 2;
başlık/açıklama `instagram/varliklar/youtube/plan.json` sira 33–98. Üreten: `instagram/varliklar/plan10/kur.mjs`. YÜKLENMEDİ, PLANLANMADI.
**Planlama SONRA (Hasan, 28 Ara):** Instagram ilk hafta betikleri hazır (`instagram/varliklar/plan9/planlama/`), hiçbir şey planlanmadı.
Videolar "kitabımız çıktı" diyor: satış açılmadan yayınlanmaz.
**Hasan'dan:** Shopier hesabı/ürünü, PDF'i alıcıya iletme yolu (Drive önerisi), eski ~14 üyeye kod kararı, vergi (mali müşavir).

### BURADAN DEVAM — 27 Ara (akşam): KİTAP SİSTEMİ BAŞTAN SONA TAMAMLANDI (dal `kitap`, CANLIYA ALINMADI)
Hasan Ocak videolarına baktı, beğendi. **Instagram planlaması için ONAY YOK**, ayrıca sorulacak (Reels planı 29 Ara'da bitiyor).
**Yapılanlar:**
- **PDF'in tamamı:** `node tools/kitap-pdf/uret.mjs "Ad Soyad"` → 1.369 sayfa, 117 bölüm, ~44 MB, ~30 sn. Sıra `content/kitap.json`;
  Hatırla seçimi uygulamayla aynı (`secim.mjs`, testi `src/kitap/pdf-secim.test.ts`). Yeni: tıklanan "Bölümler" listesi (2 sayfa).
  Bölüm bağlantıları `hafizada.com/ingilizce/?k=<n>`. Çıktı `kitap-cikti/` (depoya girmez). Eski örnek: `instagram/kitap/telefon`.
- **Okunuş:** 1.403 kelimenin hepsinde var (`tools/okunus-ek.txt`, 27 Ara'da 978 yeni; yaklaşık, Claude yazdı).
- **Teslim:** `node tools/teslim.mjs "Ad Soyad" <sipariş no>` → PDF + sıradaki boş kod + müşteri mesajı; defter `kodlar/teslim.csv`.
  Aynı sipariş ikinci kez yeni kod harcamaz. PDF 44 MB: e-posta ekine sığmaz, bağlantıyla gider.
- **Uygulama:** Hesabım ekranı (`?s=hesap`: kitap durumu, ad, şifre, ses, yardım, çıkış, hesap silme). Şifre sıfırlama dönüşü,
  `?giris=1` ve yarım kalan kayıt kodu kitap uygulamasında ÇALIŞMIYORDU, eklendi. Hesap silinince kod boşa düşer, aynı kodla dönülür.
- **Site:** "Shopier ile güvenli alışveriş" notu (ilk ekran + fiyat kartı); üst menü/alt bilgi "Kitabı al"; `/basla` → ana sayfa;
  `/en/` kapalı → `/`; blog, kelime, konu sayfalarındaki "ücretsiz platform" sözleri kitaba çevrildi; Kullanım Koşulları ücret maddesi yeni.
  **Karar (Hasan, 28 Ara):** sitede "550'den fazla kelimede çağrışım" gibi sayı YAZILMAZ; söz "hafıza teknikleri ve görsellerle", cümleler kısa.
  **Karar (Hasan, 28 Ara):** "ilk 100 kişi" DENMEZ, yalnız "Tanıtım fiyatı" (199 TL).
- **Ana sayfa ilk ekran cümlesi GEÇİCİ (28 Ara):** "Kelimeleri hafıza teknikleriyle öğren, resimlerle gözünde canlandır. Online sistemimizde…"
  Hasan'ın içine tam sinmedi, sonra yeniden bakılacak. Başlık ve üstündeki "Hafıza teknikleri ve görsellerle" KALIYOR. Cümlede geçsin: hafıza teknikleri, görselleştirme, online sistem, sesler, alıştırmalar; robotik olmasın.
**Karar bekleyen (Hasan):** (1) Shopier ürünü + bağlantısı (`KITAP_AL`), (2) PDF'i alıcıya hangi yolla vereceğiz (Drive bağlantısı?),
(3) eski Kullanım Koşulları "kullandığın özellikler ücretli hale getirilmez" diyordu; eski ~14 üyeye ücretsiz kod verilsin mi,
(4) 4 örnek sayfa yerine tanıtım videosu, (5) vergi, bio, sabit video.
**Çıkış günü listesinde 4. madde (PDF'i kitap.json'a çevirme) BİTTİ.** Gizlilik/KVKK metinleri çıkıştan önce kitaba göre gözden geçirilecek.

### 27 Ara (gündüz): DURUM OKUMASI + Hasan'ın araştırması bekleniyor (yalnız okundu, hiçbir şey değişmedi)
**Bekleyen:** Hasan ChatGPT Plus ile derinlemesine araştırma yaptırıyor (yeni kelimeler de çıkabilir). Bitince dosyayı
klasöre atacak, birlikte değerlendirilip ÖYLE yapılacak; o zamana kadar üretim yok.
**ACİL:** Reels planı 29 Ara'da bitiyor (son k830/c830). 30 Ara'dan sonra yalnız karusel planlı.

**Instagram (27 Ara, Business Suite + Instagram paneli):** 6.903 takipçi (30 Kas 4.371, 20 Ara 6.639).
- Günlük görüntüleme / profil ziyareti: 1–9 Ara reklamsız 3.660 / 39 · 13–19 Ara reklamlı 6.125 / 147 · 20–26 Ara reklamsız 4.030 / 43.
  Reklam bitince (20 Ara) günde ort. 38 takip (20–25 Ara).
- Çağrışım (20:00; 1–26 Ara, reklamlı stretch hariç): video başına ort. 39 takip; izlenme ortancası 1–13 Ara 2.423, 20–26 Ara 1.706.
- Kalıp (12:00; 1–26 Ara): video başına ort. 12 takip, izlenme ortancası 1.522. En iyi "Fikrini söylerken" (22 Ara): 3.047 izlenme,
  129 kaydetme, 45 paylaşım, 82 takip. İyi: Ders çalışırken, Tatilde, Tamirde, Kışın, Davette.
  Zayıf (~500): Pastanede, Çamaşır, Çiftlikte, Bahçede, Evcil hayvanla, Deney yaparken.
- Karusel 20/22/24/26 Ara: 911 / 877 / 1.002 / 558 görüntüleme, toplam 44 kaydetme, 1 takip. Story 35–55 (takipçinin %1'inden az).
- **Takipçi yaşı: %82'si 35+, %57'si 45+; kadın %56,6.** Türkiye %44,5. Aralık reklamı 18–34'e verilmişti; biyografide hâlâ LGS yazıyor.
**Site:** son 7 gün 257 profil ziyareti → 11 bağlantı dokunuşu (%4). Clarity 7 gün: 15 oturum, 13 kişi, etkin süre 3,2 dk
(yalnız çerez kabul edenler). 14–27 Ara Instagram'dan ilk kez gelen 37 cihaz: 9'u ders bitirdi, 3'ü başka gün döndü.
27 Ara'da kodlu kayıtla ilk gerçek e-posta üyesi geldi (iki günde 3 ders). Search Console 28 gün: 226 gösterim (154'ü /kelime/brother/), 2 tıklama.

**ÖNERİLER (Claude; Hasan ONAYI YOK, araştırmayla birlikte konuşulacak):**
1. Kitap dili 35+ yetişkine göre (büyük yazı, sade dil); LGS biyografiden çıksın.
2. Kalıpta mekân yerine konuşma konuları: itiraz, rica, özür, telefonda konuşma. Asansör ikinci sırada.
3. Satıştan önce bağlantı dokunuşu artsın: video sonunda kitap sayfası + "ilk bölüm ücretsiz, profilde" (satış sayfası açılınca).
4. Yeni reklam 35+ yaşa denensin, satış sayfası açılınca.

**ChatGPT'nin ilk raporu:** `YENI-ARASTIRMA-NOTLARI-2026-12-27.md` (kök klasör, git'e eklenmedi, yalnız bu makinede). Değerlendirme:
- **SATIŞTAN ÖNCE DÜZELT:** `site/sayfalar/kitap.html` "Her kelimede resim, okunuş ve Türkçe çağrışım" (ve girişte "her kelime …
  Türkçe kelimeye bağlı") diyor; YANLIŞ: 1.403 kelimenin 804'ünde çağrışım yok, rapora göre 978'inde okunuş yok. Önerilen:
  "Görseller, Türkçe çağrışımlar ve sesli alıştırmalarla 1.400 İngilizce kelime ve ifade." Okunuşlar tamamlansın; çağrışım 804'e zorlanmasın (öneri).
- Raporun "akşam içerikleri hazır" sözü yalnız KART GÖRSELLERİ demek (Hasan doğruladı): yeni kelime çiftleri, ses ve video yok.
- Son bölüm (117) 11 kelime.

**Kalıp çizimlerini ChatGPT'ye çizdirme (Hasan'ın fikri, deneme YAPILMADI):** konu başına TEK görsel (3:2, 5 çizim + boş 6. hücre), ayda 30;
stil örneği `instagram/ham/hasta.png` + `instagram/varliklar/plan8/izgara/g30.png`. Hasan üretir, Claude keser, ses (Magnific kredisi) + video yapar.
İlk deneme "Temizlikte" (istem: `plan8/g01-prompt.txt`), çıktı `instagram/ham/gpt-deneme.png` olacak; eskisiyle yan yana bakılacak.

### OCAK İÇERİĞİ — 27 Ara (30 Ara – 31 Oca; METİN HAZIR, ses ve video ÜRETİLMEDİ)
Dosyalar `instagram/` içinde (git'te DEĞİL, yalnız bu makinede): `OCAK-PLANI.md` (33 gün, 165 kalıp, 66 kelime, 7 karusel),
`CHATGPT-GORSEL-LISTESI.md` (45 çizim sayfası: g01–g33, k01–k12; g09 hazır; Hasan ChatGPT'de ürettiriyor → `varliklar/plan9/izgara/`),
`varliklar/plan9/` (kaynak `veri.txt`, `karusel.txt`; `uret-plan.cjs`, `ses-metin.cjs` → `sesler.json`, `ILK-HAFTA-METINLER.md`).
ChatGPT çizim denemesi (asansör) tuttu: `kes8` bloklarıyla temiz kesildi, eski seriyle uyumlu.
**KARARLAR (Hasan, 27 Ara):** karusel haftada 2 (Salı, Perşembe 16:30). Videolar ve karuseller KİTAP SİSTEMİNE göre:
1. Seste ürün/ücretsiz/link lafı yok. 2. **Hepsi PDF satışına yönlenir (Hasan):** kapanışlar video sesinden AYRI, birer kez okunur: `varliklar/plan9/kapanis.json` (`durum`: SATISTA; Hasan 27 Ara: "yayına alacağız", videolar kitap çıkmış gibi hazırlanır; satış 30 Ara'ya yetişmezse `once`). Satış açılana kadar kitap lafı yok, yalnız kaydet/takip et (Hasan "yakında geliyor" istemedi), açılınca "Bin dört yüz kelimelik resimli kitabımız çıktı! Hemen almak ya da ilk bölümü ücretsiz denemek için bağlantı profilde.". Fiyat yazılmaz. `uret.mjs` bu dosyayı HENÜZ okumuyor (video üretilirken bağlanacak; ses bölme hazır: `bol9.mjs`).
3. Çağrışım sesinde her kelimenin cevabı tek başına anlaşılır; kesilip uygulamada bölüm sayfasında da kullanılacak.
4. "Bir daha unutmayacaksın" başlığı → "Bu 2 kelimeyi *çağrışımla* öğren" (ortak giriş/kapanış sesi de yeniden okunacak).
5. Açıklamada "Ücretsiz dene: uygulama" yok; planlama HAFTALIK yapılır ki satış açılınca kitap satırı eklensin. Karuselin son sayfasındaki "1.400 kelime, ücretsiz" de kalkar.
Kapanışlardaki devrik/bozuk cümleler düzeltildi (`uret.mjs` ve ses metni): "Lazım olunca açıp bakmak için kaydet", "Kaçırmamak için takip et", "Her gün 5 yeni kalıp için takip et".
**BUNDAN SONRA (Hasan, 27 Ara; Ocak videoları bitince, tek seferde):**
1. Bütün sistemi baştan aşağı kontrol: online kısım tamam mı, eksik ne kaldı, kod üretme (`tools/kod-uret.mjs`) ve teslim akışı, satış sayfası.
2. Ana sayfaya "Shopier'den güvenli alışveriş" benzeri bir güven notu.

**İLK HAFTA SESLERİ TAMAM (27 Ara, 850 kredi, Hasan onayladı):** k901-k907, c901-c907 `varliklar/seslendirme/<id>/`; ortak parçalar `ortak9-cagrisim-giris`, `ortak9-satista`, `ortak9-once-kalip`, `ortak9-once-cagrisim` (hepsi `k0.mp3`). Bölücü `varliklar/plan9/bol9.mjs`, denetim `varliklar/plan9/dinle.py` (yerel döküm; her sesi bununla denetle, iki yanlış bölmeyi yakaladı). 6-31 Ocak sesleri de TAMAM (52 ses, 2.972 kredi, Hasan onayladı). Çizimler ChatGPT'den geldi: `izgara/` (45 sayfa) → `kes9.mjs` → `oc<gün>-<n>`, `kr<sayfa>-<n>`. İçerik: `ekle9.mjs --yaz` (icerik.json + takvim.json, 66 Reels + 7 karusel) → `render9.sh <id>...`. **66 Reels + 7 karusel RENDER EDİLDİ (27 Ara):** `instagram/cikti/9-donem-ocak-2027/`. Hasan bakıyor; ONAY VE PLANLAMA YOK. Kulakla bakılacak: c919 "Roof" söylenişi. Kapanışlar `kapanis.json`'dan; satış yetişmezse `durum: once` yapıp yeniden render.

### SIRADAKİ İŞ — 21 Ara: KİTAP SİSTEMİ `kitap` DALINDA HAZIR (yayında DEĞİL, Hasan bakacak)
**Canlı site ve uygulama değişmedi.** Bütün iş `kitap` dalında (GitHub'a push'lu; yalnız `main` yayın tetikler).
Başka bilgisayarda: `git fetch && git checkout kitap`, `npm run dev`.
- **Uygulama = kitap modu** (`src/kitap/`, `KITAP_MODU`; varsayılan AÇIK, `VITE_KITAP=0` eski uygulama — derlemede
  kitap kodu hiç girmiyor). Görünüm PDF'teki gibi: Poppins, lacivert/sarı/kırmızı, beyaz zemin (`kitap.css`).
  Ekranlar: Ana (Bugün kutusu + "Önce hatırla", Bilemediklerim, 117 bölüm listesi; 3 bölümde bir Hatırla satırı),
  Bölüm (12 kart PDF düzeninde + okunuş, "Bölümün seslerini dinle" hepsini sırayla çalar, 4 alıştırma, n/4 sayaç,
  Çalıştım/Geri al, önceki/sonraki), Alıştırma (eski Runner, sabit adım 1/3/5/6, sonuç + bilemediklerin),
  Hatırla (9 kart, "Anlamını gör", Bildim/Bilemedim, isteğe bağlı "Bilemediklerini çalış"), Bilemediklerim, Kod.
  Bilgisayarda 2 sütun. Durum `AppState.kitap` → mevcut senkronla sunucuya gidiyor (test hesabında doğrulandı).
- **Adres:** `hafizada.com/ingilizce/?k=<n>` (bölüm), `?h=<n>` (hatırla), `?s=kod`. Yol (/kitap/3) DEĞİL: Pages'te
  yönlendirme yok, ilk ziyarette 404 olurdu. PDF bağlantıları bu adresle yapılacak.
- **Kod sistemi (Supabase'e UYGULANDI, 21 Ara, Hasan onayı):** `kitap_kod` (istemci okuyamaz), `kitap_erisim`
  (kendi satırı), `kod_kullan(girilen)` RPC. Kod üret: `node tools/kod-uret.mjs 50` → `kodlar/<tarih>-genel.csv/.sql`
  (gitignore'da); SQL'i Supabase SQL editöründe çalıştır, CSV'den Shopier siparişine elle gönder.
  Kodsuz kişi yalnız Bölüm 1. Eski üyeler de kod alır.
- **Test hesabı:** kitap-test@hafizada.com (e-postası onaylı, SQL ile açıldı; şifre depoda yok, Hasan'a söylendi).
  Test kodları HFZTEST2026 (kullanıldı, test hesabına bağlı), HFZTEST2027 (boş). Yayından önce SİLİNECEK:
  `delete from kitap_erisim where kod like 'HFZTEST%'; delete from kitap_kod where kod like 'HFZTEST%';` + kullanıcı.
- **Site ana sayfası = kitap satış sayfası** (`site/sayfalar/kitap.html`, `SITE_KITAP=0` eski). Kapak, 4 örnek sayfa
  (Bölüm 1 PDF'inden kesildi, isim şeridi YOK, `site/medya/kitap/`), 5 adım, online + takip, fiyat kartı (199 TL tanıtım fiyatı),
  "LGS ayrı hazırlanıyor", yeni SSS. Shopier bağlantısı: `KITAP_AL="https://..." npm run site -- ...`; boşsa "#satin-al".
  Önizleme yalnız geçici klasöre üretildi; site deposuna dokunulmadı.
- **Testler:** 318 + kitap testleri geçiyor (`npx vitest run` PowerShell'den; Git Bash'te "reading 'config'" hatası
  verir — sebep yol harfi C:/ vs c:\, kod değil). `tsc` temiz.

**ÇIKIŞ GÜNÜ LİSTESİ (sırayla):**
1. Test kodları/hesabı sil (yukarıda). 2. Gerçek kodlar: `tools/kod-uret.mjs`. 3. Shopier ürünü + bağlantı.
4. PDF bağlantıları `?k=<n>` ile, `content/kitap.json` sırasıyla üret (şu an PDF `C` sabitinden okuyor — çevrilecek).
(28 Ara: güncel liste en üstte.) 5. `kitap` → `main` birleştir (uygulama otomatik yayın). 6. Site: `KITAP_AL=... npm run site -- ../hasanozdemiryz-blip.github.io`, commit+push.
7. Bio, sabit video, öne çıkanlar kitaba. 8. Depoyu gizli yap.
**LGS KALKTI (21 Ara, Hasan):** kitap sitesinde `LGS_YAYINDA` kapalı: 14 /lgs/ sayfası → `/`, 7 LGS yazısı → `/blog/`
(kaynaklar duruyor), üst Genel|LGS şeridi ve footer LGS bağlantısı yok, kelime sayfasında ünite rozeti yok, genel
yazılarda "...için: [LGS bağlantısı]" cümlesi derlemede atılıyor, blog kapanış çağrısı "Kitabı incele". `SITE_KITAP=0` eski site aynen.
**Çıkıştan önce karar bekleyenler:** (a) Genel blog yazıları: "ücretsiz/platform" cümleleri (ör. `aralikli-tekrar-nedir`
"LGS'ye kadar..." paragrafı, `gunde-10-dakika` "platformda 1.137 kelime" paragrafı, `ucretsiz-...-siteleri` yazısı),
İngilizce ana sayfa /en/ eski uygulamayı anlatıyor. Ana sayfada kaydırmalı örnek sayfalar fikri: Hasan'ın içine sinmedi, sonra bakılacak. (b) Hatırla kelimeleri: uygulama Bölüm 1'den pillow, carrot, advice seçiyor; PDF örneği dirt, pillow, carrot.
PDF `content/kitap.json`'a geçince ikisi aynı fonksiyondan seçmeli. (c) Okunuş ~400 kelimede var, eksikte satır gizli.
(d) Alıştırma ekranı eski Runner (renkleri kitaba çevrildi, düzeni eski). (e) Kelime sırası geçici.
**Sonra:** büyük ekran/yazdırma PDF'i EN SON; sesli kart anlatımı (kredi onayı bekliyor).

**HASAN'IN NOTLARI (21 Ara, kapanışta; ayrıntılı bakacak, YAPILMADI):**
1. Satış sayfasında "Bir sayfa böyle görünüyor" (4 örnek sayfa) yerine **tanıtım videosu** konacak (önerisi).
2. **PDF nereden indiriliyor?** Teslim akışı belli değil: ödeme (Shopier) → isme özel PDF (`cikar.sh "Ad"`, şu an elle)
   + erişim kodu kişiye nasıl ulaşacak (e-posta eki / indirme bağlantısı / uygulamada "Kitabım" indirme düğmesi?). Karar verilecek.
3. **Tasarımda ufak değişiklikler olabilir** (uygulama + satış sayfası); Hasan yarın ayrıntılı bakacak.
4. **Kullanıcı hesabı ayarları yine görünsün:** kitap uygulamasında "Hesabım" şu an yalnız kod durumu + Çıkış.
   Eski uygulamadaki profil/ayarlar (ad, şifre, ses, hesap silme vb.) kitap görünümünde gelmeli.
5. **Sitenin üst menüsü kitaba göre değişecek:** "Hemen başla" (eski uygulamaya `?basla=1` gidiyor), "Giriş yap",
   menü bağlantıları (Nasıl çalışıyor?, Kelimeler, Blog, SSS, İletişim) ve alt bilgi. Hemen başla → "Kitabı al" ya da
   "Bölüm 1'i dene"? Kısa bağlantı `hafizada.com/basla` (bio) da kitaba göre. Önce bakılacak, sonra yapılacak.
6. Ana sayfada kaydırmalı örnek sayfalar: içine sinmedi, sonra.


### 14 Ara: Tanıtım ana sayfası YENİLENDİ (Hasan onayı; YAYINDA)
- **İlk ekran:** başlık + kayan afiş (4 slayt: çağrışım/yelpaze kartlar towel·branch·crack, 8 aşama ikonu,
  "Hatalarını düzelt" dwan→dawn, "Günde 10 kelime" otobüs sahnesi) + Hemen başla (slaytların dışında).
  5,5 sn'de bir geçer, kaydırılır, dokununca durur. Kod: `site.mjs` `afis()`, slider JS `anasayfa.js.html`.
  Telefonda Hemen başla ilk ekranda (390 px'te ~y=600).
- **Nasıl çalışıyor:** Adım 1 Çağrışımı gör (storm≈stor, delicious/deli), Adım 2 8 aşamada kendin yap,
  Adım 3 Hatanı düzelt; altında blog bağlantısı.
- **Çıkanlar:** LGS tanıtımı, Kimin için, Günün boşluklarında, Neden işe yarıyor (metni
  `blog/ses-kancasi-yontemi` "Neden akılda kalıyor? Üç sebep"), Bize yaz formu (/iletisim/ var),
  Kendin dene kartı, SSS'deki "LGS için de var mı?". Snake ana sayfada yok. Üst Genel|LGS sekmesi KALDI.
  Alt bilgi "Neden işe yarıyor?" → TR'de blog yazısına (EN'de /en/#neden; EN ana sayfa değişmedi).
- **Çerez şeridi:** ince (~45 px), 30 sn sonra çıkar. Ölçüm bundan etkilenmez (yalnız "Reddet" durdurur).
- **Görsel gelmeme (14 Ara):** muhtemel sebep ses hatasıyla aynı: Pages bozuk sunduğunda service worker
  ön önbelleği (precache) boş görseli saklıyordu. Önlem: `main.tsx` açılışta (günde bir) önbellekteki
  0 baytlık kayıtları siler → görsel ağdan gelir; `lgs-gorseller` önbelleğine boş yanıt yazılmaz.
  vite preview'da denendi: boş yapılan kart silindi, görsel ağdan 18 KB geldi.
- **Takip:** ~1 hafta sonra Clarity ana sayfa kaydırma + Hemen başla dokunma (önce: 28 görüntüleme,
  Hemen başla 6, %54 ilk ekranı geçmiyordu).

### 14 Ara SES HATASI (çözüldü)
- Canlıda kelime seslerinin ~%38'i BOŞ geliyordu (200, 0 bayt; `ses/k/`). Paket (Actions artifact)
  sağlamdı → GitHub Pages sunum hatası. Aynı sürüm yeniden yayınlandı (Run workflow) → 1.416 kelime +
  tüm diyalog sesi tek tek denendi, 0 boş. Görseller (site 99 dosya, uygulama tüm assets) sağlam.
- Boş dosya çalınamayınca uygulama cihaz sesine (Android'de Google sesi) düşüyordu; Clarity'deki ses
  düğmesi "etkisiz dokunma"larının bir kısmı da muhtemelen bu.
- Önlem: ses önbelleği 'sesler-2' (eski 'sesler' açılışta siliniyor), boş yanıt önbelleğe yazılmıyor;
  deploy.yml'e "Canlida dosya denetimi" adımı (10 kelime sesi; boşsa iş kırmızı → Run workflow).
- Hasan'ın gizli sekmede görmediği görseller: sunucuda hepsi sağlam çıktı; tekrar olursa hangi ekran/
  kelime olduğu not edilsin.

### SEO AYLIK TAKİP: her ayın 13'ü (son: 13 Ara 2026, başlangıç + ilk tur)
- Kullanıcı "SEO aylık takip" der → `seo/PLAN.md` adım 7. Kayıtlar `seo/` altında
  (CHANGELOG, harita.md, plan-A-G.md, veri/, serp/).
- **13 Ara gece yayında** (site 881b5d9): 11 konu sayfası (/kelimeler/mutfak-ve-yemek/ vb.),
  5 yeni yazı (ezberleme teknikleri, kelime defteri, en çok kullanılan 100 kelime, günlük kalıplar,
  ücretsiz ezberleme siteleri karşılaştırması), 50 kelime sayfası zenginleşti (anlamlar, kalıplar,
  örnekler, sık karışan, SSS + FAQPage; veri `tools/kelime-zengin.json`), başlık ve açıklamalar
  ≤60/≤155, ana sayfa SSS'ye "Hangi seviyeler var?".
- **Search Console (13 Ara):** site haritası yeniden gönderildi; dizine ekleme istendi (10):
  5 yeni yazı, /kelimeler/, mutfak-ve-yemek, hayvanlar, turkceye-benzeyen, kelime/boat.
  **14 Ara:** ev-esyalari, vucut, kiyafetler, doga-ve-hava büyük olasılıkla gitti; ulasim, okul, spor,
  sifatlar, fiiller **Kota aşıldı** (betik eski "istendi" kutusunu sonuç sandı; tekrar istemek zararsız).
  **Kota ABD Pasifik gece yarısında sıfırlanıyor = Türkiye 11:00.** 14 Ara 01:19'da denendi → hâlâ kota.
  Betik düzeltildi: `tools/seo/gsc-iste.js` (önce/sonra diyalog sayısını karşılaştırır).
  **Sıradaki istek günü:** ulasim, okul, spor, sifatlar, fiiller + dizinde olmayan 7 sayfa
  (kelime/brother, fish, freeze, season; lgs/ornek-kelimeler, lgs/2-unite-teen-life,
  blog/lgs-ingilizce-full-nasil-yapilir). Bu 7'si "Keşfedildi, hiç taranmadı" (14 Ara denetim);
  hata değil, Google sırası. Zenginleştirildiler; istekle sıra öne alınır.
  Dizin raporundaki öteki 7: www yönlendirmesi (3), yasal sayfalar noindex (3), platform robots (1): bilerek.
  **14 Ara 13:15 istendi (10, kota doldu):** ana sayfa (yenilendi), blog/ses-kancasi-yontemi, kelimeler/ulasim,
  okul, spor, sifatlar, fiiller, kelime/brother, fish, freeze. **15 Ara 11:00 sonrası istenecek (4):**
  kelime/season, lgs/ornek-kelimeler, lgs/2-unite-teen-life, blog/lgs-ingilizce-full-nasil-yapilir.
  Dizin raporu (14 Ara): 77 dizinde, 15 değil. "Tarandı, dizine eklenmedi" 3: kelime-defteri yazısı ve
  mutfak-ve-yemek (13 Ara tarandı, yeni, bekle) + **lgs/2-unite-teen-life (son tarama 22 Eki, eski hali)**:
  yapı ötekilerle aynı (≈2.400 kelime, 11 iç bağlantı) → yeniden istek yeter. lgs/ornek-kelimeler artık
  listede yok (dizine girmiş). İletiler eski; 19 Kas "doğrulama başarısız" = www yönlendirmesi, bilerek.
  Betik: istek tek tek `tools/seo/gsc-iste.js`; Chrome sekmesi ÖNDE olmalı (arkadayken zaman aşımı).
- **Site 12–14 Ara (Supabase olaylar, platform açılışları):** 12 Ara ~14 gerçek cihaz (01:39–02:02 arası 4'ü
  Claude'un video kaydı, sahte), 13 Ara 8, 14 Ara gece 1. Hepsi Instagram biyografi bağlantısından (bio-genel);
  1 kişi Google'dan da girdi (13 Ara 21:00, giriş yaptı, 3 ders). Ders bitiren: 12 Ara 1, 13 Ara 3 (3+1+3 ders),
  14 Ara 1. Önceki hafta günde 1–2 cihazdı. Blog trafiği Supabase'de yok (Clarity/GSC'den bakılır; GSC 2–3 gün geriden).
- **14 Ara 01:30: /basla + yeni ilk kelimeler SONRASI (11 Ara 23:50 → 14 Ara), önce/sonra:**
  Supabase (Claude'un 4 sahte cihazı hariç): Kasım reklamı 346 cihaz → 147 ders başladı → 9 ders bitirdi (%2,6);
  14 Kas–11 Ara 8 → 7 → 4; SONRA 22 cihaz → 21 ders başladı (%95) → 5 bitirdi (%23), 3'ü 2+ ders, toplam 10 ders, 1 üye.
  Clarity son 3 gün: 30 oturum, ort. etkin süre 2,2 dk (1–11 Ara: 6 oturum, 13 sn; Kasım: 66 oturumun 65'inde dokunma yok),
  kaydırma %80. Instagram uygulamasından gelen 14 oturumun 6'sı 2 dk+ (5:27, 5:37, 9:23, 20 dk, 43 dk), 8'i ~1 dk altı.
  Masaüstü Chrome oturumları (12 Ara gece/öğlen) büyük olasılıkla Hasan/Claude testi.
  **Geçersiz dokunma bulundu (14 Ara, ısı haritası /ingilizce/, son 3 gün, 67 kullanım dışı dokunma):**
  (1) ~14'ü SES DÜĞMESİ (ui.tsx SesButon, içindeki ikon IMG). Ses çalınca ekranda hiçbir şey değişmiyor →
  Clarity "etkisiz" sayıyor; Instagram tarayıcısında ses gerçekten çalıyor mu bilinmiyor (telefon sessizde olabilir).
  Öneri: çalarken düğme nabız/dalga animasyonu (geri bildirim + Clarity yanlış alarmı biter).
  (2) ~15'i HARF DİZME (Scramble.tsx): yerleşmiş yeşil harflere ve boş kutulara dokunuyorlar; ÖFKELİ dokunmaların
  (rage) hepsi burada (3). Tasarım gereği yanlış harf yerleşmiyor, geri alma yok; kullanıcı "silmek/düzeltmek"
  istiyor gibi. Öneri: yerleşmiş harfe dokununca kısa sallanma + "Sıradaki harfi seç" ipucu, ya da son harfi geri alma.
  **14 Ara YAPILDI (a57b70c):** ses düğmesi çalınca nabız atıyor; yerleşmiş harfe/boş kutuya dokununca sallanma +
  "Yerleşen harfler doğru. Sıradaki harfi aşağıdan seç." Bir hafta sonra Clarity'de aynı ısı haritasıyla karşılaştır.
- Google turu (50 arama): ilk 10'da hiçbir aramada yokuz; TR'de AI Overview çıkmıyor; AI Modu ve
  ChatGPT bizi göstermiyor. Ayrıntı `seo/harita.md`.
- **Ölçüm:** ~27 Ara (+2 hafta), ~10 Oca (+4), ~7 Şub (+8): GSC dışa aktar → `tools/seo/karsilastir.mjs`.
- **Bekleyen:** PageSpeed (anahtarsız API kotası doluydu, yeniden dene); Lighthouse küçükleri
  (kırıntı bağlantı kontrastı, logo aria-label: kullanıcıya sor); kullanıcı işleri
  `seo/G-kullanici-isleri.md` (backlink önce; Perplexity/Gemini oturum açık değildi).
- Sonraki ay adayları: `seo/plan-A-G.md` sonu (A1–A2 liste sayfası, duygular/meslekler, LGS zirvesi).

### >>> BAŞKA CİHAZDA BURADAN DEVAM (31 Ekim 2026) <<<

- **Çalışma dalı `main`.** 31 Ekim'de `lgs-ek` birleşti ve PLAN v2 (A–G) bitti, yayında.
  Başka cihazda: `git checkout main && git pull` (site deposunda `git pull`).
- **31 Ekim öğleden sonra bitti:** Google hesabına şifre belirleme, **Genel/LGS ilerlemesi
  ayrı** (PLAN v3 madde 1), platformda bölüm rozeti, girişli + misafir kullanıcı testi
  (ayrıntı: NEREDE KALDIK → "31 Ekim — ilerleme ayrımı").
- **31 Ekim akşam:** PLAN v3 ilk tur yayında (Pekiştir, LGS haritası, tema, ünite görselleri);
  profil hatası düzeltildi ("LGS'ye girince adım değişti": `profilSagla` öteki bölümden kopyalar,
  `profilOtomatik` senkronda gerçeği ezmez). **Microsoft Clarity + çerez şeridi CANLIDA (3 Kasım, kimlik z6e5yzcie8),
  kimlik clarity.config.json.da.** Değiştirmek için:
  `clarity.config.json` `id` → platform push + `npm run site` → canlıda şerit çıkar. Yalnız
  "Kabul et" diyende yüklenir (KVKK açık rıza; gizlilik §9 ve KVKK §6 güncellendi). Search
  Console kurulu (kullanıcı). Site haritası her `npm run site`'ta kendiliğinden üretiliyor.
  Supabase okuma (31 Ekim): 5 üye (hepsi Google), son 21 günde olaylar; bugünkü sayılar
  Claude'un yerel testleriyle şişik (önizleme derlemesi .env.local ile gerçek tabloya yazıyor!).
- **3 Kasım bitti (KARARLAR 18):** deneme dersi (ilk LGS dersinde eşiksiz diyalog,
  `pekistirSec` `ilkDers`), ünite "bitti" rozeti (`lgs.ts uniteBittiMi`), Ayarlar'da LGS
  günlük hedef önerisi (`lgsGunlukGereken`), Clarity kimliği canlıda. **Hata düzeltildi:**
  `setState` artık tek Dexie işlemi — açılışta profil oluşturma, siteden gelen `?unite=`
  isteğini eziyordu (ünite yine soruluyordu); ekran profil hazır olunca açılıyor
  (main.tsx `profil`). Yerel önizlemede (localhost) ölçüm ve Clarity KAPALI (analitik.ts
  `YEREL`). Blog 2. tur: veli rehberi, LGS kelime listesi merkez sayfası (13 yazı).
  Not: LGS katsayıları — Türkçe/Mat/Fen 4, Yabancı dil/İnkılap/Din 1 (yazılarda yanlış yazma).
- **4 Kasım bitti:**
  - **Çocuk sekmesi canlıdan kaldırıldı, silinmedi** (kullanıcı: "bizde olsun, canlıda görünmesin").
    `tools/site.mjs` başında `COCUK_YAYINDA = false`: şerit, menü, altbilgi, ana sayfa kartı,
    SSS cümlesi ve /cocuk/ sayfaları üretilmiyor; eski `/cocuk/` adresi ana sayfaya yönleniyor
    (TASINAN). Kod ve `site-bolumler.mjs cocukSayfalari` duruyor; açmak için `true` + `npm run site`.
  - **Instagram: 24 gönderi planlandı** (4–12 Kasım, günde 3: 09:30 / 13:00 / 20:00), Instagram
    web'in kendi "İçeriği planla" özelliğiyle (Meta Business Suite değil). Liste ve yöntem:
    `instagram/NOTLAR.md` → "4 Kasım planlama". Biyografi güncellendi. **Hikâyeler planlanamıyor**
    (instagram.com ve uygulamada hikâye planlama yok; yalnız Business Suite) — Reels'ler
    yayınlanınca "Hikâyene ekle" elle yapılacak ya da Business Suite'e karar verilecek.
- **4 Kasım gece — YARIM:** Instagram story'leri Business Suite'ten planlanıyor (0/24), reklam
  5 Kasım'a kaldı. Ayrıntı ve ilk adım: `instagram/NOTLAR.md` → "HİKÂYELER — YARIM KALDI".
- **7 Kasım:** Meta Pikseli (1903002600498688) site + platformda; çerez şeridi kısa ve standart, ölçüm
  "Reddet" denmedikçe çalışıyor (Hasan kararı; KVKK riski konuşuldu). Gizlilik/KVKK metinleri buna göre.
  Instagram reklam testi 7–13 Kasım yayında (A profil ziyareti 62 TL/gün, B siteye 50 TL/gün) —
  ayrıntı `instagram/NOTLAR.md` → "REKLAM TESTİ YAYINDA". **13 Kasım'da sonuçlara bak.**
  **10 Kasım ara kontrol (B, Supabase):** 180 cihaz platformu açtı (hepsi dokunmatik), yalnız 5'i
  karşılamayı bitirdi, 5 derse başladı, 3 ders bitirdi, 2 yeni Google üyesi (9 Kasım). Kimse geri
  dönmedi. Kayıp karşılama ekranında; adım adım olay yok → Clarity kayıtlarına bakılacak.
  **Clarity ile bulundu ve düzeltildi (10 Kasım):** Instagram içi tarayıcıda (384×712) karşılamanın
  ilk ekranındaki "Devam" katlanmanın altında kalıyordu (yalnız üst 26 px görünüyordu); ziyaretçiler
  dokunmadan 10–30 sn bakıp çıkıyordu. `Welcome.tsx` `ALT_DUGME`: alt düğmeler ekrana yapışık (sticky),
  360×600'de üç adım da sığıyor. Clarity'ye Claude, kullanıcının kendi Chrome'una bağlanarak bakıyor
  (`~/.claude.json` chrome-devtools `--autoConnect` + Chrome'da `chrome://inspect/#remote-debugging`).
  11–13 Kasım: karsilama_bitti / uygulama_acildi oranı %3'ten yükseldi mi, bak.
  Aynı gün: Clarity 150 reklam oturumunun 144'ü hiç dokunmamış. Reklam Yöneticisi (7–10 Kas): A 106 profil
  ziyareti × 1,79 TL, B 168 bağlantı tıklaması × 0,74 TL. Pixel (13 Eki–9 Kas): PageView 187, DersBasladi 12,
  DersBitti 9, GirisYapildi 3. Pixel tanısı giderildi: izin listesi = "hafizada.com ve alt domainler".
  Search Console: 74 dizinde / 16 dışarıda (12 "keşfedildi", 3 yönlendirme, 1 robots = platform bağlantısı,
  bilerek). 7 yeni blog yazısı için "Dizine eklenmesini iste" gönderildi (10 Kas).
  **Düzeltme (10 Kas gece):** "100 kişi 10+ sn bakıp dokunmadı" YANLIŞTI — Clarity oturum özetleri: sıfır
  tıklamalıların çoğu sayfayı 1–4. saniyede gizlemiş (Instagram'a geri dönmüş); 29–30 sn = arka planda
  geçen süre. Asıl kayıp ilk saniyeler (reklam/tıklama kalitesi). İkinci hata bulundu ve düzeltildi:
  Instagram tarayıcısı sayfayı yeniden yükleyince `basla=1` silinmiş olduğundan reklamdan gelen tanıtım
  sayfasına atılıyordu → `karsilama.ts`: utm_source da izin sayılıyor; izin kayıtlıysa geri/ileri engellemiyor.
  **YAYINDA (KARARLAR 19):** karşılama (snake, 3 adım, günlük hedef) KALKTI, herkes için: "Hemen başla" →
  doğrudan ilk ders (`App.tsx` `HizliBaslangic` + `OtomatikBasla`, hedef 10 varsayılan). LGS'de yıl sorusu
  kalktı (2027 varsayılan), yalnız "Okulda hangi ünitedesin?" → ders. `Welcome.tsx` silindi. Yeni olay
  `hizli_baslangic`. Ölçü: uygulama_acildi → ders_basladi oranı (önceki ~%3).
  45 gün özeti (testler dahil): 34 cihaz derse başladı, 24 bitirdi, 5'i 2+ gün, 1'i 4 gün geldi; 7 üye.
  **11 Kasım kontrol:** sade girişten sonra reklamdan 75 cihaz → 71 ders_basladi (otomatik açılış) ama yalnız 1
  ders_bitti; Clarity: 66 oturumun 65'inde hiç dokunma yok, sayfa 1–4. sn'de gizleniyor (Instagram'a dönüş).
  Günlük ders bitiren her gün ~2 (değişmedi) → sorun sayfa değil, B'nin tıklama kalitesi. Reklam (7–10 Kas):
  B 267 bağlantı tıklaması, A 175 profil ziyareti; takipçi 4.518 (~4.300'den). Organik: 9 Kas iki Reels ~1,7 B,
  10 Kas Nermin Teyze otel 1.617 görüntüleme / 14 takip. Pixel: PageView 256, DersBasladi 67, DersBitti 11, uyarı yok.
  Reklam Yöneticisi'nde "kimliğini doğrula" uyarısı var (reklamlar durmasın diye; Hasan yapmalı).
  **Instagram 13–27 Kas (13 Kas gece, YENİ SİSTEM): 42 Reels + 42 Story planlı, hepsi dikey.** Her gün 1 "5 kalıp"
  (genel konu, her kalıba yeni çizim, Serkan sesi anlatım) + 1 çağrışım (2 kelime); 13–22 Kas 12:00 eldeki video ·
  17:00 kalıp · 20:00 çağrışım, 23–27 Kas 12:00 kalıp · 20:00 çağrışım (24–25 Kas 17:00 brake/tyre). Story = Reels'in
  tamamı, 1 saat sonra. Instagram web'de kırpma varsayılanı KARE: her yüklemede "Orijinal" seçilip oran 1,78 doğrulandı.
  12 Kas carrot kare yayınlandı, Hasan silinmesin dedi. Ayrıntı `instagram/NOTLAR.md` → "000. YENİ SİSTEM".
  28 Kas'tan sonrası boş. Magnific yıllık kredisi 17 Kas'ta bitiyor.
  **13 Kas reklam/site kontrolü (7–12 Kas, reklamlar 13 Kas gece bitiyor):** toplam 627 TL.
  A (Reels, profil ziyareti): 348 TL, 289 ziyaret (1,20 TL), erişim 3.983, kalite ortalamanın üstü; takipçi
  ~4.300 → 4.566 (Hasan takip-çıkarma yaptığı için ölçü değil). Gönderi bazında takip: A Reels 397 takip
  (~0,88 TL/takip; organik kısım dahil), B gönderisi 22 takip (~12,8 TL/takip). B (gönderi, bağlantı): 280 TL, 451 tıklama (0,62 TL), 333 sayfa görüntüleme. Site (11–12 Kas):
  129 cihaz hızlı başlangıç → 125 ders_basladi → ~4 cihaz ders_bitti (%3). Clarity 7 gün: 306 oturum, %98 yeni,
  %95 Instagram içi tarayıcı, ortalama etkin süre 10 sn. Pixel: PageView 323, DersBasladi 129, DersBitti 27, Giriş 4.
  Sonuç: giriş sorunu çözüldü, sorun ders içinde kopuş; B tipi tıklama reklamı ders bitirme getirmiyor,
  A (takipçi) daha kalıcı. Yol haritası: kısa vadede ücretli reklam yok, organik 42 paylaşım ölçülür;
  ders içi kopuş Clarity kayıtlarından incelenir; yeniden reklam olursa yalnız A tipi, en iyi kalıp Reels'i.
  **21 Kas kontrol (reklam sonrası, 14–20 Kas):** Instagram'a reklamsız haftada 90 takip geldi (günde ~13;
  reklam haftası 7–13 Kas 500). Takip getiren tek tür 2'li ÇAĞRIŞIM: chop 18 Kas 2.072 izlenme/36 takip, carrot
  12 Kas 1.928/25, fry 18 Kas 500/20, 16 Kas 20:00 çağrışımı 339/9. "5 kalıp" 200–490 izlenme, takip 0–6 ama kaydetme en
  yüksek (9–11). Tek soru / LGS harf / hız testi ~0 takip. 28 günde 597 takip, 830 takibi bırakma (Hasan'ın
  takip-çıkarma döngüsü); profil 4.398. SİTE: reklam bitince trafik sıfırlandı (14–21 Kas günde ~1 cihaz,
  Clarity 7 gün 4 oturum) → organik Instagram siteye kimseyi getirmiyor; site/sayfalar 200, çalışıyor.
  Sırada: ilk dersi Reels kelimeleriyle başlatmak (carrot, pillow, kitchen...; bkz. konuşma 13 Kas),
  içerikte çağrışım ağırlığını artırmak.
  **25 Kas kontrol (reklamsız, Meta günlük verisi 24 Kas'a kadar):** gelen takip 14–21 Kas 95 (günde ~12) →
  22–24 Kas 67+48+43=158 (günde ~53). Görüntüleme günde ~1.260 → ~3.100, etkileşim ~48 → ~147. 1.000+ izlenen Reels:
  14–21 Kas'ta 23'te 1 (chop), 22–25 Kas'ta 10'da 4: storm 2.780/77 takip, tell 2.059/53, Doktorda kalıp 1.842/33
  (59 kaydetme), Hava durumu kalıbı 1.755/23 (46 kaydetme). Bu 5 videonun 4'ü 12:00'de; 13 Kas'tan beri 17:00'de 1.000'i geçen yok
  (en iyi 512). Story ~40 izlenme, değişmedi. 28 günlük takipçi erişimi 468 → 600. Sadece 3-4 gün, kesin değil.
  Reklam kapanış: A 365,81 TL / 300 profil ziyareti, B 297,62 TL / 472 tıklama, toplam 663,43 TL; ikisi de Tamamlandı.
  Site 14–25 Kas: 6 cihaz; biri (12 Kas reklam döneminde gelmiş) 14–17 Kas'ta 12 ders bitirdi ve çok "biliyorum" dedi (51),
  biri 25 Kas'ta LGS'de 4 ders bitirdi (kim oldukları bilinmiyor). Clarity 7 gün 7 oturum, 5'i Instagram bağlantısından.
  Takvim değişmiş (Claude değiştirmedi): iş yeri 23 Kas 17:00 yayınlandı; boss 26 Kas 19:00, brake 28 Kas 12:00, ball 28 Kas 20:00,
  tyre 29 Kas 12:00. Story'ler eski günlerinde kaldı (boss/brake/tyre Story'si çıktı). 29 Kas 12:00'den sonrası boş.
  DÜZELTME (21 Kas notu): "tek takip getiren tür çağrışım" artık geçersiz, kalıp da getiriyor; 18 Kas sıçraması chop + fry;
  "830 takibi bırakma = Hasan'ın çıkarması" doğrulanmadı (Meta ayırmıyor); "siteyi açan sen ya da ben" tahmindi.
  **25 Kas kapanış:** ball Story'si 26 Kas 21:00 → 28 Kas 21:00 taşındı (doğrulandı). Takvimde başka taşınacak Story yok;
  boss/brake/tyre Story'leri Reels'ten önce çıktı, tekrar planlanmadı. "Yayınlanamadı" kayıtları (17 Kas 13:00, 24 Kas 18:00)
  kalıntı: o saatlerde Story yayında görünüyor, DOKUNMA. Son kontrolden (20 Kas) bu yana 163 takip; 7 Kas'tan beri 753. Meta toplam 4.441.
  Hasan: takibi bırakmaların hepsi kendi çıkardığı bot/eski takipçi → 28 Eki–24 Kas 982, 20 Kas'tan beri ~150.
  Hasan derse girmedi; derse başlayan 5 cihaz (14–25 Kas), yeni üye 0 (toplam 8). 12 Kas üyesi 29 ders bitirip 17 Kas'tan beri yok.
  PLAN: gelecek hafta ~800 TL profil ziyareti reklamı (Hasan; kimlik doğrulama önce). Tahmin: ~655 ziyaret, 500–850 takip.
  100k simülasyonu (800 TL/ay): yavaş ~9,5 yıl, son 3 günün hızıyla ~3,5 yıl, organik ayda %5 büyürse ~2 yıl. Yeni üretim şimdilik yok.
  **29 Kas düşüş kontrolü:** görüntüleme 22–25 Kas günde ~2.800–3.600 → 26–27 Kas ~690 → 28 Kas 276; takip 25 Kas 44 →
  26 Kas 5, 27 Kas 7, 28 Kas 1. 26–27 Kas videoları normal taban (129–282), 28 Kas brake 77 / ball 68, 29 Kas tyre 33 (ilk saatler).
  Hesap Durumu TEMİZ: kısıtlama yok, "takip etmeyenlere tavsiye edilebilir", kaldırılan içerik yok. Videolar teknik doğru
  (720x1280, sesli). Kesin sebep yok; adaylar: (1) brake/tyre'ın tam videosu 24/25 Kas'ta Story olarak çıkmıştı, (2) yoğun
  takipçi çıkarma (28 günde 1.000), (3) olağan dalga (22–25 Kas 4 tutan video; 26 Kas'tan beri hiç yok). 29 Kas 12:00'den sonra plan boş.
  Öneri: 2–3 gün takipçi çıkarmaya ara, Story'de çıkmış videoyu Reels'e koyma, 1–2 Ara'da tekrar bak.
  **30 Kas AYLIK PLAN (taslak, üretim yok): `instagram/AY-PLANI.md`.** 30 gün × (12:00 kalıp + 20:00 konuya bağlı 2 çağrışım),
  60 kelime denetlendi. Kalıp çizimleri artık kalıp başına TEK görsel (5 çizim, 75 kredi, ücretsiz bölme) — eskiden her çizim
  ayrı 75 krediydi ve videoda yalnız ~160 px görünüyor. Bozuklar birikince toplu yeniden. Ay ~6.500 kredi. Magnific 244.257.
  Hasan 2 gün takipçi çıkarmıyor (30 Kas–1 Ara). Meta reklam bağlantısı (MCP) Facebook hesabı istiyor, Hasan'da yok → tarayıcıdan.
  Hasan zayıf denen 6 kelimeyi (lever, pump, cure, leaf, shoot, brick) onayladı, liste ilk haliyle kaldı.
  150 kalıp cümlesi yazıldı (`instagram/KALIPLAR-AY.md`). **30 Kas: 60 VİDEO ÜRETİLDİ** (`instagram/cikti/8-donem-aralik-30-gun/`), 6.419 kredi; kalıp çizimi artık kalıp başına tek görsel (75 kredi). Planlama 30 Kas gece başladı: Gün 1 (30 Kas) tam, Gün 2–30 (1–29 Ara) tam, **ARALIK PLANLAMASI BİTTİ (12 Ara)**; **YouTube kanalı kuruldu (12 Ara), yalnız Serkan sesli Shorts; 12–27 Ara planlı, sıradaki 28 Ara; TikTok @hafizadaingilizce açıldı, bio linki 1.000 takipçiye kadar yok (işletme doğrulaması yapılmayacak); 14 Ara: yayındaki 4 video 0 izlenme, planlı 27 video Hasan kararıyla silindi, telefondan tek video testi yapılıyor (ayrıntı instagram/NOTLAR.md "0000000")**; TikTok konuşulacak, Ocak dönemi — ayrıntı `instagram/NOTLAR.md` "00000". NOT: instagram/ ana depoda gitignore, AY-PLANI.md yalnız bu makinede.
- **HASAN'IN İSTEDİKLERİ (11 Ara 2026, sırayla; unutma):**
  1. Önce İŞLEM YAPMADAN bak ve konuş: site durumu (Supabase/Clarity/Search Console), Instagram durumu
     (izlenme, takip), ilerleme iyi mi.
  2. Sonra düzeltmeler: (a) Instagram biyografi bağlantısı Genel İngilizce'ye, tıklayan doğrudan derse girsin;
     (b) sitede/platformda ilk dersin kelimeleri çok basit → Instagram'da 4.600+ izlenen Reels'lerin kelimeleri
     başa (özellikle orijinal çağrışımlar); (c) "sitede uygulamada bazı düzeltmeler" (Hasan söyleyecek).
  3. Aralık planlamasına devam: Gün 17 (16 Ara)'dan. DİKKAT 11 Ara'da yazıldı → 16 Ara'ya kadar planlı, sorun yok.
- **11 Ara durum okuması (işlem yok):**
  Instagram: takipçi 4.371 (30 Kas) → 5.145 (11 Ara), +774. Gelen takip 1–10 Ara 629 (günde ~63; 14–21 Kas ~12,
  26–29 Kas 1–7). Görüntüleme 1–10 Ara 38,5 B (günde ~3.850; 26–30 Kas ~490). Profil ziyareti 1–10 Ara 449.
  30 günün en iyileri hep 20:00 çağrışım: iron/dirt 6.138 izlenme 192 takip (1 Ara), stretch/tight 5.908 / 247 (10 Ara),
  storm/dawn 2.884, dice/mash 2.608, tell/tape 2.293, Hava durumu kalıbı 2.163 (62 kaydetme), chop/recipe 2.140, tax/rent 2.030.
  4.600+ yalnız 2 video (iron/dirt, stretch/tight). Story 17–40 izlenme.
  Site: 1–11 Ara 7 cihaz açtı (6'sı Instagram), 5 hızlı başlangıç, 4 cihaz ders bitirdi; yeni üye 12 Kas'tan beri 0 (toplam 8).
  Clarity 7 gün: 6 oturum, 5'i l.instagram.com, hepsi yeni, ort. etkin 13 sn. 449 profil ziyaretinden siteye ~6 (%1-2).
  Biyografi bağlantısı `hafizada.com/?utm_source=ig...` = tanıtım ana sayfası (derse değil).
  Search Console 28 gün: 33 gösterim, 1 tıklama, ort. konum 48,7; 76 dizinde / 14 dışında. Aramadan gelen yok.
  Platform ilk kelimeleri (cards.json order 1–12): far, sell, door, salt, dust, sick, bad, car, eye, fish, dark, deep.
  Reels kelimelerinden kartı + görseli OLAN: dirt, stretch, tight, storm, dawn, tell, tape, tax, rent, carrot, kitchen, brake.
  (Düzeltme: iron, dice, mash, chop, recipe, genius, advice, trust, ancient LGS setinde görselli VAR ve Genel destesinde.)
- **11 Ara YAPILDI:** (1) Kısa bağlantı `hafizada.com/basla` → Genel'in ilk dersi (utm instagram/bio/bio-genel;
  site.mjs `KISA`). Biyografideki eski bağlantı (`?utm_content=link_in_bio`) de kabuk.html'de /basla'ya
  yönleniyor — Instagram web'de bağlantı değiştirilemiyor (yalnız mobil); Hasan telefondan `hafizada.com/basla`
  yazarsa daha kısa görünür. (2) Genel'in ilk 20 kelimesi = Instagram'da en çok izlenenler + reklamın 3'ü
  (content.ts `INSTAGRAM_ONCELIK`). 12 Ara GÜNCEL: iron ÇIKTI (iron=demir bilen karışır, Hasan); ilk 30 = 6 ders:
  dirt stretch tight succeed delicious / pillow storm dawn dice mash / tell tape chop recipe tax /
  rent carrot profit drill rust / ancient shore torch thorn anchor / shell trust brilliant genius advice.
  Sonrası her ders 3 güçlü (`INSTAGRAM_DIGER` = Reels'te çıkan diğer 68 kelime, sonra Orta) + 2 basit.
  Ana sayfa "Kendin dene": storm, pillow, thunder (site.mjs DENEME/HAVUZ).
  Gün 17–30 Reels açıklamalarına "📲 Ücretsiz dene: kelimeleri çağrışımla öğreten uygulama, link profilde 👆"
  eklendi (aciklama.txt, acik-*.js, ig-son-*.js sayaç, icerik.json). Gün 1–16 zaten planlı, onlarda yok.
  Clarity: Instagram'dan gelenlerin çoğu tanıtım sayfasında 3–30 sn kalıp çıkıyordu. "java object is gone"
  hatası Instagram'ın uygulama içi tarayıcısından, bizden değil.
- **12 Ara REKLAM YAYINDA:** kampanya "Hafızada · Takipçi · Genel" içinde yeni set
  "TR 18-34 · İngilizce ilgi · Profil - Kopya" (eski set kopyalandı; eski set/reklam Tamamlandı, kapalı).
  Toplam bütçe 700 TL (+%20 KDV = 840; hesapta 864 TL), 12 Ara 01:21 → 20 Ara 00:00. TR, 18–34, İngilizce
  ilgi alanları, hedef Instagram profil ziyareti. Tek reklam: mevcut gönderi stretch/tight (10 Ara Reels);
  reklam adı ekranda hâlâ "Reels · 3 kelime seslendirmeli · 7 Kas" (yalnız isim). Çok reklamverenli kapalı.
  Meta kimlik doğrulaması istedi (#3858385), Hasan yaptı, 12 Ara'da incelemeye gönderildi.
  Kontrol: 3. ve 6. gün takip başına maliyet; 1,5 TL üstü → durdur. Hasan stretch Reels'ini profile sabitledi.
  **13 Ara 11:30 ara kontrol (12–13 Ara, ~1,5 gün):** 137 profil ziyareti, erişim 2.444, sıklık 1,11,
  ziyaret başına 1,22 TL → harcanan ~167 TL (700'ün ~%24'ü). Takipçi 5.145 (11 Ara) → 5.505 (13 Ara) = +360;
  **Meta'nın kendi sayımı (Sonuçlar hücresinin üstüne gelince): Instagram Takipleri 214** → takip başına
  ~0,78 TL. Takip > ziyaret çünkü Reels reklamında 'Takip et' düğmesi var; profile girmeden takip edilebiliyor.
  1,5 TL sınırının altında, devam.
  **14 Ara ara kontrol (11–14 Ara, bugün dahil):** 222 profil ziyareti, erişim 4.327, 246,48 TL harcandı (700'ün %35'i),
  Meta sayımı Instagram takibi 356 → takip başına ~0,69 TL. Günlük: 12 Ara 95 ziyaret/122 TL, 13 Ara 111/108 TL,
  14 Ara (öğleden sonra) yalnız 16/16 TL → 15 Ara'da yayın hızına bak (kalan 454 TL / ~5 gün ≈ 85 TL/gün olmalı).
  Takipçi 5.145 (11 Ara) → 5.788 (14 Ara) = net +643. Gönderi bazında reklamsız takip (Business Suite, 13 Ara'ya kadar):
  stretch 262 (+435 reklamdan), genius/advice 118, device/switch 58, Ders çalışırken kalıbı 27, wrap/stick 19,
  Postane 4, Eczane 3, Spor salonu 3, Bilgisayarda 0, Nasıl kullanılır 0. Takibi getiren yine 2'li ÇAĞRIŞIM.
  YouTube (14 Ara): 48 saatte 3.393 görüntüleme, 12 abone (+10); kitchen 1,1 B, Kafede ilk 3 saatte 985 (%71 izlenme), carrot 785.
- **KARAR (Hasan 14 Ara): OCAK'TA KARUSEL EKLENECEK** (Reels günde 2 aynen kalır; haftada 2–3 karusel: haftanın
  kelimeleri özeti, mini test vb.). Sebep: Story görüntülemesi 45–71 (5.788 takipçinin ~%1'i) → takipçiler soğuk;
  karusel kaydetme + takipçiye ikinci gösterim. Ölçüt: 2–3 hafta sonra Story görüntülemesi %3–5'e çıkıyor mu, kaydetmeler.
  (12 Ekim "her şey Reels" kuralı Ocak'tan itibaren karusel için güncellenir.)

- **ÜYELİK ONAYI KODLA (20 Ara, Hasan onayı):** kayıtta link yerine 6 haneli kod, AYNI pencereye yazılıyor (`Giris.tsx` kip `kod`, `uyelik.ts` `kayitKoduDogrula`).
  Sebep: ders ilerlemesi Instagram tarayıcısında kalıyor, maildeki link Chrome'u açınca ders baştan başlıyordu; "Giriş yapıldı" da dersin arkasında kalıyordu.
  - Sayfa yenilenirse kod penceresi 1 saat kaldığı yerden açılır (cihazda yalnız e-posta tutulur, şifre tutulmaz). Linke dokunup dönen, sayfa yenilenmediyse kendiliğinden girer.
    Onayı yarım kalmış kişi giriş yapınca yeni kod gider. Link boş Chrome'da açılırsa "Instagram'a dön" yazar.
  - Supabase paneli: onay maili Türkçe + kodlu (kaynak `supabase/eposta/kayit-onay.html`; önceki İngilizce hazır metindi), Email OTP length 8 → 6. Panelde değişiklik yapılırsa dosya da güncellenir.
  - Testler `C:\` yoluyla çalıştırılmalı; küçük `c:\` ile vitest'in hepsi düşüyor.
  - **BEKLEYEN:** gerçek mail + gerçek Instagram denemesi (Hasan, telefondan). Şifre sıfırlama maili bakılmadı, büyük ihtimal hâlâ İngilizce.
    Ölçüt: yeni e-posta kayıtlarında onaylanan oranı. Sıradaki konu: ertesi gün geri dönüş.

- **TIKTOK KAPANDI (Hasan, 17 Ara): hesap silindi, TikTok işi tamamen bitti.** Bakılmaz, önerilmez, planlanmaz. Kanallar: Instagram + YouTube.
- **KİTAP/PDF FİKRİ (20 Ara, konuşuluyor):** önce Shopier'den alıcının adı basılı PDF, tutarsa basılı kitap. Başlık (Hasan): "Hafıza teknikleri ve görsellerle 1.400 İngilizce kelime"; "1.400 çağrışım" DENMEZ.
  Genel'de 1.403 resimli kelime, yaklaşık 600'ünde ses/yazılış çağrışımı (hook), kalanında resim + akılda kalan cümle. Kapakta örnek kelime/çizimi yok, zemin lacivert (Hasan).
  **Kapak SEÇİLDİ (Hasan): beyinli, kapak-1.** `instagram/kitap/kapak/` (git'te DEĞİL, yalnız bu makinede); .html düzenlenir, .pdf 160x240 mm + 3 mm taşma, RGB. Magnific bakiye 225.175.
  Örnek sayfalar: `instagram/kitap/ornek/ornek.pdf` (15 sayfa; 40 kelime, test, cevaplar). Üretim: `bash cikar.sh "Ad Soyad"`.
  **Düzen (Hasan): sayfada 4 kelime, görsel büyük, anlam KIRMIZI, çağrışım SARI**; altta alıcının adı. Tamamı yaklaşık 440 sayfa (40 kelimede 2 sayfa test). Eski 8'li düzen `ornek-8li.*`.
  Test sayfaları "yaz" değil **"söyle"** (Hasan): PDF'te yazılmıyor; cevaplar hemen arkada, "Cevapları gör" düğmesi oraya atlıyor. Konuşuluyor (karar YOK): "Online çöz" düğmesi; kitap tutarsa ücretsiz Genel'in kelime sayısını azaltmak.
  **BÖLÜM DÜZENİ (Hasan, 20 Ara; ÜRETİLMEDİ, yaparken unutma):** bölüm başı **12 kelime** = 3 sayfa kelime + 1 sayfa "Kendini dene" (YALNIZ o bölümün 12 kelimesi; eski kelime karıştırılmaz, kafa karıştırıyor). Tekrar AYRI sayfada verilir.
  Kitabın başında iki ayrı sayfa: "Nasıl çalışılır?" ve "Aralıklı tekrar". **İkisi de az yazı, net, dikkat çekici, büyük tasarım**; şimdiki "Nasıl çalışılır" sayfası uzun, yeniden yapılacak.
  Öneri (Hasan onayı bekliyor): her bölümün açılış sayfasında 1, 3 ve 7 bölüm öncesinin "Kendini dene"sine atlayan üç büyük düğme. Toplam yaklaşık 117 bölüm, 600 sayfa.
  Ses: bölüm başına TEK dinleme sayfası (kelimenin "Dinle"si o sayfada o kelimeyi açar). Satıştan önce mali müşavir (özelge 24.02.2026: kendi kitabını internetten satan GVK 18'den yararlanabilir; üyelik ve KDV belirsiz).
  **BÖLÜM 1 ÖRNEĞİ HAZIR (20 Ara):** `instagram/kitap/telefon/bolum-1.pdf`, 17 sayfa: kapak, "Nasıl çalışılır?" (Bak/Dinle/Kapat/Dene/Hatırla + renk satırı), "Online alıştırmalar", "İlerlemeni takip et" (örnek ekran), bölüm açılışı, 6 kelime sayfası, 2 "Kendini dene", cevaplar, bölüm sonu "Online alıştır" (TEK "Bölüm 1 online" düğmesi + "Çalıştım, işaretle"), sonda ÖRNEK "Hatırla" (Bölüm 4'ten önce, 9 KART, 2 sayfa). Üretim: `bash cikar.sh "Ad Soyad"` (instagram/ git'te değil, bu bilgisayarda). **TEK BAĞLANTI (Hasan, 20 Ara):** PDF'den her bağlantı yeni sekme açabiliyor (PDF uygulamasına bağlı, kontrol edilemez), bu yüzden bölüm başına yalnız 2 dış bağlantı: açılışta "Bölümün seslerini dinle", sonda "Bölüm 1 online"; ikisi de aynı bölüm sayfasına gidecek (kartlar+sesler, 4 alıştırma, hatırla). Kelime başına "Dinle" düğmesi KALDIRILDI. Bu düğmeler ve "Çalıştım, işaretle" site kurulana kadar bağlantısız.
  **HATIRLAMA KARARI (Hasan, 20 Ara; 1-3-7 ve 2-7 yerine):** **3 bölümde bir** "Hatırla" sayfası (Bölüm 4, 7, 10... başında): son 3 bölümün her birinden **3 kelime, toplam 9**; KOLAY hatırlanacak, ÇAĞRIŞIMLI kelimeler seçilir (motivasyon için; zor kelimeler online "Bilemediklerim"e kalır). KARTLARIN TAMAMI gösterilir (resim, kelime, anlam, cümle), "Kelimeyi oku, anlamını söyle, sonra bak"; 2 sayfa. Online'da da ayrı "Hatırla" sayfası olur (sonunda isteğe bağlı "Bilemediklerini de çalış"). Kitabın sonunda son bölümler için "Son hatırlama".
  **ONLINE KARARI (Hasan, 20 Ara):** her şey İSTEĞE BAĞLI. Bölüm sonunda **4 alıştırma**: eşleştirme, ters seçmeli, yazma, dinleme (çoktan seçmeli, harf dizme, cümlede gösterilmez; cümlede örnek cümlesi olmayan kelimede zaten dinlemeye dönüyor). "Bitti" durumu YOK: bölümde "Çalıştım" (elle) ve "2/4 alıştırma" sayacı. İsteyen yalnız online çalışabilir: bölüm sayfasında önce kartlar, sonra alıştırmalar. Takip ana ekranı: "Bugün" kutusu, bölüm listesi, "Bilemediklerim".
  **TANITIM:** PDF başında 3 sayfa: Nasıl çalışılır (5. adım Hatırla), Online alıştırmalar, İlerlemeni takip et. Hasan: hiç bilmeyen kitabın başına bakınca anlamalı.
  **ANLATIM ÖNERİSİ (onay yok):** her kelimeye video dosyası değil "sesli kart" (resim + Serkan anlatımı mp3, yazılar anlatımla belirir; kelime başına ~100 KB, ~18 kredi). PDF'deki "Dinle" aynı sesi çalar. İlk 12 kelimeyle denenecek; bölüm başına tek gerçek video tanıtım için ayrıca denenebilir.
  **YÖN (Hasan, 20 Ara):** ana ürün PDF; uygulama destekçi, sade, takip ağırlıklı. PDF TELEFON için tasarlanır, **sayfada 2 kelime**, görsel büyük. İngilizce örnek cümle ve çevirisi YOK, en sade hali: resim, kelime, okunuş, anlam, çağrışım cümlesi, Dinle (`instagram/kitap/telefon/`, 90x178 mm); kelime solda (okunuş altında), sağda "Anlamı: kir". Basmak isteyene AYRI dosya (en son yapılır). Öneri, onay YOK: dikey telefon sayfası (9:16), çalışmaları 7'den 4'e indirmek, her bölümde en az 5 çağrışımlı kelime.
  **SİTE PLANI (Hasan, 20 Ara; YAPILMADI, canlıya dokunma):** ücretsiz 300 kelime fikri İPTAL. Site ücretli olacak: üyelik = kitabı almak. Üye olmayan yalnız **1 bölüm** dener (ya da yalnız tanıtım videosu; konuşuluyor).
  **LGS de kapanacak ve ayrı ücretli sistem olacak** (Hasan). Ders sırası zorunlu değil: her bölüm ayrı sayfa, 12 kart alt alta, altında tek tek girilen çalışmalar; en az 4'ü yapılınca bölüm biter. Net, sade.
  DİKKAT: iki depo da herkese açık, kelime/resim/ses dosyaları adresle iniyor. Yalnız ekranı kapatmak yetmez; ücretli içerik girişin arkasına alınmalı, depo gizlenmeli (GitHub Pages ücretsiz planda gizli depoyu yayınlamıyor). Sitede SSS'teki ücretsiz sözü de satış günü değişecek.
  **Satış (Hasan, karar):** Genel ve LGS AYRI satılır; ikisini birden alana indirim. İade sözü verilmez (ürün ucuz). **Fiyat (Hasan, karar):** tanıtım fiyatı ("ilk 100 kişi" sözü 28 Ara'da kalktı); Genel 199, LGS 299 TL. Öneri, onay YOK: ikisi 399; 100 kişiden sonra Genel 299, LGS 399, ikisi 549 TL. Üstü çizili sahte eski fiyat yok.
  Öneriler (onay bekliyor): tek kullanımlık kod + 1 yıl erişim; ana sayfa = öğrenci sayfası (kaldığın yer, tekrar, bölümler, hatalarım); bütün bölümler kilitsiz; eski üyelerin erişimi sürer; ücretsiz taraf ancak satış başladığı gün kapanır, aynı gün "ücretsiz" geçen site metni, biyografi, sabit video ve planlı paylaşımlar düzeltilir.
  "Dinle" düğmesi sitedeki hazır sesi açıyor (hafizada.com/ingilizce/ses/k/<id>.mp3). Konuşuluyor: Reels'teki gibi Türkçe anlatım (Serkan; kelime başı yaklaşık 18 kredi, hepsi yaklaşık 25.000) ve PDF yerine/yanında web bağlantısı.
  Tamamı için eksik: LGS'den gelen yaklaşık 1.000 kelimenin okunuşu yok (yazılacak); resmi cümlesini tutmayan kartlar taranacak (ör. stretch: cümle streç film, resim gerinen kedi).
  Açık: fiyat (99 ya da 149 TL), vergi/fatura (mali müşavir), bandrol + ISBN (yalnız basılı), baskı fiyatı. Bandrolsüz basılı satış YOK.
- **KARUSEL (20 Ara, Hasan onayı): haftada 3, Salı/Perşembe/Cumartesi 16:30** (Ocak beklenmedi). Business Suite'ten planlandı, hepsi "Gönderin planlandı" dedi ve listede görüldü:
  20 Ara doğal · 22 Ara do-does-did (cevaplar açıklamada) · 24 Ara yurt dışı · 29 Ara sağlık · 2 Oca -ill · 5 Oca kedi.
  26 Ara meslek + 31 Ara duygular (I'm) da Hasan onayıyla planlandı, 8 karuselin hepsi listede. Bu ikisinde hata vardı, `icerik.json`'da düzeltilip yeniden üretildi (kredi yok): meslekte he/she çizime uydu;
  duygularda doğru olan "I am ill" yanlış diye çiziliydi → "I am patient" oldu. Eskileri `instagram/ham/eski-karusel-20-aralik/`.
  2 Ocak civarı bak: kaydetme/görüntüleme; üçüncü karusel zayıfsa 2'ye in. 5 Ocak'tan sonrası için yeni karusel üretilecek.
- **PLANLI İÇERİK (20 Ara):** Instagram Reels + Story 29 Ara'ya kadar tam, 30 Ara'dan sonrası BOŞ, yeni Reels üretilmedi. YouTube 27 Ara'ya kadar; plan.json'da 66 hazır video bekliyor.
- **DURUM KONTROLÜ 20 Ara 15:30 (yalnız okundu):**
  - **Mail/hesap:** Supabase ve Resend Hasan'ın Gmail hesabında; mailler `giris@hafizada.com`'dan Resend ile gidiyor. Resend bu ay 4 / 3.000 (günlük sınır 100),
    hepsi "Delivered". Supabase ücretsiz plan: veritabanı %6, 5 / 50.000 aylık kullanıcı; saatte 30 onay maili sınırı.
  - **Uygulama 18–20 Ara:** 11 gerçek cihaz, 10 başladı, 1 bitirdi (15–17 Ara 16'da 6; sayılar küçük). 7–20 Ara'da ilk kez gelen 63 cihazdan başka gün dönen 1.
    Bırakma çoğunlukla eşleştirme ve harf/yazma aşamasında ya da Instagram'dan çıkınca. 17 Ara'dan beri yeni üye yok (kodlu kayıt henüz denenmedi).
    Yoğun saat: 12:00 ve 20:00–01:00. Clarity 7 gün: 36 kişi, boş tıklama %35, hız 85/100.
  - **Instagram:** 6.639 takipçi (17 Ara 6.335). 7 gün: 47.334 görüntüleme, %83 takipçi dışı, 954 profil ziyareti, 40 link dokunuşu (%4).
    referee/toss 1.684 erişim/47 takip; freeze/frost 1.236/12 (19 saatte); Kışın kalıbı 1.419/14, 24 paylaşım, 26 kaydetme (en iyi kalıp); Maçta 1.232/6; Bahçede 367/3.
  - **Karusel (12 hata):** 1.654 görüntüleme, 741 kişi, %90 takipçi, 19 kaydetme, 14 beğeni, 2 paylaşım, 1 takip, 0 link.
  - **Reklam BİTTİ:** 699,63 TL, 795 profil ziyareti (0,88 TL), erişim 11.268. Reklamdan gelen takip okunamadı (14 Ara'da 356). Meta hesap doğrulaması istiyor; yeni reklamdan önce yapılmalı.
  - **YouTube (Studio, Hasan kanal hesabını açtı):** 49 abone (14 Ara 12), 14,9 B görüntüleme, 31 saat izlenme, 3,8 B kişi; son 48 saat 3.484. %96 Shorts akışı, izlemeye devam %32,6 / geçen %67,4, %99 yeni izleyici.
    Çağrışımlar 0,8–1,2 B; kalıplar 155–1,2 B. Yaş 13–17 %35, 25–44 %50; Türkiye %72, Azerbaycan %8.
  - **Google 21 Kas–18 Ara:** 2 tıklama, 113 gösterim; günlük gösterim yükseliyor (18 Ara 28).
- **DURUM KONTROLÜ 17 Ara 22:30 (yalnız okundu, hiçbir şey değiştirilmedi):**
  - **Uygulama 15–17 Ara:** 16 cihaz, 16'sı derse başladı, 6'sı bitirdi (%38; 11–14 Ara 22→5, Kasım reklamı 147→9). 2 cihaz 2. dersi de bitirdi.
    12–16 Ara'da gelen 44 cihazdan başka bir gün dönen 2 (biri büyük ihtimal Hasan) → asıl açık GERİ DÖNÜŞ.
  - **Üyelik:** 13 Ara'dan beri 5 kayıt (4 e-posta, 1 Google), 4'ü onaylı. 17 Ara 18:58 kaydı onay postasında kaldı (22:30'da onaysız).
    Onay bağlantısı Instagram tarayıcısından Chrome'a çıkıyor; orada ders baştan başlıyor (2 örnek, 15 ve 16 Ara). İncelenecek.
  - **Google: 30 Ekim'de kırılma.** Gösterim 9–29 Eki günde 17–119 → 30 Eki'den beri 0–4 (28 gün: 546 → 55). Manuel işlem yok, 90 sayfa dizinde;
    31 Eki yayınından ÖNCE başladı. Kaybolanlar "X ne demek" kelime sayfaları (sıra ~12). Kesin neden bilinmiyor; tahmin: yeni site denemesinin bitmesi.
    15 Ara 18 gösterim (30 Eki'den beri en yüksek); /kelime/brother/ 12–15 Ara 21 gösterim, sıra 9.
  - **Instagram:** 6.335 takipçi (14 Ara 5.788). 7 gün: 48.555 görüntüleme, %85 takipçi dışı, 927 profil ziyareti, yalnız 29 link dokunuşu (%3).
    20:00 çağrışım Reels 425–2.107 erişim / 2–59 takip; 12:00–16:00 kalıp 231–434 / 1–2 takip.
  - **Karusel (12 hata):** 1.386 görüntüleme, 17 kaydetme, 1 takip, takipçi dışı %9,7 → takipçiyi sıcak tutuyor, yeni kişi getirmiyor.
  - **Reklam 11–17 Ara:** 565 / 700 TL, 613 profil ziyareti, ziyaret başı 0,92 TL, erişim 8.801; bitiş 20 Ara. Takip sayısı bu kez okunamadı.
    Reklam Yöneticisi "Doğrulama yakında gerekli olacak" uyarısı veriyor.
- **Kısa tanıtım videosu HAZIR (14 Ara), PAYLAŞILMADI:** "Uygulamamız nasıl kullanılır?" 21 sn. (Claude onaysız Reels attı, Hasan sildi; yeni kapak: büyük "Uygulamamız nasıl kullanılır?" + "Kelimeleri nasıl daha iyi öğrenirsin?" + alt buton "Link biyografide"/Story'de "Linke dokun". Hasan onayıyla PLANLANDI: 15 Ara 12:00 Reels (Instagram web); Story'yi Hasan telefondan atar. O günün Doğum günü kalıbı 12:00→16:00, Story'si 13:00→17:00 taşındı.) Çağrışım → 8 aşama → davet (indirme yok, üye olmadan); tekrar sözü yok. Story sürümü alt şeridi link çıkartmasına boş (`instagram/varliklar/nasil-kullanilir/kisa/`). Hasan: eski 55 sn videonun sabitlemesini kaldırıp yenisini sabitler (web'de seçenek yok). 2-saat karusel durumu: 377 görüntüleme, 135 hesap (%98 takipçi), 4 kaydetme, 1 paylaşım.
  **Deneme karuseli YAYINDA (14 Ara akşam, Business Suite'ten, müziksiz):** "Türklerin en sık yaptığı 12 hata"
  (instagram.com/p/Dg7f0v-q1A0, `instagram/cikti/1-hafta-12-18-ekim/3-cars-14-ekim/14-car-12-hata-kaydir/` 01–06,
  Ekim'de üretilmiş ama karusel olarak hiç paylaşılmamıştı; son sayfadaki "1.400 kelime" doğru: Genel 1.403).
  Reklam yok. 16–17 Ara'da bak: kaydetme/paylaşım/erişim; kıyas kalıp Reels'i ~1.500 görüntüleme, 10–20 kaydetme.
  Ekim'deki diğer 8 karusel (Normal→doğal, meslek, kedi, ill, yurt dışı, doktor, duygular, do/does/did) 3–10 Kas'ta
  paylaşılmış (2–10 beğeni, hesap o zaman küçüktü) → bugünkü takipçiler görmedi, yeniden paylaşılabilir.
- **12 Ara "NASIL KULLANILIR" VİDEOSU HAZIR:** `instagram/varliklar/nasil-kullanilir/video.mp4` (55 sn, Serkan sesli,
  altyazılı; ilk dersin gerçek kaydı, sonunda çağrışımsız 5/5 "Unutmadın!"). 12 Ara 16:00 Reels planlandı (Story + sabitleme Hasan).
  Ana sayfa "Nasıl çalışıyor?" bölümüne sessiz 10 sn döngü eklendi (`site/medya/nasil-dongu.mp4` + .webp poster,
  site.mjs kopyalıyor; video bölüm görününce yükleniyor, LCP'ye etkisi yok). Not: kayıt hafizada.com/basla'da
  2 tam ders (+ keşif) yaptı → 12 Ara 01:30–02:10 arası Supabase/Clarity'de birkaç sahte "ders_bitti" olabilir.
- **SIRADAKİ İŞ:** satış kararları (PLAN v2 I: ücretsiz sınır, fiyat, ödeme), Instagram
  reklamı (profil ziyareti; biyografi bağlantısı utm'li), Clarity verisi gelince UX analizi
  (birkaç gün sonra), Search Console'da yeni yazıların durumu. Magnific bakiyesi **22.499** (31 Ekim;
  19 Ekim'deki "~57.000" notu eskimişti, arada başka işlerde harcanmış).
- **Önce aşağıdaki KARARLAR'ı oku.** Bir şey önermeden önce onlara bak; çelişen
  öneri yapma. Yeni istekte önce tek cümleyle "anladığım şu" yaz.
- **Şu anki adım:** "NEREDE KALDIK" (bu bölümün sonunda) — her aşama bitince güncellenir.
- Magnific bakiyesi ~81.220 kredi (19 Ekim, deneme 245 kredi harcandı).
- Site önizleme: `node tools/site.mjs <boş klasör>` sonra o klasörde herhangi bir
  statik sunucu (`npx serve <klasör>`); ya da `npm run site -- ../hasanozdemiryz-blip.github.io` = yayın.

#### KARARLAR (kullanıcının söyledikleri; tek kaynak)

1. **Online eğitim platformuyuz; mobil uygulama YOK** (belki ileride). Metinlerde
   "uygulama" değil **"platform"**. `/ingilizce/` web platformu ürünün kendisi.
2. **Sekmeler: Genel · LGS · Çocuk** (`/`, `/lgs/`, `/cocuk/`). Tidal tarzı şerit,
   sekmeye özel menü, logo bulunduğu sekmenin ana sayfasına gider.
   **Çocuk bu süreçte tamamlanmayacak.** 4 Kasım: canlıda GİZLİ (`COCUK_YAYINDA = false`),
   kod ve sayfalar depoda duruyor; geliştirince açılacak. Canlıda yalnız Genel · LGS.
3. **Kancalar kalıyor**, kullanıcıya hep **"çağrışım"**. Yöntem: **görselleştirilmiş
   hafıza tekniği**. Çağrışım **ses** (succeed ≈ saksı) ya da **yazılış**
   (**deli**cious, **dev**ice, re**fuse** ≈ füze) — yazılış bizim farkımız.
   **Zorla; çok alakasız kalırsa sadeleştir** → görsel çağrışım (yalnız sahne).
   Ölçü: kullanıcının "hepsi tutar" dediği 14 örnek (`tools/mufredat/lgs8-etiket.txt`,
   "ONAYLI 18 Ekim"). Kurallar: `tools/kanca-kurallari.md`.
4. **Genel'de "Hafıza Teknikli / Bütün" seçimi YOK** — Genel'in hepsi hafıza
   teknikli üretilir. (LGS/Çocuk'ta da seçim yok; LGS hep bütün kelimeler.)
5. **Seviye (yalnız Genel; LGS seviyeye ayrılmaz, orada üniteler belli):**
   2 seviye **Başlangıç / Orta**. Seviye kelimenin **kendi zorluğu**na göre,
   kaynağına göre değil: **Oxford 3000/5000 CEFR** — A1–A2 → Başlangıç, B1+ → Orta;
   listede yoksa ilk geçtiği sınıf (2–6 Başlangıç, 7–8 Orta). LGS kelimelerinin
   çoğu Başlangıç'a düşer (bake, share, invite…) — "LGS = Orta" YANLIŞ.
   Üyelik sorusu 3 seçenekli kalır: Hiç bilmiyorum → Başlangıç baştan; Biraz →
   Başlangıç + 2 dk "biliyorum/bilmiyorum" taraması; Orta → Orta + Başlangıç taraması.
   Seviye yalnız SIRAYI belirler; kart ve hafıza tekniği aynı.
6. **Genel'in büyümesi:** önce **LGS kartları** üretilir ve Genel'e eklenir
   (okula özgü olanlar hariç: caravansary, catgut, headmistress…). Sonra Genel'in
   kalanı: müfredattaki kullanılabilir her kelime (~770, 2–6. sınıf), çocuksu
   olmayanlar. Genel hedef ~1.400 kelime.
7. **LGS:** 2027 = 8. sınıf eski program, 10 ünite. Platformda "Hangi yıl LGS'ye
   gireceksin?" (2027 → 10 ünite; 2028 → Maarif teması, kitap çıkınca),
   "Okulda hangi ünitedesin?", üniteler **kilitsiz**. Ünite = **kelimeler →
   kalıplar (8–12) → sesli diyaloglar (3–4) → ünite testi (10 soru)**, hepsi özgün
   (kitaptan kopya yok). Gramer anlatımı ve ayrı "sesli ders" yok.
8. **Görsel:** Nano Banana Pro (`imagen-nano-banana-2`), 2K, **2×2 ızgara**,
   seed 20260918, stil ref `VXEgEPIMMU` → `node tools/izgara-bol.mjs` (~19–25
   kredi/kart). Z-Image elendi. Çağrışım sahnede açıkça görünür (sur → surlar +
   kuşatma + güvende insanlar). Güvenlik kuralı (silah/şiddet/din/korku… yok;
   füze → oyuncak roket). Reçete: `tools/gorsel-recetesi.md`.
9. **Ses:** kelimeler **tek kadın sesi**, önceden üretilmiş dosya (Magnific
   `audio_tts`, ~2 kredi/kelime); dosya yoksa cihaz sesi yedek; yavaş 0,75×.
   Diyaloglar **kadın + erkek**. Türkçe seslendirme yok. Sesleri Claude seçer.
   Site örnek cümleleri cihaz sesinde kalır.
10. **Site: her şeyi verme.** Genel'de yalnız **50 kelime sayfası** (`tools/site.mjs`
    `SAYFA_KELIMELERI`: yayındaki 20 + 30). LGS ünite sayfasında **liste + Türkçe +
    mini test açık**, çağrışım kartı ünite başına **2–3 (vitrin)**. Yeni sayfa:
    **"LGS'de en çok çıkan ve mutlaka öğrenilmesi gereken 25 kelime"** (çıkmış
    sınav sıklığı; tanıdık T kelimeler hariç). "En çok çıkanlar" → **"LGS İngilizce
    çıkmış sorulardaki kelimeler"**. Ana sayfa başlığı **A**: "Hafıza teknikleriyle
    İngilizce kelime öğren." Sekme süsleri Magnific'te (sonra).
11. **Para:** şimdi her şey ücretsiz, reklam 0 TL. Ödeme sistemi + küçük reklam testi
    Şubat (öneri, karar yok). GitHub depoları açık; "iyi giderse" GitHub Pro (4 $/ay).
12. **Çalışma biçimi (19 Ekim):** kullanıcı **onay beklemeden sonuna kadar
    ilerlenmesini** istedi. Yalnız şunlarda durulur: kredi tahmini %20+ aşılırsa,
    mevcut kullanıcı verisi riske girerse, yalnız kullanıcının verebileceği bir
    karar çıkarsa. Her değişiklikten sonra **sıradan kullanıcı gibi her düğme,
    logo, menü tıklanarak** ve 375 px'te test (logo hatası bu yüzden kaçmıştı).
    Her aşama sonunda NOTLAR "NEREDE KALDIK" güncellenir, dal push'lanır.
13. **Odak bu yıl: LGS 2027 (eski 8. sınıf programı, 10 ünite).** Satış bu yıl
    başlayacak. Maarif ayrımı (2028+ girenler) var, unutulmaz ama şimdi ona
    göre iş yapılmaz (kullanıcı, 19 Ekim).
14. **Genel · LGS · Çocuk kesin ayrı ürünler** (kullanıcı, 19 Ekim, son hâli):
    tek üyelik hepsine açılır ama içeriden bölüm değiştirilmez; LGS'den girene
    yalnız LGS açılır. **İlerleme, seri, istatistik, ayarlar her bölümde AYRI
    alan** (bugün ortak — değişecek; mevcut 4 üyenin verisi bölümüne taşınır).
    Başka bölüm sitedeki sekmeden, ayrı giriş olarak açılır.
15. **LGS havuzu 418 değil, büyüyecek** (analiz aşağıda, 19 Ekim). LGS için
    üretilen her kart Genel'e de girer (okula özgü/hassas olanlar hariç; bugün
    Genel = 400 + LGS'den 375 = ~775). Çocuk'a da ortak kelimeler gider.
16. **Kelime sayısı yeter** (kullanıcı, 19 Ekim): LGS'ye bundan sonra yeni kelime
    eklenmez; üretilen 1.016 LGS kartı (387 + 629 ek) + uniteye bağlı 121 Genel kartı ve Genel'e
    akanlar yeterli. Sıradaki iş içerik değil, LGS'nin ürün deneyimi.
17. **LGS ders sonu kalıp/diyalog (31 Ekim):** kelimeler aynen kalır; ders sonuna o günün
    kelimeleriyle 1–2 kalıp + ünite ilerledikçe diyalog ("Pekiştir"). Gramer anlatımı yine yok.
18. **V3 kararları (3 Kasım):**
    - **LGS deneme dersi** = ilk ders: 5 kelime + o kelimelerle 1 kalıp + kısa diyalog,
      sonunda "ilerlemeni kaydet" daveti.
    - **Ünite "bitti"** = kelimelerin %80'i + ünite testi ≥ 7/10 (kalıp/diyalog şart değil).
    - **LGS günlük hedef** = 5/10/15 seçimi kalır; LGS'de "sınava yetişmek için günde N"
      önerisi gösterilir, tek dokunuşla seçilir.
    - Ölçüm tablosundaki 31 Ekim test kayıtları silindi (17 kayıt, 3 test cihazı).
19. **Sade giriş (10 Kasım):** karşılama ekranları yok, herkese. "Hemen başla" = doğrudan ilk ders.
    LGS'de yıl sorusu YOK (2027 varsayılan; KARARLAR 7'deki yıl sorusu kalktı), yalnız ünite sorusu.
    Üyelik isteğe bağlı kalır (ders sonunda davet).
20. **SEO (13 Aralık):** plan `seo/PLAN.md` (arkadaşın Shopify SEO şablonu bize uyarlandı).
    **SEO önceliği Genel İngilizce** (ürün odağı KARARLAR 13 aynen). **KARARLAR 10 aynen**
    (Genel'de en fazla 50 kelime sayfası; liste sayfası = liste + Türkçe + mini test, 2–3 çağrışım).
    Google ve yapay zekâlarda arama serbest: kullanıcının Chrome'u, dakikada en çok 1,
    liste önce onaylanır, captcha çıkınca dur. Yazı sayısı sınırı yok: boşluk kadar, ince ve kopya yok.
    Aylık takip: her ayın 13'ü ("SEO aylık takip").
21. **TEKRAR İSTEĞE BAĞLI, ANA OLAY ÇAĞRIŞIM (14 Aralık, Hasan):**
    - Ana ekran yalnızca dersi gösterir: "N yeni kelime – Başla". "N tekrar", "Önce tekrarı yap",
      "Hızlı tekrar" kartı, "Sıradaki tekrar … sonra" KALDIRILDI. Hedef dolunca: "Bugünlük yeni kelimeler
      bitti · Yarın yeni kelimeler açılacak." + "Egzersiz yap". Tekrar sözü kullanıcıya söylenmez.
    - Ders = yalnızca yeni kelimeler (tanışma + 7 aşamalı test). Vadesi gelenler derse eklenmez,
      "N kelime tekrar bekliyor" sorusu çıkmaz (App `dersiAc` → `tekrar: []`).
    - Ders bitti ekranı: hedef dolmadıysa büyük "Sonraki 5 kelime" (+ küçük "Ana ekran"); dolduysa
      "Bugünlük yeni kelimeler bitti / Yarın yeni kelimeler açılacak." Hesap açma daveti HER ders sonunda
      (üye değilse); "Sonra" yalnızca o ekranda kapatır.
    - Egzersiz: ayrı "tekrar" girişi YOK (Hızlı pratik vadesi gelenleri zaten öne alıyor). "Kendin seç"
      hep açık (aç/kapa düğmesi kalktı). "Bekleyen tekrarlar" grubu kalktı.
    - Egzersiz "HATALARINI DÜZELT (n)" kutusu, hızlı seçeneklerdeki "Zorlandıklarım"ın yerinde (14 Ara).
      Liste = öğrenilen kelimede, denenmiş ama hiç hatasız/ipucusuz yapılamamış (kelime, aşama) çiftleri
      (score.ts `hataliAsamalar`); her kelime TAM hata yaptığı aşamada sorulur. Hatasız yapınca İlerleme
      satırı dolar, kelime listeden düşer; liste boşsa kutu soluk. Eşleştirme hatası 5'e tamamlanır.
      "Kendin seç"teki "Zorlandıklarım" grubu duruyor.
    - İlerleme "Neler yapabildin": dersin 7 aşamasının hepsi, açık adlarla (Resmiyle eşleştirdim ·
      İngilizcesini görüp anlamını seçtim · Türkçesini görüp İngilizcesini seçtim · Harflerini sıraya dizdim ·
      Baştan kendim yazdım · Dinleyip yazdım · Cümlede doğru yere koydum). Sayı = o aşamada en az bir kez
      YARDIMSIZ ve HATASIZ yapılan kelime; hata sayısı gösterilmez (Hasan). "Sağlam" yerine
      "N kelimeyi baştan yazabildin".
22. **TANITIM ANA SAYFASI SADE (14 Aralık, Hasan):** Genel ana sayfada LGS yok (üst Genel|LGS sekmesi yeter);
    ilk ekran kayan afiş + sabit "Hemen başla"; anlatım çağrışım → 8 aşama → hatalar (tekrar sözü yok, bkz. 21).
    Snake/sinek örneği kullanılmaz. Çerez şeridi ince ve 30 sn sonra. Yeni bölüm eklemeden önce Clarity'ye bak.
    - Bilinçli bedel: merdiven/FSRS artık yalnızca dersteki ilk notla oynuyor (Egzersiz zamanlamayı
      değiştirmiyor). Site/SSS'deki "tekrarlar unutmadan önce gelir" cümlelerine şimdilik dokunulmadı.
    - Sırada konuşulacak: hafizada.com tanıtım ana sayfası "çok karışık" (Hasan) — sonra.

#### PLAN (onaylı 19 Ekim) — neden / ne / bitti

Mantık: her adım sonrakinin girdisi. LGS kartları önce: aynı kart LGS'yi ve
Genel'i (seviyesine göre) dolduruyor; LGS sezonu şimdi.

**Aşama 1 — Site son düzeltmeler + Yayın 1** (kredi yok)
- Neden: Google sıralaması haftalar sürüyor; LGS sezonu şimdi.
- Yapıldı: başlık A, 50 kelime sayfası, "platform" dili, logo → sekme ana sayfası,
  gizlilik "Çocuklar" paragrafı, yasal `noindex`, 7 güvenlik görseli (rob hariç).
- Kalan: LGS ünite sayfasında çağrışım vitrini 2–3 (`tools/site-bolumler.mjs`
  `hafiza` listesi kısalt + "bütün çağrışımlar platformda" notu); 25 kelime
  sayfası (`/lgs/en-onemli-25-kelime/`, `cikmis.json` + `lgs8-etiket.txt`, T hariç);
  çıkmış sayfası adı + adres `/lgs/cikmis-sorulardaki-kelimeler/` + menü; tıklama
  testi (her sekmede logo/menü/alt bilgi/düğmeler, 375 px, konsol, kırık bağlantı);
  `npm run site -- ../hasanozdemiryz-blip.github.io`, orada commit + push.
- Bitti: site yayında, kontroller temiz.

**Aşama 2 — LGS kelime verisi** (kredi yok)
- Neden: görsel ve ses bu metinlerden üretiliyor.
- 418 kelime (`lgs8-etiket.txt`): R/T/I/K hepsine çağrışım zorla (ses → yazılış →
  görsel çağrışım), sahne cümlesi, Türkçe anlam, güvenlik; okula özgüleri işaretle
  (Genel'e gitmez). Görsel sahnesi (İngilizce tek cümle + ton) →
  `tools/gorsel-sahneleri.json` biçiminde.
- Seviye: Oxford 3000/5000 CEFR listesini indir, LGS + mevcut 400'e Başlangıç/Orta.
- Ünite içeriği: her ünite 8–12 kalıp, 3–4 diyalog (4–6 satır, kadın/erkek), 10 test
  sorusu → yeni veri dosyası (ör. `content/lgs.json`).
- Kart verisi: yeni kartlar `cards.json`'a (kaynak Excel akışı: `kart-havuzu-300.xlsx`
  → `npm run import:cards`; gerekirse yeni sütunlar: bolumler, lgsUnite, seviye, tur).
- Bitti: her LGS kelimesinin çağrışımı, cümlesi, sahnesi, seviyesi var.

**Aşama 3 — LGS görselleri** (~8.500 kredi)
- ~390 kart ≈ 100 ızgara (+ `rob`, LGS `device` yeniden: dev'in yanında küçük ev).
- 12 ızgaralık partiler; her parti `izgara-bol.mjs` → kontrol ızgarası → kusurlu
  kare sonraki ızgarada; `npm run import:images`; test.
- Bitti: kartların görselleri temiz ve platformda.

**Aşama 4 — Platform** (`src/`)
- Sekmeler (Genel · LGS; Çocuk "yakında"), bölüm profilde; `?bolum=` okunur.
- LGS: yıl sorusu, ünite sorusu, 10 ünite yolu (kilitsiz); ünite içi kelimeler →
  kalıplar → diyaloglar (satır satır, çeviri dokununca) → ünite testi.
- Genel: seviye etiketiyle sıra; üyelikteki cevap başlangıç; tarama.
- Kart: "çağrışım" dili, yazılış vurgusu, görsel çağrışım kartı (kancasız).
- Merdivene son basamak: cümle içinde 4 şıklı soru.
- Mevcut kullanıcıların ilerlemesi korunur (yerel + Supabase senkron).
- Bitti: yeni/mevcut kullanıcı akışları çalışıyor; `npm test`, `npm run build`.

**Aşama 5 — Sesler** (~4.900 kredi)
- Kelimeler (~820) tek kadın sesi; diyaloglar (40) kadın + erkek. Dosyalar
  `public/`… altında, isteğe bağlı inme; `src/speech.ts` dosya → yedek cihaz sesi.
- Bitti: her kelime/diyalog sesli, 0,75× çalışıyor.

**Aşama 6 — Platform + site yayını**
- `uc-bolum` → `main` (otomatik yayın); sitede `LGS_UYGULAMADA = true`, ünite
  sayfasından platformdaki üniteye doğrudan bağlantı; site yayını.
- Bitti: ikisi yayında, canlıda tıklama testi.

#### PLAN v2 (19 Ekim) — kullanıcı son hâline onay verince BAŞTAN SONA tamamlanır (D'nin kredisi dahil)

Aşama 1–6 bitti (yukarıda). Mantık: satış bu yıl LGS 2027'den (KARARLAR 13). Önce
LGS eksiksiz olur; aynı kartlar sonra Çocuk'a ve Genel'e eklenir, ayrıca üretilmez.
Bakiye ~71.090; bu plan ~17.500 kredi (yalnız D), ~53.500 kalır.

**A. Test turu** (kredi yok) — ilk iş
- Kullanıcı Chrome'da kendi hesabıyla girer; Claude o oturumdan her ekranı tıklar:
  site (3 sekme, logo, **üst menü — kullanıcı bozukluk gördü**, alt bilgi, 375 px),
  platform (Genel ↔ LGS, yıl/ünite, ders, 7. basamak, ünite sayfası, test, sesler +
  yavaş, senkron, çıkış/giriş). Tarama için ayrı deneme hesabı.
- Bulunan hatalar düzeltilir, yerelde denenir, kullanıcı onayıyla yayın.

**B. Ölçüm** (kredi yok) — satıştan önce şart
- `olaylar`'a kaynak: referrer + `utm_*` (Google / Instagram / paylaşım / reklam).
  Bugün 61 cihaz → 4 üye var ama kimin nereden geldiği bilinmiyor.
- Huni: açıldı → ders bitti → 2. gün → üye. Haftalık bakılır.

**C. LGS kelime metinleri** (kredi yok)
- Girdi `tools/mufredat/lgs-havuz/havuz.json`. Temizlik: çekimli tekrar (boiled,
  invented), ad/gürültü (mill, sue), sohbet kalıbı → ünite kalıbı, tanıdık birleşim
  (close friend) → kalıp/test.
- **Temel kelimeler dahil** (kullanıcı 19 Ekim: ürün sınavın istediği her kelimeyi
  verir). Bağlaçlar (although, however, until) de.
- Hedef: havuz ~1.566, 510'u hazır → **~730 yeni kart** (631 kelime + ~100 kalıp).
  Her kart: çağrışım (zorla → sadeleştir), sahne cümlesi, Türkçe, örnek cümle, ünite,
  seviye, güvenlik (çocuk kuralı — kart Çocuk'a da gidecek).
- Ünite içeriği: yeni kelimelerle kalıp ve test soruları genişler.
- Kullanıcı (19 Ekim): **hepsi toplu yapılır**, ara onay yok (örnek kart turu kalktı).

**D. LGS görselleri ve sesleri** (~14.000–16.000 + ~1.500 kredi) — ONAYLA
- ~185 ızgara (2×2, Nano Banana Pro 2K, KARARLAR 8), partiler hâlinde; kontrol
  ızgarası; kusurlu kare sonraki ızgarada. Ses: Lexi Parker (kelime), diyaloglar Lexi + Matthew.
- Kredi, PLAN v2'nin bütün onayıyla birlikte onaylanır (CLAUDE.md görsel kuralı). Tahmin %20 aşılırsa durulur (KARARLAR 12).

**E. Platform** (kredi yok)
- LGS destesi yeni kartlarla; **üretilen kartlar Genel'e de monte edilir** (okula özgü/hassas olanlar hariç; KARARLAR 15). Çocuk'a 2–6. sınıf müfredatındakiler etiketlenir.
- **Bölüm kilidi** (KARARLAR 14): üye, üye olduğu bölümde kalır; şerit üyeye gizli;
  `?bolum=` üyede yok sayılır; mevcut 4 üyenin bölümü korunur.
- **LGS teması** (öneri, karar kullanıcıda): iskelet aynı, vurgu mavi `#5ec8ff`;
  geri sayım, ünite ilerleme çubuğu, "sınavda çıktı" rozeti.

**F. Site** (kredi yok)
- "418" geçen her yer güncellenir (ana sayfa "Kimin için", /lgs/, SSS, veliler,
  ünite sayıları). Veliler vaadi doğru hâle gelir: "son 8 LGS'deki kelimelerin
  %95'ten fazlası" (ölçüm: `lgs-havuz`, 2025 hariç tutulup denendi).
- **"En önemli 25" → "Örnek kelimeler"** (kullanıcı 19 Ekim: menüyü uzatıyor,
  "en önemli" iddiası dayanaksız — eski 418'den sınav sıklığıyla seçilmişti).
  Çağrışımlı vitrin; eski adres yeni sayfaya yönlenir; menü adı kısa.
- Yeni sayfa: **"LGS'de gerçekten çıkmış kelimeler"** — kaç sınavda geçtiğiyle
  (rakiplerde yok; mevcut "Çıkmış sorular" sayfası bununla birleşir).
- **Ana ekranlar açıklayıcı ve çekici** (kullanıcı 19 Ekim): site ana sayfası,
  /lgs/ ve platform ana ekranında **kelime sayıları** (Genel ~X, LGS ~1.500 kelime
  ve kalıp), ne olduğu tek bakışta (yöntem + örnek kart + kime göre), net düğme.
- Ana sayfada LGS'ye büyük giriş (geri sayım + düğme). Google adresleri değişmez.

**G. Yayın + test** — platform ve site birlikte (CLAUDE.md), canlıda tıklama testi.

**H. Çocuk + Genel'in kalanı — PLANDAN ÇIKTI** (kullanıcı, 19 Ekim): Çocuk ve
Genel için ayrı üretim yok. Oralara yalnız LGS'de üretilen kartlar eklenir
(Genel'e okula özgü olmayanlar; Çocuk'a 2–6. sınıf müfredatındaki ~233 + mevcut
231). Eski "Aşama 7 — Genel'in kalanı" iptal.

**I. Satış** — kullanıcı kararları gerekiyor
- Ücretsiz kısım ne kadar (ör. ilk ünite / ilk 50 kelime), fiyat (LGS: sınava
  kadar paket), ödeme altyapısı, "Ücretsiz · Reklamsız" dilinin değişmesi, SSS.
- İkinci bölüm isteyen üye ne olur (ayrı hesap mı, ek satın alma mı).

**Kullanıcıdan beklenen kararlar:** planın onayı; D'nin kredisi; LGS teması (E);
satış soruları (I).

#### PLAN v3 — KARAR (31 Ekim, kullanıcıyla konuşuldu; "deneyelim, bitene kadar dur ma")

Kullanıcının sorusu: "kalıpları bilmeyen nasıl öğrenecek, neden var?" Cevap: LGS soruları
durum/işlev soruyor (davet, kabul, ret, tercih, tarif sırası, telefon dili…); bugün kalıplar
ünite sayfasında yalnız LİSTE — öğretmiyor, ilerlemesi yok, tekrar gelmiyor.
**Karar:**
1. **Kelimeler aynen kalır, ürünün merkezi.** Gramer anlatımı yine yok (KARARLAR 7).
2. **Ders sonu kalıp eki (LGS):** her dersin sonunda 1–2 dk: o günün kelimelerinin geçtiği
   (yoksa ünitenin sıradaki) 1–2 kalıp. Önce durum + kalıp gösterilir (sabit kısım vurgulu),
   sonra "durumdan doğru cümleyi seç" (LGS soru tipi) ve "cümleyi diz".
3. **Diyalog eki:** ünitenin kelimeleri ilerledikçe ders sonuna kısa "diyaloğu dinle, boş
   satırı seç".
4. **İlerleme kaydı:** kalıp ve diyalog alıştırması doğru çözülünce sayılır; senkronda.
5. **LGS İlerleme ekranı:** 10 ünite haritası (kelime / kalıp / diyalog / test), LGS'ye kalan
   gün, "bu hızla bitirme" hesabı.
6. **LGS görünümü:** LGS bölümü kendi rengiyle (mavi vurgu), ana ekranda geri sayım.
   Görsel gerekirse Magnific (kullanıcı izin verdi).
Sonra (konuşulacak): LGS deneme dersi (üyeliksiz ilk ders), ünite "bitti" ölçütü, günlük
hedefin sınava göre hesaplanması, ücretsiz sınır.

**YAPILDI (31 Ekim akşam):**
- `src/pekistir.ts` (seçim, saf, testli) + `screens/Pekistir.tsx`: LGS'de ders bitince
  (`App` flow `pekistir`, sonra `done`) 1–2 kalıp: [tanıt (yalnız ilk kez): durum etiketi +
  kalıp, bugünün kelimesi fosforlu, ses] → [durumdan seç: Türkçe durum, 4 kalıp şıkkı] →
  [cümleyi diz: kelime kutuları]. Seçim: çözülmemiş + bugünün kelimesi geçen önce, sonra
  vadesi gelmiş tekrar (1/3/7/14/30 gün). Diyalog: ünite kelimelerinin %20/%50/%80'inde
  sırayla açılır, varsa kalıp bire iner; boş satır = ilk olmayan en uzun satır, 3 şık.
  "Geç" ve geri her an. Kayıt `state.lgsKalip` {"u-i": {d, t}}, `state.lgsDiyalog` {"u-d": ts};
  senkron `birlestir` en büyüğü alır; `paketiAyir` LGS'ye taşır.
  - Etiket ele vermesin: `durumEtiketi` ("Sıralama: First" → "Sıralama", "How about +
    fiil-ing" → gizli). "A / B" iki biçimli kalıpta dizme yalnız ilk biçimle (`ilkBicim`).
- `lgs.ts`: `LGS_TARIH` (sitedeki ile aynı, tahmini), `lgsyeKalanGun`, `UNITE_SAYILARI`
  (test içerikle eşitliği denetliyor), `kalipId`/`diyalogId`, `uniteKalipDurumu`.
- Ana ekran LGS kartı: lacivert "LGS 2027 · N gün kaldı" şeridi, ünite görseli,
  "Kalıp a/b · Diyalog a/b". Ünite sayfası: çözülen kalıp/diyalog "✓ çözdün".
- İlerleme (LGS): `components/LgsHarita.tsx` — kalan gün + hız (son 14 gün, `introducedAt`'tan;
  `days[].i` ESKİ alan, hiç dolmuyor!) + 10 ünite haritası (kelime · kalıp · diyalog · test),
  dokununca ünite sayfası.
- Tema: `<html data-bolum>` (bolum.ts), index.css `:root[data-bolum='lgs']` serin mavi zemin.
- Ünite görselleri: Magnific 4 ızgara (300 kredi; 1. ızgarada Teen Life'a ref sızdı, seed
  20260919 ile yeniden), `gorseller/unite/` → `node tools/unite-gorsel.mjs` →
  `src/assets/lgs-unite/u1..u10.webp` (192 px kare), `components/UniteGorseli.tsx` (yoksa emoji).
  Yedek kareler `lgs-kep` (kep + kitap) ve `lgs-kupa` gorseller/unite'ta, kullanılmadı.
- Test sırasında bulunan eski hata: harf dizmede çok kelimeli ifadelerde ("get back")
  BOŞLUK havuzda boş beyaz karo olarak duruyordu → artık havuzda yok, kendiliğinden yerleşiyor
  (`Scramble.tsx`).

#### PLAN v3 — LGS ürün deneyimi (kullanıcı 19 Ekim; ilk notlar)
Kullanıcının notları, son hâli:
1. **Bölümler kesin ayrı** (KARARLAR 14): her bölümün kendi ilerleme/seri/istatistik/
   ayar alanı; `AppState`'e bölüm anahtarı (ör. `bolumler: { genel: {...}, lgs: {...} }`),
   senkron tablosunda da ayrı; mevcut veriler bulunduğu bölüme taşınır. İçeride şerit yok.
2. **LGS deneme dersi:** üyeliksiz giriş ilk ünitenin ~5 kelimesiyle (Genel'deki
   karşılama akışının LGS sürümü), sonunda üyelik daveti.
3. **LGS öğrenim akışı net olmalı.** Kullanıcı gözlemi: 5 kelime bitince "denemek
   için" yalnız kalıplar geldi, kelimenin kalıba nasıl oturacağı belli değil; kalıp
   ve diyaloğun yeri belirsiz. Öneri (konuşulacak): ünite = kelime partileri (5'er)
   → her partiden sonra o kelimelerin geçtiği 2–3 kalıp (boşluk doldurma) → ünite
   kelimeleri bitince diyaloglar (dinle + sıralama) → ünite testi; ünite haritasında
   adımlar görünür.
4. **LGS'nin Egzersiz / İlerleme / Ayarlar ekranları** LGS'ye özgü: ünite ilerleme
   haritası, ünite testi sonuçları, LGS'ye kalan gün, günlük hedef = sınava kadar
   bitirme hızı; Genel'in ekranları karşılamıyor.
5. Kredi açıklaması (kullanıcı sordu): kredi yalnız kart görselleri ve sesler
   (kelime + diyalog seslendirmesi) için harcandı; kalıp/test metinleri kredisiz.

#### NEREDE KALDIK

- [x] Faz 0, Faz 1'in ilk hali, deneme (yöntem seçildi), 7 güvenlik görselinden 6'sı
      + draft (rob bekliyor), logo düzeltmesi, başlık A, 50 kelime, platform dili.
- [x] **Aşama 1 (19 Ekim):** LGS vitrini en fazla 3 (`site-bolumler.mjs` `VITRIN`),
      `/lgs/en-onemli-25-kelime/` (T hariç), `/lgs/cikmis-sorulardaki-kelimeler/`,
      LGS platforma gelene kadar "platformda" yerine "ekleniyor/hazırlanıyor"
      (`LGS_UYGULAMADA`). Test: 79 sayfa, 3.625 bağlantı + #bölüm hedefleri 0 sorun;
      telefon menüsü, logo, aktif sekme, "Hemen başla" (`?bolum=lgs`, platform yalnız
      `basla`'yı okuyor) tıklandı. **Site yayında** (site deposu `13e60c8`).
- [~] **Aşama 2 — LGS kelime verisi (19 Ekim gece):**
  - [x] Seviye: `tools/mufredat/seviye.mjs` (Oxford 5000 CSV: github.com/winterdl/
        oxford-5000-vocabulary-audio-definition `data/oxford_5000.csv`, depoda değil)
        → `seviye.json`. Mevcut 400: 225 başlangıç / 175 orta; LGS 418: 149 / 269.
  - [x] Kart metinleri: `tools/mufredat/lgs-kart/u01..u10.txt`
        (en|tr|tur|kanca|yol|cumle|sahne|ton|genel) → `node tools/mufredat/lgs-kart.mjs`
        → `lgs-kart.json` (denetim: eksik/tekrar/kanca çakışması). **387 kart: K 36,
        T 64, G 211, I 76; görselli 384** (peygamber, türbe, mezar görselsiz);
        Genel'e 375 (12'si okula özgü/hassas → yalnız LGS). Kanca istisnaları:
        attend ≈ at (onaylı), mysterious ≈ Mısır. Zorlamaya rağmen K oranı %9:
        soyut/benzemeyen kelimeler görsel çağrışıma döndü (kural: çok alakasızsa sadeleştir).
  - [x] Ünite içeriği (20 Ekim): `content/lgs-unite/u01..u10.json` — 104 kalıp,
        30 diyalog (her biri kadın + erkek), 100 test sorusu; `src/lgs.test.ts` denetliyor.
  - [x] Kart verisi: `cards.json`'a DEĞİL, `content/lgs.json`'a (üretici
        `node tools/mufredat/lgs-icerik.mjs`). Neden: cards.json Excel'den üretiliyor,
        ek alanlar silinirdi. İçinde: LGS kartları (tur/yol/unite/seviye/ornek),
        üniteye bağlı 31 Genel kartı, Genel seviyeleri, Genel örnek cümleleri.
  - [x] İngilizce örnek cümleler (7. basamak için): LGS 387 →
        `tools/mufredat/lgs-ornek/uNN.txt` (`en|cümle|Türkçe`); Genel 365/400
        `tools/kelime-ek.txt`'ten (35'inde kelime çekimli geçiyor → 7. basamak yok).
- Sıra notu: görseller yalnız kart metnine bağlı → **Aşama 3 (görseller) şimdi
  başlayabilir**; ünite içeriği ve cards.json entegrasyonu paralel yapılır.
- LGS deneme görselleri `gorseller/lgs/` (survive, delicious, refuse — onaylı
  kalitede; device yeniden). `gorseller/` depoda değil; başka cihazda yoksa
  yeniden üretilecek (Magnific Personal projesinde de duruyorlar: 19 Ekim).
- [~] **Aşama 3 — LGS görselleri (19–20 Ekim gece):** plan `izgara-plan.json`
  (96 ızgara, 382 görsel + rob). Akış: ızgara başına `images_generate`
  (ayar ve prompt `izgara-plan.mjs`) → `node tools/mufredat/izgara-isle.mjs
  <no> <creationId> <url> [atla-id]` → `kontrol-sayfasi.mjs` ile göz kontrolü
  → `lgs-webp.mjs` → `src/assets/cards-lgs/*.webp` (depoda).
  - [x] **Bitti (20 Ekim):** 98 ızgara (96 plan + 2 yeniden çizim: kusurlu 10 kart),
        **384/384 LGS görseli** `src/assets/cards-lgs/` (kayıt: `gorsel-log.txt`,
        creation id'leriyle). rob yeni görseliyle Genel'de (400/400). Harcanan
        ~7.340 kredi (tahmin 8.500); bakiye 73.880.
  - Dersler: model bazen ince gri çerçeve bırakıyor → `izgara-bol.mjs` her
    kenardan 8 px tıraşlıyor; CDN yavaşlarsa `izgara-isle.mjs` 5 dk zaman aşımı
    + 4 deneme. Ambalaj/etiket yazısı için iskelete "packages, labels" eklendi.
  - Kredi: 95 ızgara × 75 ≈ 7.125 (tahmin 7.200 + yeniden deneme; sınır içinde).
- [x] **Aşama 4 — Platform (20 Ekim):**
  - Bölüm: `src/bolum.ts` (localStorage + `?bolum=lgs`, `?unite=N`); değişince
    sayfa yeniden yüklenir. Şerit `BolumSecici` (Genel · LGS · Çocuk yakında).
  - Deste: `content.ts` `genelDestesi(seviye)` (Başlangıç önce; üyelikte "Orta"
    diyene Orta önce; ilk 5 güçlü kanca hep başta) / `lgsDestesi(unite)` (seçili
    ünite başta). `CARDS` = aktif deste; ilerleme iki bölümde ORTAK.
  - LGS: `LgsPanel` (yıl → ünite → aktif ünite kartı), `screens/Unite.tsx`
    (Kelimeler · Kalıplar · Diyaloglar · Test; test şıkları karışık, en iyi
    sonuç `state.lgsTest` senkronda max). Ünite görselleri ön-bellekte değil
    (`assets/lgs`, CacheFirst), aktif ünite arka planda ısıtılır.
  - Kart: kancasız (G/I) → "Resme bak", ipucu resim; yazılış çağrışımında parça
    altı çizili (`src/yazilis.ts`); arayüzde "kanca" → "çağrışım".
  - Merdiven 7 basamak: 7 = cümlede boşluk (`components/Cumle.tsx`); cümlesi
    olmayan kart 6'da biter (`adimVarMi`). Ustalık 7'ye göre (eski 6'lar %83).
  - Genel tarama (`screens/Tarama.tsx`): "Biraz"/"Orta" üyeye bir kez, 40 temel
    kelime biliyorum/bilmiyorum. **Tarayıcıda denenmedi** (üye hesabı gerekiyor) →
    Aşama 8'de gerçek hesapla.
  - Test: eski sürümle (main) ders yapılan cihaz yeni sürüme geçince ilerleme,
    seri, profil aynen duruyor (aynı adreste denendi). 284 test, derleme temiz.
- [x] **Aşama 5 — Sesler (20 Ekim):** kelimeler **Lexi Parker** (Magnific ses 154,
  kadın), diyaloglar Lexi + **Matthew Wilson** (288, erkek), eleven_v3.
  787 kelime `public/ses/k/<id>.mp3` (6,3 MB), 123 diyalog satırı
  `public/ses/d/u<ü>-<d>-<s>.mp3` (2,4 MB). Yöntem: 60'lık partiler tek TTS'te
  ("accept. advice. …"), **sessizlikten bölünür** (`tools/ses/ses-bol.mjs`;
  Magnific kelime zamanlamaları ~1,4 sn kaymıştı, kullanılmıyor). Denetim:
  `ses-hiza.mjs` (süre–uzunluk ilişkisi), `src/ses.test.ts` (her kartın dosyası var).
  Uygulama: `speech.ts` önce dosya, yoksa cihaz sesi; aynı düğmeye 2,5 sn içinde
  ikinci basış **0,75×**. Kredi ~2.790 (tahmin 4.900). Bakiye **71.090**.
- [x] **Aşama 6 — Yayın (20 Ekim):** `uc-bolum` → `main` (otomatik yayın); sitede
  `LGS_UYGULAMADA = true`, ünite sayfası düğmesi "Bu üniteyi çalış" →
  `/ingilizce/?basla=1&bolum=lgs&unite=N`. Site denetimi 79 sayfa, 3.625 bağlantı, 0 sorun.
- [x] **LGS havuz analizi (19 Ekim)** — bkz. "LGS havuz analizi" (Sırada'nın üstünde).
- [ ] **SIRADAKİ: Aşama 8'in ilk turu — test** (kullanıcı 19 Ekim: üretimden önce).
  Kullanıcı Chrome'da kendi hesabıyla giriş yapar, Claude o oturumdan her şeyi
  tıklayarak test eder (375 px dahil). **Üst menüde bozukluklar var** (kullanıcı
  gördü, ayrıntı testte) → düzelt. Tarama için ayrı deneme hesabı.
- [x] **A. Test turu (19 Ekim, kullanıcının hesabıyla canlıda + yerelde üyeliksiz):**
  - Site üst menü: LGS'de 6 madde iki satıra kırılıyordu ("En önemli / 25",
    "Devam / et"), girişlide "Derslerime dön · Ad" + "Devam et" ikisi de platforma
    gidiyordu. Düzeltme (`site/stil.css`, `site/kabuk.html`): yazı kırılmaz,
    1120–981 px sıkışık, ≤980 px menü düğmesi, ≤360 px küçük logo; girişliye tek
    "Derslerime dön" (telefonda "Derslerim"). Ölçüm: 9 sayfa × 12 genişlik
    (320–1280) × giriş/girişsiz, başlık ve sayfa taşması 0 (yalnız Çocuk 320 px
    girişli başlık içinde 7 px → harf aralığı daraltıldı).
  - Telefon menüsü açılıp kapanıyor, logo bulunduğu sekmeye gidiyor, bağlantılar doğru.
  - Platform: Genel ↔ LGS, ünite sayfası (Kelimeler/Kalıplar/Diyaloglar/Test),
    test geri bildirimi, sesler (dosya → 2. basış 0,75×, diyalog dosyası),
    Egzersiz/İlerleme/Ayarlar, 375 px — sorun yok, konsol temiz. Site →
    platform `?basla=1&bolum=lgs&unite=1`: karşılama LGS kartıyla, yıl sorusu,
    ünite 1 seçili, ders akışı (kart, soru, eşleştirme) çalışıyor.
  - Ünite listesinde öğrenilmemiş kelimenin resim kutusu boş ve bozuk görünüyordu
    (bilerek gizli) → içine "?" (`Unite.tsx`).
  - Denenmedi: 7. basamak (aralıklı tekrar ister), tarama (deneme hesabı), başka cihaz senkronu.
- [x] **B. Ölçüm (19 Ekim):** site ilk teması `hafizada-kaynak` (kabuk.html: utm
  ya da referrer → google/instagram/…; ilk sayfa), platform `uygulama_acildi`
  verisinde `simdi`, `ilk`, `ilk_sayfa`, `kampanya`, `ortam`, `dokunmatik`
  (`src/kaynak.ts`, test `kaynak.test.ts`). Gizlilik ve KVKK metnine eklendi.
  Reklam bağlantıları `?utm_source=instagram&utm_medium=reklam&utm_campaign=…` ile verilmeli.
  Sorgu: `select veri->>'ilk', count(distinct kimlik) from olaylar where ad='uygulama_acildi' group by 1`.
- [x] **Yayın 3 (19 Ekim):** A + B canlıda (platform `9dfc1db`, site `b3e83f2`), canlıda doğrulandı.
- [x] **C. LGS kelime metinleri (19 Ekim):** 629 yeni kart (`tools/mufredat/lgs-ek/uNN.txt`
  kaynak → `node tools/mufredat/lgs-ek.mjs` → `lgs-kart.mjs` → `lgs-icerik.mjs`),
  90 Genel kartı üniteye bağlı (`lgs-ek/v.txt`), seviye yeniden (`seviye.mjs` + Oxford CSV),
  1.016 LGS kartının hepsinde örnek cümle. Denetim temiz.
- [x] **D. Görseller (19 + 31 Ekim):** 157 + 14 yeniden ızgara (~12.800 kredi) + 31 Ekim
  ızgara 701 (land, wind, climate-change; VXEgEPIMMU ile tek deneme temiz çıktı, 75 kredi).
  **628/628 kart görselli.** Eski not: 625/628 (`src/assets/cards-lgs/`, 1.009 webp). Kalan 3: `land`, `wind`,
  `climate-change` (ref sızıntısı). Ders: stil referansı VXEgEPIMMU (snake ≈ sinek) kenarlara
  yılan/sinek/göz sızdırıyor (~her 8 ızgarada 1); yeni ref IfwzJPutvE (ızgara 101) kendi
  karelerini sızdırıyor (bayrak süsü, kelebek). Öneri: kalan 3 için tek kare (1K, ızgarasız)
  ya da referanssız + aynı iskelet. Yeniden çizim: `YENIDEN=1 IZGARA_BASLA=601 node
  tools/mufredat/izgara-plan.mjs`, `izgara-toplu.sh`, `lgs-webp.mjs`, `lgs-icerik.mjs`.
- [x] **D2. Sesler (31 Ekim):** 629 kelime, 11 parti (Lexi Parker 154, eleven_v3), ~1.360
  kredi. Parti 1 ilk denemede 60 yerine 37 parça verdi (kelimeler birleşik okunmuş) →
  `stability: 0.7` ile yeniden üretildi, temiz. `public/ses/k/` 1.416 dosya; `ses-hiza.mjs`
  her partide doğru hizalı. Ham dosyalar `gorseller/ses-ham/` (eski 20 Ekim partileri
  `eski-20ekim/` altına taşındı — `ses-bol.mjs` aynı adı görünce indirmeyi atlıyordu!).
- [x] **E. Platform (31 Ekim):** LGS destesi 1.016 + 121; Genel 400 + 1.003 = **1.403**.
  **Platform içinde bölüm geçişi kaldırıldı** (kullanıcı 31 Ekim: "LGS'den giren LGS'yi,
  normal giren normal uygulamayı görecek"): `BolumSecici` silindi, `bolumDegistir` silindi.
  Bölüm yalnız adresten gelir: sitenin bütün "Hemen başla"/"Giriş yap" bağlantılarında
  `bolum=genel|lgs` (`baslaYol` her zaman yazar; kabuk.html `__BOLUM__`; girişliye
  "Derslerime dön" da sekmesinin bölümüyle). İlerleme hâlâ ORTAK — bölüm başına ayrı
  alan PLAN v3 madde 1. LGS teması (mavi) yapılmadı: karar kullanıcıda.
- [x] **F. Site (31 Ekim):** site artık platformla aynı LGS verisini okuyor
  (`site-veri.mjs` `lgsKelimeleri` → `content/lgs.json`, 1.137; `cikmis()` havuz ekiyle 223 çıkan).
  Vitrin LGS görselleriyle (`lgsResim`, yalnız vitrindekiler `varliklar/lgs/`'e kopyalanır).
  `/lgs/ornek-kelimeler/` (10 ünite × 3 vitrin), eski `/lgs/en-onemli-25-kelime/` →
  meta refresh + kanonik (`TASINAN`). Çıkmış sayfası "LGS'de gerçekten çıkmış kelimeler".
  Menü: Üniteler · Örnekler · Çıkmış kelimeler. Ünite sayfalarına 3 soruluk SSS + FAQPage.
  Ana sayfa: "1.403 kelime" + LGS girişi kutusu (geri sayım + "LGS'ye başla"). Veliler:
  "%95'ten fazlası". Ana sayfadaki "altı basamak" → "basamaklar" (merdiven 7 oldu).
  **Menü düzeltmesi:** telefon menüsü bir maddeye tıklanınca, dışarı tıklanınca, Esc'te ve
  geri tuşuyla dönüşte (pageshow) kapanıyor (kullanıcı: "menü açık kalıyor").
- [x] **Blog / SEO (31 Ekim):** rakip araştırması (tahtaapp, rehberpanda, sinavtime,
  egitimsistem; hacim TAHMİN, araç verisi yok). Bulgular: rakip ünite sayfaları ince
  (madde listesi), hiçbirinde çağrışım/görsel/ses/aralıklı tekrar yok; Kasım'da "1. yazılı",
  Mart–Haziran "çıkmış sorular / soru dağılımı" zirvesi. Yapılan: blog künyesine `seoBaslik`,
  `guncelleme`, `sss` (FAQPage), `bolum: 'lgs'` (çağrı LGS'ye), `ilgili`. 5 yeni LGS yazısı:
  1. yazılı kelimeleri, hangi üniteden kaç kelime çıktı (kendi sayımımız), LGS full planı,
  sık karışan kelimeler, ünite ünite kalıplar. Eski 6 yazıya tablo + SSS + SEO başlığı.
  Sıradaki blog önerileri (raporda): LGS kelime listesi tek sayfa, en çok kullanılan 500
  kelime (Genel), veli rehberi ("kaç ay kala"), A1–A2 listesi. Ünite sayfasına örnek cümle
  sütunu önerildi ama KARARLAR 10 ("her şeyi verme") yüzünden eklenmedi — kullanıcıya sor.
- [x] **G. Yayın (31 Ekim):** `lgs-ek` → `main`, site üretildi + push. Yerelde birleşik
  önizlemeyle (site + `BASE_PATH=/ingilizce/` derleme, `npx serve`) Chrome'da 375 px test:
  menü, LGS/Genel girişi, ünite 1 doğrudan, ders, ses dosyaları, örnek/çıkmış/yönlendirme;
  bağlantı denetimi 85 sayfa 4.848 bağlantı, sorun yok. 288 test yeşil.
- [x] **31 Ekim — kullanıcı testi (misafir, canlı):** plan `tools/kullanici-testi.md`.
  LGS baştan sona (siteden ünite 3 → karşılama → yıl → ders 5 kelime + 7. basamak →
  ünite sayfası kalıplar/diyalog sesi/test 9/10 → ünite değiştir → Egzersiz/İlerleme/
  Ayarlar/EN). Bulunan ve düzeltilen: karşılama kelimesi (delicious) ünite 3'te ilk derste
  tekrar "yeni" çıkıyordu (`content.ts` `istenenDisi`); ünite listesinde "≈ görsel çağrışım";
  ses düğmesi etiketi "nasil". Dinleme sorusunun kendiliğinden çalması betikle doğrulanamadı
  (tarayıcı otomatik sesi gerçek dokunuş olmadan engelliyor); dosyalar 200.
- [x] **31 Ekim — Google hesabına şifre:** Ayarlar → Hesap: şifresi olmayana "Şifre belirle",
  olana "Şifre değiştir" (`Uye.sifreVar`). Supabase Google hesabına şifre eklenince
  `app_metadata.providers`'a 'email' YAZMIYOR (kullanıcının hesabında görüldü: yalnız
  ["google"]) → `sifreBelirle` `user_metadata.sifre = true` da yazıyor. Kaydedince onay penceresi.
  E-posta + şifreyle giriş gerçek hesapta henüz denenmedi (kullanıcı çıkış yapıp denemeli).
- [x] **31 Ekim — ilerleme ayrımı (PLAN v3 madde 1, KARARLAR 14):**
  - Cihaz: `DB_ADI` — Genel eski `hafizada-ingilizce` (kimse veri kaybetmesin), LGS
    `hafizada-ingilizce-lgs`. `db` açılışta `AKTIF_BOLUM`'a göre.
  - Bir kerelik bölme `senkron.ts bolumleriAyir` (main.tsx'te her şeyden önce, render
    onun arkasında). Kural `paketiAyir`: Genel'in 400 kartı + seri/günler/karşılama Genel'de;
    LGS kartları YALNIZ `lgsYil` seçilmişse LGS'ye (yoksa Genel destesinde öğrenilmiş sayılır);
    lgsYil/lgsUnite/lgsTest LGS'ye; profil/ses/hedef ikisine. `state.bolumAyrildi` bayrağı.
  - Sunucu: tablo değişmedi. `veri` = Genel paketi (eski sürümler okumaya devam eder),
    `veri.lgs` = LGS paketi. Ayrılmamış satır okunurken bölünüyor (`satiriOku`). Senkron
    yalnız aktif bölümü birleştirir, ötekini satırda korur.
  - Çıkışta (`resetAll`) öteki bölümün cihaz veritabanı da siliniyor.
  - `BolumRozeti` (Ana ekran, Egzersiz, İlerleme, Ayarlar başında; telefonda "LGS"/"Genel").
  - Doğrulama: yerelde eski biçimde veri kurulup (snake + accept/attend + yıl/ünite/test)
    taşıma denendi; canlıda kullanıcının hesabında: Genel 20 kart / 243 cevap / seri 3
    korundu, LGS 0 kart + yıl 2027/ünite 1; LGS senkronu Genel'i bozmadı; sitede girişli
    "Derslerime dön" LGS sayfasında `bolum=lgs`, Genel'de `bolum=genel`.
  - Egzersiz/İlerleme: ayrı veritabanından okuduğu için artık karışmıyor (LGS "0/1137",
    Genel "20/1403"). LGS'ye özgü İlerleme (ünite haritası, kalan gün) PLAN v3 madde 4'te.
  - Bilinen sınır: önbellekte ESKİ sürümü çalıştıran bir cihaz satıra eski biçimde yazarsa
    `veri.lgs` düşer; yeni sürümü açan cihaz LGS'yi kendi cihaz kopyasından yeniden yükler.
- [ ] PLAN v2 (onaylı 19 Ekim): A test → B ölçüm → C LGS metinleri → D görsel/ses →
  E platform (bölüm kilidi, LGS teması) → F site → G yayın → I satış. (H çıktı.) Araçlar hazır: `tools/mufredat/izgara-*.mjs`, `tools/ses/*`,
  kurallar `tools/kanca-kurallari.md`.
- [ ] Aşama 8 — baştan sona test (tarama + üyelik + Google + başka cihaz dahil).



### (ESKİ, yukarıdaki PLAN geçerli) YOL HARİTASI (18 Ekim gece; kullanıcı: "sana bırakıyorum, sen yapacaksın")

Ayrıntılar yukarıda ("Üç bölüm planı", "Müfredat kelimeleri çıkarıldı"). Bu
liste onları **geçersiz kılar**.

**Kararlar**
- Üç sekme: **Genel · LGS · Çocuk** (`/`, `/lgs/`, `/cocuk/`). Tek uygulama.
- **Kancalar kalıyor**; kullanıcıya hep **çağrışım** diye gösterilir. Yöntem:
  **görselleştirilmiş hafıza tekniği**. Kodda ve notlarda "kanca" kalır; blog
  adresi `ses-kancasi-yontemi` değişmez.
- Çağrışım iki yoldan: **ses** (succeed ≈ saksı) ve **yazılış** (kelimenin
  içinde Türkçe kelime: **deli**cious, **dev**ice, re**fuse** ≈ füze).
  Yazılış çağrışımı **bizim farkımız**. Her kelime için **zorla**; çok alakasız
  kalırsa sadeleştir → **görsel çağrışım** (ses/yazılış yok, anlamı gösteren sahne).
- Seçim: **"Hafıza Teknikli Kelimeler" / "Bütün Kelimeler"**. Genel'de
  girişte sorulur; LGS ve Çocuk'ta varsayılan "Bütün Kelimeler" (sınav hepsini ister).
  Genel'de ayrıca seviye (Hiç bilmiyorum / Biraz / Orta → başlangıç + 2 dk tarama).
- **Görselde çağrışım açıkça görünür:** "Surların arkasında hayatta kaldılar"
  → sur, kuşatma, hayatta kalan insanlar tek bakışta anlaşılır.
- Güvenlik (Çocuk + LGS): silah/şiddet/suç, alkol/gece hayatı, din/siyaset,
  korku/ölüm/kan, alay, romantik ima, tehlikeli taklit yok.
- **Tasarım:** bu plana göre her şey yenilenebilir — her sayfa için yeni
  tasarım dili dahil (kullanıcı izni, 18 Ekim). Süsler her sekmede (Genel hafif),
  Magnific'te üretilir.
- Ses: kelimeler **tek kadın sesi** (önceden üretilmiş dosya; tarayıcı sesi
  cihaza göre değişiyor), yavaş 0,75×. Diyalog: **kadın + erkek**. Türkçe
  seslendirme yok.
- LGS: "Hangi yıl LGS'ye gireceksin?" (2027 → 10 ünite, 2028 → tema),
  "Okulda hangi ünitedesin?", üniteler kilitsiz. Ünite = kelimeler + kalıplar +
  sesli diyaloglar + ünite testi. Gramer anlatımı, ayrı sesli ders, lig/sosyal yok.
- **Şimdilik her şey ücretsiz** (kitle). Ücret modeli ileride (aşağıda öneri,
  karar yok).
- Kullanıcıya yalnız kredi harcayan ve geri dönüşü zor işlerde sorulur.

**Onaylı örnek çağrışımlar (18 Ekim, ölçü bunlar)** — `tools/mufredat/lgs8-etiket.txt`

| Kelime | Çağrışım | Yol | Cümle |
|---|---|---|---|
| delicious | deli | yazılış | Deli aşçının yemeği lezzetli çıktı |
| dessert | sert | yazılış | Tatlı taş gibi sert çıktı |
| device | dev | yazılış | Dev, cihazı tek eliyle kaldırdı |
| refuse | füze | yazılış | Kral füzeyi hediye olarak reddetti |
| invite | in | yazılış | Ayı bizi inine davet etti |
| attend | at | yazılış | Törene atıyla katıldı |
| incredible | kredi | yazılış | Kredi kartına inanılmaz bir borç geldi |
| tasty | tas | yazılış | Tastaki çorba çok lezzetli |
| succeed | saksı | ses | Saksıdaki çiçeği büyütmeyi başardı |
| duty | düdük | ses | Görevli düdüğü öttürdü |
| genius | cin | ses | Cin, dâhi çocuğa bulmaca sordu |
| avalanche | avaz | ses | Avaz avaz bağırdı, çığ düştü |
| ancient | enişte | ses | Enişte antik vazoyu kırdı |
| survive | sur | ses + yazılış | Surların arkasında hayatta kaldılar |

**Kaç kart üreteceğiz** (tahmin; zorlama turu bitince kesinleşir)

| Sekme | Hedef kelime | Bugün var | Yeni kart |
|---|---:|---:|---:|
| Genel | 1.000 | 400 | 600 (~300'ü Çocuk/LGS ile ortak, ~300 yalnız Genel) |
| LGS (2027, 8. sınıf) | 418 | 31 | 387 (şu an: 24 hafıza teknikli, 62 tanıdık, 76 kalıp, 225 zorlanacak) |
| Çocuk (2–6. sınıf) | 1.277 | 168 | ~1.000 (LGS ile ~100 ortak) |
| **Farklı yeni kart** | | | **~1.700** |

**Kredi** (bakiye 18 Ekim: 81.465)

| İş | Hesap | Kredi |
|---|---|---:|
| Görsel denemesi | 2×2 ızgara + ucuz modeller | ~300 |
| Kart görselleri | ~1.700 × ~28 (2K 2×2 ızgara ~19 + yeniden deneme) | ~48.000 |
| Süsler | 3 sekme (SVG 375 / görsel 75) | ≤2.000 |
| Kelime sesleri | ~2.100 × 2 (kadın sesi) | ~4.200 |
| LGS diyalogları | 40 × ~400 harf × 0,2 | ~3.200 |
| **Toplam** | | **~58.000** → ~23.000 kalır |

Eski yöntemle (~127/kart) görseller tek başına ~216.000 — ızgara denemesi
tutmazsa plan bakiyeye sığmaz, önce o.

**19 Ekim kararları (aşağıdaki fazları günceller)**
- **Mobil uygulama YOK; "online eğitim platformu"yuz.** `/ingilizce/` web
  platformu ürünün kendisi. Android/Play, mağaza işleri rafta; belki ileride.
  Site metinlerinde "uygulama" yerine "platform" dili.
- Ana sayfa başlığı **A**: "Hafıza teknikleriyle İngilizce kelime öğren." +
  "Her kelime bir Türkçe çağrışıma ve tek bir resme bağlanıyor: snake → sinek.
  Ezber yok, akılda kalıyor." LGS: "LGS İngilizce kelimeleri, hafıza teknikleriyle."
- **Her şeyi verme:** Genel'de yalnız **50 kelime sayfası** = yayındaki 20 +
  far…safe dışı 30: put, bowl, branch, lead, short, table, cut, gate, jam, feed,
  crack, pass, wash, meet, belt, rule, pillow, thunder, storm, hook, bag, fork,
  cap, season, freeze, towel, spin, arm, lamp, torch (seçim: sıklık + müfredat +
  Google önerisi, `tools/arama-sinyal.json`; Ads hesabı yok, gerçek hacim yok).
  LGS ünite sayfalarında **liste + Türkçe + mini test açık**, çağrışım kartı
  ünite başına yalnız 2–3 (vitrin). Yeni sayfa: **"LGS'de en çok çıkan ve
  mutlaka öğrenilmesi gereken 25 kelime"** (çıkmış sınav sıklığı, tanıdık T
  kelimeler hariç). "En çok çıkanlar" → "LGS İngilizce çıkmış sorulardaki kelimeler".
  Sonra Çocuk konu sayfaları (hayvanlar, renkler, sayılar…), gerçek PDF.
- **Yayın planı (onaylı):** Yayın 1 = yukarıdakiler bitince; Yayın 2 = Çocuk konu
  sayfaları + PDF; Yayın 3 = platforma LGS gelince "yakında" notları kalkar.
  Görsel üretimi kullanıcı 1–2 gün içinde başlatacak (önce 7 güvenlik görseli +
  ~300 kredilik deneme).
- **Para/reklam (konuşuldu, karar notu):** şimdi her şey ücretsiz; reklam 0 TL
  (SEO, Instagram organik, öğretmenler). Ödeme sistemi hazır olunca Şubat'ta
  2–3 bin TL test (Google arama + Instagram veliye), LGS döneminde yalnız kârlı
  kanal. Satış örneği: 249 TL paket → KDV ve komisyon sonrası ~198 TL. Para almaya
  başlayınca: şahıs şirketi, muhasebe ≥3.593 TL/ay, Supabase Pro 25 $/ay.
  Ücretli içerik pakete gömülmemeli (sunucudan, girişli).
- **GitHub gizlilik:** iki depo da herkese açık (Pages ücretsiz planda böyle).
  "İyi giderse" GitHub Pro (4 $/ay) ile gizliye alınacak; şimdi değil.

**Faz 0 — Temizlik** ✅ (18-19 Ekim, dal `uc-bolum`)
- [x] Kurallar: `kanca-kurallari.md` (yazılış çağrışımı, zorla/sadeleştir, 14
      örnek, güvenlik), `gorsel-recetesi.md` (çağrışım açıkça görünür, güvenlik satırı).
- [x] 7 kart: gun → su tabancası, night ≈ naylon, shake ≈ şah, slap → dalga,
      rob → robot kurabiye kavanozu, eat ≈ it (itmek), referee → kaptan
      (`tools/guvenlik-cumleleri.mjs` → `kart-havuzu-300.xlsx` → `cards.json`).
      **Görselleri ESKİ** (gun hâlâ silahlı siluet): sitede sayfaları yok
      (`site.mjs` `GORSEL_YENILENECEK`); uygulamada `main`'e geçince eski görselle
      çıkar → **yayından önce bu 7 görsel üretilmeli** (Faz 4, ~2 ızgara ≈ 150 kredi).
- [x] Yasal sayfalara `noindex, follow`; site haritasından çıktılar.

**Faz 1 — Site** ✅ yayına hazır, **kullanıcı onayı bekliyor** (onay 3)
- [x] Tasarım dili: `body[data-bolum]` ile bölüm vurgusu (Genel sarı, LGS
      `#5ec8ff`, Çocuk `#ff9a4d`); üstte sekme şeridi (Tidal tarzı), bölüme
      özel menü ve marka alt yazısı; yeni bileşenler `stil.css` sonunda.
- [x] "Kanca" → "çağrışım" (site, SSS, blog, kullanım koşulları); yöntem yazısına
      "yazılış çağrışımı" bölümü. Adresler değişmedi.
- [x] `/lgs/` (geri sayım: 12 Haziran 2027 TAHMİNİ, `site-bolumler.mjs`
      `LGS_TARIH`; günlük kelime hesabı, 10 ünite, örnekler, veli, SSS), 10 ünite
      sayfası (hafıza teknikli kartlar, tam liste + tür + LGS'de çıkma, 10 soruluk
      mini test, yazdır/PDF), `/lgs/en-cok-cikan-kelimeler/` (2018–2025, 8 sınav,
      107 kelime; `tools/mufredat/cikmis-say.mjs`).
- [x] `/cocuk/`: veli sayfası, sınıf kutuları (2–6), güvenlik, SSS; "hazırlanıyor"
      notu (`COCUK_UYGULAMADA`).
- [x] Kelime sayfaları 20 → 393 (7'si görsel bekliyor): okunuş, örnek cümle +
      çeviri (`tools/kelime-ek.txt`), konu (`tools/konu-ek.json` 301–400), LGS
      ünite rozeti, 2 soruluk mini test, aynı konudan 6 kelime.
- [x] Görsel site haritası (400 görsel), ana sayfada "Kimin için?" (3 sekme).
- Denetim: 420 sayfa, 21.082 iç bağlantı, kırık 0; 375 px'te yatay kayma yok;
  konsol temiz. Önizleme: `node tools/site.mjs <klasör>` + statik sunucu.
- Uygulamada LGS/Çocuk yok (Faz 3): sayfalarda dürüst "yakında" notu
  (`LGS_UYGULAMADA`, `COCUK_UYGULAMADA`); "Hemen başla" `?bolum=lgs` ekliyor.
- **Yayın:** site `npm run site -- ../hasanozdemiryz-blip.github.io` + orada
  commit/push (dal `uc-bolum`'dan üretmek yeter; uygulama `main`'e geçmeden de
  olur). Uygulama dalı `main`'e ancak 7 görsel yenilenince.

**Faz 2 — Kelime verisi (Genel + LGS)**
- [ ] LGS zorlama turu: 225 kelimeye ses/yazılış çağrışımı, olmazsa görsel
      çağrışım → onay tablosu ("SENİN KARARIN").
- [ ] Genel: 400 karta seviye + konu + bölüm; ~300 yeni Genel kelimesi
      (sık kullanılan, hafıza teknikli önce) → onay tablosu.
- [ ] Her yeni karta sahne cümlesi + Türkçe anlam (güvenlik kuralıyla).
- [ ] LGS: ünite başına 8–12 kalıp, 3–4 diyalog, 10 test sorusu (özgün).
      (Kalıplara da çağrışım: ileride, şimdi değil.)
- [ ] Kart alanları: `bolumler`, `seviye`, `konu`, `lgsUnite`, `maarifTema`,
      `tur` (ses/yazılış/görsel/kalıp/tanıdık), `ucretsizOrnek` (kilit kapalı).

**Faz 3 — Uygulama** — yeni tasarım dili
- [ ] Sekme şeridi, bölüm seçimi (profilde).
- [ ] "Hafıza Teknikli Kelimeler / Bütün Kelimeler" + seviye başlangıcı + tarama.
- [ ] Yazılış çağrışımı gösterimi (kelimede Türkçe parça vurgulu: **deli**cious);
      doğru İngilizce ses çağrışım kalkınca, yazılışlılarda daha vurgulu.
- [ ] Görsel çağrışım kartı, kalıp kartı.
- [ ] LGS: yıl ve ünite sorusu, 10 ünitelik kilitsiz yol, ünite testi.
- [ ] Cümle içinde 4 şıklı soru (merdivene son basamak).
- [ ] Kelime ve diyalog sesi dosyadan (kadın; diyalogda kadın + erkek), 0,75×.

**Faz 4 — Üretim: Genel + LGS (Magnific, kredi dikkatli, her parti onayla)**
- [ ] ~300 kredilik deneme → yöntem seçimi.
- [ ] Mevcut 400 görselin güvenlik incelemesi (bedava).
- [ ] Görseller: LGS 387 + Genel ~300; çağrışım sahnede açıkça görünür.
- [ ] Süsler, kelime sesleri, LGS diyalog sesleri.

**Faz 5 — Çocuk** (yapı hazır; yalnız içerik)
- [ ] 1.277 kelimeye aynı zorlama (ses/yazılış/görsel), Maarif temaları, cümleler.
- [ ] `/cocuk/` içeriği: veli sayfası, sınıf ve konu sayfaları, yazdırılabilir kartlar.
- [ ] Uygulamada yıldız/rozet, veli özeti, veli hesabı (KVKK).
- [ ] ~1.000 görsel + sesler → onaylı partiler.

**Faz 6 — Test (Claude)**
- [ ] Hiçbir şey bilmeyen biri gibi her senaryoyu dene: ilk giriş, üyelik,
      seviye, sekme değiştirme, LGS yılı/ünite, ders, tekrar, test, çıkış/giriş,
      telefon boyutu, site → uygulama. Takılınan ve hata veren her şeyi bul,
      düzelt, yeniden dene.

**İleride — ücret (öneri, karar YOK; şimdilik her şey ücretsiz)**
- Genel hep ücretsiz (sitede söz var: SSS "Ücretli mi? Hayır… ücretsiz ve reklamsız").
- Ücretli olabilecek: **LGS Sezon Paketi** (ilk 2 ünite ücretsiz; tek ödeme,
  Eylül–Haziran) ve Çocuk (ilk temalar ücretsiz; tamamı + veli raporu).
  Öğretmen hesabı ücretsiz. Reklam yok.
- Açma şartı: LGS içeriği tam + geri dönüş verisi (D7). Önceden kayıt olanlara
  "kurucu üye" hakkı.
- Pratik: iyzico/PayTR (Stripe Türkiye satıcısı desteklemiyor), şahıs şirketi,
  e-arşiv, mesafeli satış sözleşmesi; Play'de dijital içerik Play Billing.
- Açık soru: SSS sözünü şimdiden "Genel bölüm ücretsiz" diye daraltmak.

**Açık:** sunucu şifre 6 → 8 (eski, cevap bekliyor).

### Nerede duruyoruz (7 Ekim 2026 akşam, Mac)

**Hepsi yayında**, iki depo temiz ve push'lu. **Set 400/400** görselli kart.
266 test, tip denetimi ve derleme temiz. Magnific bakiyesi **130.152**
(bugün 73 + 109 = 182 görsel, 13.650 kredi).

Bugün yapılanlar (sırayla, commit'leriyle):
- Kanca cümlesi turu: 137 cümle + 43 kanca, 69 görsel — `b624630`
- Soru türleri yine sıralı (karışık sıra geri alındı) — `67cd1e6`
- 100 yeni kelime (301-400), 109 görsel — `aa5dc6b`
- Ders sonunda tekrar soruluyor ("Tekrarı yap" / "Şimdilik bitir") — `596c7b9`
- Harf dizme kutuları büyük — `8876e8f`
- Kanca kuralları depoda: `tools/kanca-kurallari.md` — `6d40a53`
- Kanca etiketinin üstünde "ÇAĞRIŞIM" başlığı — `07c884c`
- Soru/cevap ekranında görsel artık kırpılmıyor (16:9 + cover yerine
  %75 genişlikte 4:3; yükseklik aynı)

- Akşam son tur (kullanıcı istedi):
  - **Google ile giriş hatası düzeltildi:** tanıtım sayfasından "Giriş yap" →
    Google → `/ingilizce/?code=...` dönüşünde uygulama SDK kodu oturuma
    çevirmeden kullanıcıyı "girişsiz" sanıp karşılama kuralıyla
    (`karsilama.ts`, sabah eklenen) tanıtım sayfasına yolluyordu; giriş
    hiç tamamlanmıyordu. `uyelik.ts` `acilistaDonus` bayrağı artık
    `oturumVarGibi`ye katılıyor → SDK hazır olana kadar bekleme ekranı.
    **Canlıda bir kez dene** (gizli pencerede hafizada.com → Giriş yap →
    Google). Hâlâ siteye atarsa ikinci şüpheli: Supabase → Auth → URL
    Configuration'da `https://hafizada.com/ingilizce/` izinli dönüş
    adreslerinde yoksa Supabase Site URL'ye (kök) atar.
  - Kartta kelime + küçük hoparlör + anlam tek satırda ("friend 🔊 arkadaş"),
    tanışma ve cevap kartında (`CardFace.tsx` `KelimeSatiri`).
  - Egzersiz "Kendin seç": tam genişlik beyaz kart, belirgin ▾ ok.
  - Site: telefonda üst menüde "Hemen başla" yerine "Giriş yap" (çerçeveli);
    sarı kanca rozetinin başında "ÇAĞRIŞIM" (EN: "MEMORY HOOK") — mini ders,
    "Kanca nasıl bir şey?" kartları ve kelime sayfalarında (`site/stil.css`).

**Kayıtlı hesap (7 Ekim):** 4 (biri kullanıcının kendisi; dışarıdan 3,
hepsi Google, kayıttan sonra tekrar girmemiş). Girişsiz kullananlar sayılmıyor.

**Yeni kelime / kanca / cümle yazarken:** `tools/kanca-kurallari.md`.
Görsel: `tools/gorsel-recetesi.md` (75 kredi/görsel, kullanıcı onayıyla).

**Açık seçenekler (konuşuldu, yapılmadı):** kanca etiketi için anlamı
büyütmek, "≈" yerine "sesi:", cümlede yeşil (anlam) / sarı (kanca) renk
kodu, ilk kartta tek seferlik açıklama. Tekrar bölümünde soru sırası hâlâ
karışık (bilerek); kullanıcı istemedi.

### Instagram — AYRI KLASÖR (9 Ekim)

Instagram'ın her şeyi artık bu depoda değil, kendi başına çalışan
`instagram/` klasöründe (Hasan uygulama klasöründen ayrı bir yere taşıyacak).
İçinde `README.md` (bağlantılar, kurulum, komutlar), `NOTLAR.md` (durum ve
sıradaki iş), `CLAUDE.md`, üretici ve çizimler var. Instagram işine o
klasörün `NOTLAR.md`'sinden devam edilir.

Plan sayfası: https://claude.ai/artifact/W6uRjKZeTmAYNRbJXyZHpH

### Nerede duruyoruz (6 Ekim 2026)

**Hepsi yayında**, iki depo da temiz ve push'lu. 266 test, tip denetimi ve
derleme temiz.

| | |
|---|---|
| Kart seti | ✅ **266 / 300** görselli kart (6 Ekim'de 100 → 266) |
| Kart incelemesi | ✅ `kart-inceleme.xlsx` — 300 kartın türü, kalitesi, kategorisi, önerilen kararı |
| Site | ✅ `hafizada.com`: SSS, blog (6 yazı), 20 kelime sayfası, yasal sayfalar, iletişim formu |
| Arayüz dili | ✅ Türkçe / İngilizce |
| Üyelik | ✅ e-posta + Google, senkron, profil anında kaydediliyor |
| Search Console | ✅ doğrulandı, site haritası gönderildi |

**Sıradaki iş — kelime havuzu:**

1. **Kullanıcı `kart-inceleme.xlsx`'e bakacak:** 38 "Düzelt" kartı (sarı)
   ve yeni kanca önerileri; "SENİN KARARIN" sütunu. Onaylananlar
   `kart-havuzu-300.xlsx`'e işlenir (`node tools/import-xlsx.mjs` →
   `content/cards.json`),
   sonra o kartların görselleri üretilir → set 300.
2. **Kategoriler:** incelemede her kartın kategorisi var (18 kategori,
   `tools/kart-inceleme.mjs` → `KATEGORI`). Uygulamada nasıl kullanılacağı
   konuşulmadı (konuya göre ders? filtre? rozet?).
3. **Havuzu 300'ün üstüne çıkarmak:** iki parçalı / iki kelimelik kancalar,
   "kolay katman" (tanıdık/ödünç kelimeler ayrı bir seviye), aday üretim
   hattı (aşağıda 6).
4. **Kanca panosu 104'te kesiliyor** — set 266; çoklu pano ya da sayfalama.
5. Zayıf iki görsel: `draft`, `valve` (isteğe bağlı).
6. Sunucuda en kısa şifre 6 → 8 önerisi, **kullanıcı cevabı bekleniyor**.
7. ~15 Kasım: Search Console verisine bakıp kelime sayfası kararı.

### Nerede duruyorduk (4 Ekim 2026)

**Web yayında.** `https://hafizada.com` ve `https://hafizada.com/ingilizce/`
— HTTPS açık ve zorunlu. 257 test, tip denetimi ve derleme temiz.

| | |
|---|---|
| Tanıtım sayfası | ✅ kişi slider'ı, kanca bölümü, yöntem, senkron kartı |
| Üyelik | ✅ e-posta + şifre, doğrulama, şifre sıfırlama, bilgi adımı |
| İlerleme senkronu | ✅ çek-birleştir-yaz, açılışta ve her ders sonunda |
| Çıkışta temizlik | ✅ önce gönder, sonra sil |
| Hesap silme | ✅ edge function + yazarak onay |
| Ölçüm | ✅ `olaylar` tablosu, `pg_cron` temizliği |
| Android | ⏸ imzalı paket hazır, web'e dönünce rafa kalktı |

### Yapılacaklar

#### 1. Sızmış şifre koruması — ücretsiz planda YOK

6 Ekim'de bakıldı: Supabase'de "Prevent use of leaked passwords" yalnızca
Pro planda. Güvenlik taraması bunu uyarı olarak göstermeye devam edecek;
bilinçli kabul. Ücretsiz karşılığı: sunucudaki en kısa şifre 6, uygulama 8
istiyor — sunucuyu da 8 yapmak önerildi, kullanıcı onayı bekleniyor.

#### 2. Google ile giriş — ✅ YAPILDI (4 Ekim)

Çalışıyor ve doğrulandı: sağlayıcı `google`, e-posta onaylı, ad Google'dan
geliyor, üyelik ilk anda tamam (bilgi adımı çıkmıyor), ilerleme senkronu
dönüyor.

Kurulum kayıt olsun diye duruyor:

- **Google Cloud Console** → proje → *Google Auth Platform* → Audience:
  **External** → Branding: App name `Hafızada İngilizce` → **Clients** →
  Web application → Authorized redirect URI:
  `https://safbupshatjmfxdviwvp.supabase.co/auth/v1/callback`
  → **Audience → Publish app**
- **Supabase** → Authentication → Sign In / Providers → Google → Client ID
  + Secret → Save. Redirect URLs'te `https://hafizada.com/ingilizce/**` ve
  `http://localhost:5173/**`.
- **GitHub** → Actions secret `VITE_GOOGLE_GIRIS = 1`

> **Secret eklemek yetmiyor.** Vite yalnizca `env` bloğunda duran
> değişkeni paketliyor; `deploy.yml`'daki `env:` listesine de eklenmeli.
> Bu atlandı ve secret varken düğme görünmedi.

**Onay ekranında uygulama adı yerine `…supabase.co` yazıyor.** Branding'de
ad doğru girilmiş olsa bile böyle: Google doğrulanmamış uygulamalarda
OAuth geri dönüş adresinin alan adını gösteriyor, callback de Supabase'de.
Çözümü ya Google doğrulaması (gizlilik politikası + ana sayfa, günler) ya
da Supabase özel auth alan adı (ücretli). Şimdilik bırakıldı.

**Açık soru:** aynı e-postayla hem şifreyle hem Google'la giriş yapılırsa
tek hesap mı oluyor, iki ayrı hesap mı? Supabase e-posta eşleşmesiyle
birleştiriyor ama **test edilmedi.**

#### 3. Gerçek uçtan uca test

Test adresi bende yok, Resend'in gönderdiği postayı göremiyorum.

- Kayıt → doğrulama postası → bilgi adımı → ana ekranda gerçek ad
- Çıkış → tanıtım sayfasına döner, cihaz temizlenir → tekrar giriş →
  her şey geri gelir
- İki ayrı cihaz/tarayıcı → ilerleme ikisinde de aynı
- Hesabı sil → `SİL` yaz → hesap ve sunucudaki ilerleme gider

> **İlk denemeden önce bir kerelik:** `F12 → Application → Service
> Workers → Unregister`, sonra `Ctrl+Shift+R`. Gün boyunca üç kez
> "düzelmedi" sanmamızın sebebi buydu; sürüm geçişi düzeltmesi artık
> yayında ama bir kez elle temizlemek gerekiyor.

**Kodda bekleyenler:**

4. **Karşılama akışı üyelikten hiç bahsetmiyor.** İlk gelen kişi ürünü
   tanıyor ama hesabın ne işe yaradığını görmüyor.
5. **Android'e dönüş** — paket, imzalama ve sürüm betiği hazır; Play
   Console hesabı ve mağaza varlıkları kaldı (bkz. `YAYIN.md`).
6. **Kanca aday üretim hattı** — havuzu ~600'e çıkaran tek kaldıraç.
   CMU fonetik sözlüğü + Türkçe kelime listesi + fonem mesafesi → sıralı
   aday listesi. "Haa testi" insanda kalır; moat orası.
7. ~~Kalan 200 kartın görseli.~~ 6 Ekim: 266'sı tamam, kalan 34 kanca kararına bağlı.
8. **Drive'a yedek — ikinci aşama.** Aşama 1 (paylaş menüsü) yapıldı.
   Senkron geldiği için aciliyeti düştü; yedek yine de duruyor ve
   öneriliyor (senkron hesaba bağlı, yedek değil).

**Karar bekleyen:** depo herkese açık. Sır sızmıyor (kontrol edildi) ama
`NOTLAR.md` görsel üretim reçetesini ve gelir modelini taşıyor. Pages
ücretsiz planda yalnızca açık depoda çalışıyor, yani kapatmanın bedeli var.

**Açık öneriler (karar verilmedi):** kullanım istatistikleri anahtarını
Ayarlar'ın altına taşımak, istenmese de arada bildirim göndermek, tek kart
paylaşımı (`renderCardPost`) — Instagram içeriği için.

### Başka bilgisayarda devam etmek

İki depo var, ikisi de **aynı klasörde yan yana** olmalı:

```
git clone https://github.com/hasanozdemiryz-blip/ingilizce
git clone https://github.com/hasanozdemiryz-blip/hasanozdemiryz-blip.github.io
cd ingilizce && npm install && npm run dev
```

| | |
|---|---|
| `ingilizce` | Uygulama (`hafizada.com/ingilizce/`). `main`'e push = otomatik yayın |
| `hasanozdemiryz-blip.github.io` | Site (`hafizada.com`). **Elle düzenlenmez**: `npm run site -- ../hasanozdemiryz-blip.github.io` ile üretilir, sonra orada commit + push |

**Depoda olmayanlar (yeni makinede elle):**
- `.env.local` — `.env.example`'a bak. `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`
  (Supabase → Settings → API), `VITE_GOOGLE_GIRIS=1`. Yoksa uygulama
  üyeliksiz çalışır, bir şey bozulmaz.
- Supabase CLI girişi gerekirse gerçek bir Terminal'de `npx supabase login`
  (TTY'siz ortamda tarayıcı akışı çalışmıyor). 5 Ekim kurulumu panelden yapıldı.

**Dış hizmetler (durum 5 Ekim):**
- Supabase: `ilerleme`, `olaylar`, `iletisim` tabloları; `hesap-sil` ve
  `iletisim` işlevleri (ikisinde de Verify JWT kapalı).
- İletişim mesajları e-postayla gelmiyor (kullanıcı kararı) → Supabase →
  Table Editor → `iletisim`.
- Google Search Console: alan adı mülkü doğrulandı (Cloudflare TXT kaydı
  silinmemeli), `https://hafizada.com/sitemap.xml` gönderildi.
- ~15 Kasım: Search Console verisine bakıp kelime sayfalarını (şu an en sık
  20) genişletme kararı.

**Kart görseli üretmek (yeni makinede):** Claude'da Magnific bağlayıcısı
açık olmalı (claude.ai hesabına bağlı, makineye değil). Reçete, seed, stil
referansı ve adım adım akış `tools/gorsel-recetesi.md`'de; sahneler
`tools/gorsel-sahneleri.json`'da. `gorseller/` klasörü depoda yok — yeni
makinede boş başlar, yalnızca yeni kartlar için gerekir. Mevcut 266 görsel
depoda (`src/assets/cards/*.webp`).

**Kart incelemesi:** kaynak `tools/kart-inceleme.json` (kart → `tür|kalite|kategori|karar|not`);
`node tools/kart-inceleme.mjs` hem `kart-inceleme.xlsx`'i hem
`tools/gorsel-sirasi.json`'u yeniden üretir. Excel'e elle yazılan "SENİN
KARARIN" sütunu bu komutla **silinir** — önce kararları işle.

**Claude'a ilk mesaj önerisi:** "NOTLAR.md'nin Sırada bölümündeki SIRADAKİ İŞ kısmını ve
tools/gorsel-recetesi.md'yi oku, kaldığımız yerden devam edelim."

Yayın adımlarının tamamı `YAYIN.md`'de.

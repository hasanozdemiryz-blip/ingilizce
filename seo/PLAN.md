# hafizada.com SEO + yapay zekâ araması planı (aylık takipli)

## Bağlam
- Son 3 ay (4 Eki–10 Ara): **1.180 gösterim, 15 tıklama, ortalama sıra 19,6**.
- Gösterimin çoğu "boat ne demek", "door", "pillow ne demek" gibi aramalardan geliyor. Bunları Google kendi çeviri kutusuyla cevaplıyor, kimse tıklamıyor (`/kelime/boat/`: 172 gösterim, 0 tıklama).
- Tıklama gelenler: ana sayfa (7), "Günde 10 dakika" yazısı (3), "Türkçeye benzeyen kelimeler" yazısı (100 gösterim, 2 tıklama), LGS sayfaları.
- Şimdiye kadar yapılanlar dağınıktı: 31 Ekim'de blog, SEO başlığı ve SSS eklendi ama ölçülmedi. Google'ın yapay zekâ özetine (AI Overview) ve ChatGPT/Gemini'ye hiç bakılmadı.
- Arkadaşın Shopify şablonundaki yöntem bize uyarlanacak:
  1. başlangıç rakamları
  2. arama turu (Google + yapay zekâlar)
  3. her arama için tek hedef sayfa
  4. A–G gruplarında eski → yeni tablosu, kullanıcı seçer
  5. uygulama
  6. 2, 4 ve 8 hafta sonra ölçüm
- Ona eklenecek iki şey: aylık takip günü ve başka sitelerden bağlantı alma (backlink).

## Bu konuşmada alınan kararlar (NOTLAR KARARLAR'a eklenecek)
- **SEO önceliği Genel İngilizce.** KARARLAR 13'teki "odak LGS" ürün için geçerli kalır; SEO'da önce Genel.
- **KARARLAR 10 ("her şeyi verme") aynen kalır.**
  - Genel'de en fazla 50 kelime sayfası.
  - Liste sayfalarında: liste + Türkçe + mini test açık; çağrışım kartı yalnız 2–3 tane (vitrin).
  - Yeni konu sayfaları da bu kurala uyar.
- Google'da ve yapay zekâlarda arama yapılabilir:
  - kullanıcının Chrome'unda, dakikada en fazla 1 arama
  - listeyi önce kullanıcı onaylar
  - captcha çıkarsa durulur
- Yazı sayısında sabit sınır yok; boşluk kadar yazılır. Kalite şartı: ince ve kopya sayfa yok.

## Klasör ve dosyalar (yeni, `h_i` deposunda, git'te; başka makinede devam edilebilsin)
- `seo/gercekler.md`: platformun gerçekte yaptıkları ve "asla yazma" listesi.
  - Kaynak: KARARLAR + `instagram/CLAUDE.md`'deki söz verme yasağı.
  - Örnek yasaklar: mobil uygulama yok, "≈" yok, uydurma sayı yok, "1 numara" yok.
- `seo/veri/2026-12-baslangic/`:
  - Search Console 3 aylık sorgular ve sayfalar (CSV)
  - dizin raporu özeti
- `seo/serp/2026-12/`: her aramanın kaydı (ilk 10 sonuç, AI Overview, "Diğer kullanıcılar şunları da sordu", ilgili aramalar).
- `seo/harita.md`: arama → hedef sayfa tablosu.
- `seo/plan-A-G.md`: eski → yeni tabloları ve kullanıcının seçimleri.
- `seo/CHANGELOG.md`: her değişiklik (tarih, sayfa, eski → yeni, geri alma için commit numarası).
- `seo/rapor-YYYY-MM.md`: aylık rapor.
- Araçlar `tools/seo/` altında:
  - `tara.mjs`: üretilmiş site klasörünü tarar. Her sayfa için başlık ve uzunluğu, açıklama ve uzunluğu, H1 sayısı, canonical, JSON-LD türleri, noindex, kelime sayısı, görsel alt metni eksiklerini tabloya döker. Ağdan değil, `site.mjs`'in ürettiği klasörden okur.
  - `karsilastir.mjs`: iki Search Console CSV'sini sayfa ve sorgu bazında karşılaştırır (tıklama, gösterim, tıklama oranı, sıra farkı).
  - `oneri.mjs`: Google otomatik tamamlama ile konu aramalarının sinyalini toplar. Mevcut `tools/arama-sinyal.mjs`'teki `oneriler()` deseni kullanılır.

## Adımlar

### 1. Başlangıç (Claude yapar)
- Search Console → Performans → 3 ay, Dışa aktar (CSV), kullanıcının Chrome'unda (chrome-devtools).
- Dizin oluşturma → Sayfa sayısı özeti.
- "Üretken yapay zekâ performansı" raporu açılırsa o da kaydedilir. Bu rapor Search Console'da yeni çıktı; kontrol edilecek.
- `node tools/site.mjs <geçici klasör>` → `tools/seo/tara.mjs` → `seo/veri/.../tarama.md`.
- PageSpeed Insights: ana sayfa, 1 blog yazısı, 1 kelime sayfası, 1 ünite sayfası (telefon).

### 2. Arama listesi (kullanıcı onaylar)
- Kaynaklar:
  - Search Console'daki ilk ~50 sorgu
  - Genel İngilizce konu aramaları için `oneri.mjs` taraması. Örnekler: "en çok kullanılan ingilizce kelimeler", "ingilizce kelime nasıl ezberlenir", "türkçeye benzeyen ingilizce kelimeler", "mutfak eşyaları ingilizce", "duygular ingilizce", "günlük ingilizce kalıplar", "a1 ingilizce kelimeler", "ezberlemeden ingilizce".
- Sonuç: ~40–50 aramalık liste. Kullanıcıya gösterilir, onay alınır.

### 3. Google ve yapay zekâ turu
- Her onaylı arama Google'da açılır (hl=tr, gl=tr), dakikada en fazla 1.
- Kaydedilenler:
  - ilk 10 sonuç (alan adı ve sayfa türü: sözlük, blog, video, forum)
  - AI Overview var mı, hangi siteleri gösteriyor
  - AI Mode (udm=50), ana aramalarda
  - "Diğer kullanıcılar şunları da sordu", ilgili aramalar
- ChatGPT, Gemini ve Perplexity'ye 8–10 soru sorulur. Örnekler: "ingilizce kelime ezberlemenin en iyi yolu", "türkçe bilen biri için ingilizce kelime öğrenme sitesi". Kayıt: hafizada.com geçiyor mu, kimler öneriliyor.
  - Bunun için kullanıcının bu sitelerde oturum açmış olması lazım. Açık değilse o adım kullanıcıya bırakılır.

### 4. Analiz → `seo/harita.md`
- Her arama tek hedef sayfaya bağlanır:
  - "X ne demek" → kelime sayfası. Hedef tıklama değil, uzun kuyruk aramalar ("salt tuz mu demek", "box nasıl yazılır", "masanın ingilizce okunuşu").
  - Konu ve liste aramaları → konu sayfası (yeni) veya mevcut liste.
  - Yöntem aramaları → blog yazısı.
  - "8 sınıf 9 ünite bulmaca" → LGS ünite sayfası.
- Sıraya göre işlem kuralı:
  - 5–20. sırada ama tıklanmıyorsa → başlık ve açıklama yeniden yazılır.
  - 2–4. sayfadaysa → sayfa güçlendirilir: ilk 2–3 cümlede doğrudan cevap, tablo, SSS, iç bağlantı.
  - Hiç sayfa yoksa → yeni sayfa (önce mevcut bir sayfanın kapsayıp kapsamadığı kontrol edilir).
  - Yapay zekâ cevabı rakibi gösteriyorsa → gösterilen sayfaya bakılır, bizim sayfaya kısa doğrudan cevap, tablo ve SSS eklenir.
- Teknik bulgular ayrıca sıralanır:
  - H1 sayısı, başlık ≤ 60 harf, açıklama ≤ 155 harf
  - yasal sayfaların sonuçlarda çıkması (noindex önerisi zaten notlarda var)
  - `sitemap.xml` lastmod
  - kelime sayfasında hangi JSON-LD türleri var
  - görsel alt metni, hız

### 5. A–G planı (`seo/plan-A-G.md`, kullanıcı seçer)
- **A. Başlık ve açıklama:** gösterim alan ama tıklanmayan sayfalar. Örnekler: `/kelime/boat/`, `full`, `door`, `pillow`, `lamp`; "Türkçeye benzeyen kelimeler" yazısı (%2 tıklama oranı).
  - Kelime sayfalarının başlık kalıbı `site.mjs`'te tek yerden değişir; 50 sayfaya birden uygulanır.
- **B. İç bağlantı:** blog → konu sayfası → kelime sayfası ağacı, menü, `ilgili` künyesi (mevcut).
- **C. Ana sayfa:** H1, başlık ve açıklama; Genel önceliğine göre.
- **D. Konu sayfaları (yeni, Genel):** "Mutfak eşyaları İngilizce" gibi.
  - Yapı: liste + Türkçe + okunuş + mini test, 2–3 çağrışım kartı (vitrin), "platformda çalış" çağrısı.
  - Kaynak: `content/cards.json` konuları ve `tools/site-veri.mjs`.
  - Üretim: `site.mjs`'teki LGS ünite sayfası deseniyle.
- **E. Blog rehberleri (Genel):** haritadaki boşluk kadar. Mevcut künye alanları kullanılır: `seoBaslik`, `guncelleme`, `sss` (FAQPage), `ilgili`.
- **F. Teknik:** tarama ve PageSpeed bulguları (yasal sayfalar, JSON-LD, lastmod, görseller).
- **G. Kullanıcı işleri:**
  - Search Console'da "Dizine eklenmesini iste"
  - backlink listesi: öğretmen blogları, eğitim forumları, okul ve rehberlik siteleri, YouTube ve TikTok açıklamaları. Hazır metinleri Claude yazar, gönderimi kullanıcı yapar.

### 6. Uygulama (seçilen maddeler)
- Değişiklik yerleri:
  - `tools/site.mjs` (kalıplar, sitemap, JSON-LD)
  - `site/blog/*.html` (yazılar)
  - `tools/site-bolumler.mjs` ve `tools/site-veri.mjs` (konu sayfaları)
- Önce yerelde üretilir, sonra telefon (390 px) ve masaüstü (1440 px) ekran görüntüsü alınır. Menü ve bağlantılar tıklanarak denenir (KARARLAR 12).
- Yayın:
  - `npm run site -- ../hasanozdemiryz-blip.github.io`
  - site deposunda commit + push
  - `h_i` deposunda commit + push
  - ikisi birlikte gider (CLAUDE.md kuralı)
- Her madde `seo/CHANGELOG.md`'ye yazılır. Değişen sayfalar için "Dizine eklenmesini iste" yapılır (Claude, Chrome'da).

### 7. Ölçüm ve aylık takip
- **+2, +4 ve +8 hafta:** Search Console dışa aktarılır, `karsilastir.mjs` başlangıçla karşılaştırır. Ana aramalar Google'da ve yapay zekâlarda yeniden kontrol edilir (+4 ve +8 hafta).
- **Aylık takip günü: her ayın 13'ü**, kullanıcı "SEO aylık takip" der.
  1. Search Console dışa aktarma → `seo/veri/YYYY-MM/`
  2. karşılaştırma (geçen ay ve başlangıçla)
  3. ilk 20 aramanın Google ve AI Overview durumu
  4. 5 yapay zekâ sorusu
  5. `seo/rapor-YYYY-MM.md`: ne yükseldi, ne düştü, bir sonraki ayın A–G maddeleri
  6. NOTLAR güncellenir
- NOTLAR "Sırada" bölümüne kalıcı madde eklenir: "SEO aylık takip: her ayın 13'ü, son rapor: …".

## Zamanlama
- Bu hafta: 1–4 (başlangıç, liste onayı, tur, harita).
- Sonra: A–G seçimi ve uygulama.
- İlk ölçüm 2 hafta sonra.
- Mart–Haziran arama zirvesine yetişmek için D ve E Ocak'ta biter.

## Doğrulama
- `tara.mjs` çıktısında her yayındaki sayfa için:
  - başlık ≤ 60, açıklama ≤ 155
  - tek H1
  - canonical doğru
  - noindex yalnız amaçlanan sayfalarda
- Yeni sayfalar `sitemap.xml`'de görünür.
- Google Zengin Sonuçlar Testi: FAQPage ve diğer JSON-LD hatasız.
- Mevcut bağlantı denetimi (31 Ekim'deki gibi) ve testler (`npm test`) yeşil.
- Canlıda 375 px'te tıklama testi.
- Search Console: URL denetimi "Dizinde", 2/4/8 hafta karşılaştırma tablosu.

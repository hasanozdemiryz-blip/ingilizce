# A–G planı: Aralık 2026 (13 Ara)

Kullanıcı 13 Ara gece "onay isteme, baştan sona bitir" dedi. Bu yüzden aşağıdakilerin hepsi Claude'un seçimiyle yapıldı ve yayımlandı.
Geri alma: `seo/CHANGELOG.md`'deki commit'ler (iki depo).

## A. Başlık ve açıklama ✅
| Sayfa | Eski | Yeni |
|---|---|---|
| 50 kelime sayfası | "Boat ne demek? Türkçe anlamı, okunuşu ve örnek cümle — Hafızada" (63–66 harf) | "Boat ne demek? Türkçesi “tekne”, okunuşu ve örnekler" (≤60; sığmazsa kısa kalıp) |
| 50 kelime sayfası açıklama | örnek + "≈" çağrışım | "Boat Türkçede “tekne” demek, okunuşu “bout”. Diğer anlamları, kalıplar, örnek cümleler ve akılda kalan çağrışımı." |
| 10 LGS ünite | "8. Sınıf İngilizce 1. Ünite Kelimeleri: Friendship — Türkçe Anlamları ve Hafıza Teknikleri \| Hafızada" (~100) | "8. Sınıf İngilizce 1. Ünite Kelimeleri: Friendship ve Anlamları" (≤60) |
| /lgs/, çıkmış sorular, örnek kelimeler, çocuk | "\| Hafızada" ekli, 71–81 | ek kaldırıldı, ≤60 |
| /kelimeler/ | 96 harf | "Sık Kullanılan 50 İngilizce Kelime: Anlamları ve Okunuşları" |
| /blog/ | 61 | "Blog: İngilizce Kelime Öğrenme Yazıları \| Hafızada" |
| Ana sayfa açıklama | 183 harf, "çocuklar için" (Çocuk gizli) | 150 harf, Genel + LGS |
| 8 blog açıklaması | 161–186 | ≤155 |

## B. İç bağlantı ✅
- `/kelimeler/` → 11 konu sayfası ("Konulara göre kelimeler").
- Kelime sayfasındaki "Konu: …" rozeti → konu sayfası.
- Konu sayfaları birbirine ("Diğer konular"), kelime sayfalarına ve ezberleme yazısına bağlanıyor.
- Eski genel yazılar (nasıl ezberlenir, aralıklı tekrar, günde 10 dakika) → yeni yazılar.

## C. Ana sayfa ✅ (kısmen)
- Açıklama düzeltildi.
- SSS'ye "Hangi seviyeler var?" eklendi (Başlangıç A1–A2, Orta B1+), Türkçe ve İngilizce. Sebep: ChatGPT, özelliklerini açık yazan siteleri öneriyor.
- H1 aynı kaldı (KARARLAR 10: başlık A).

## D. Konu sayfaları ✅ (11 yeni)
`tools/site-konular.mjs`:
- mutfak-ve-yemek, ev-esyalari, hayvanlar, vucut, kiyafetler, doga-ve-hava, ulasim, okul, spor, sifatlar, fiiller
- Her sayfada: liste + Türkçe + Dinle + 8 soruluk test + SSS (FAQPage) + DefinedTermSet.
- Çağrışım kartı en fazla 3 ve yalnız sayfası olan kelimelerden (KARARLAR 10).
- **Görsel üretilmedi** (Magnific kredisi harcanmadı); mevcut kart görselleri kullanıldı.

## E. Blog ✅ (5 yeni + 1 genişletme)
- Yeni:
  - ingilizce-kelime-ezberleme-teknikleri
  - ingilizce-kelime-defteri-nasil-tutulur
  - en-cok-kullanilan-ingilizce-kelimeler
  - ingilizce-gunluk-kaliplar
  - ucretsiz-ingilizce-kelime-ezberleme-siteleri
- Genişletilen: turkceye-benzeyen-ingilizce-kelimeler (+30 dilimize geçmiş kelime, +2 SSS).

## F. Teknik ✅ (kısmen)
- 50 kelime sayfası zenginleşti: ~140 → ~280 kelime (`tools/kelime-zengin.json`), FAQPage eklendi.
- Blog yazısı içindeki "Hemen başla" düğmesinin okunmayan rengi düzeltildi (Lighthouse kontrast).
- Bağlantı denetimi aracı: `tools/seo/baglanti.mjs`; 0 kırık.
- **Yapılmadı / sonraki ay:**
  - PageSpeed (anahtarsız API kotası doluydu; Search Console → Önemli Web Verileri'ne bakılacak).
  - Lighthouse erişilebilirlik küçükleri: kırıntı bağlantı kontrastı, logo aria-label. Tasarım değişikliği olduğu için kullanıcıya sorulacak.
  - "Keşfedildi, dizinde değil" sayfaları (brother, fish, freeze, season, lgs/ornek-kelimeler, lgs/2-unite, lgs-full yazısı): zenginleştirildi; dizine ekleme istendi.

## G. Kullanıcı işleri → `seo/G-kullanici-isleri.md`
Önce backlink. Ayrıca AI Modu ve ChatGPT'nin kaynak gösterdiği "İngilizce öğrenme siteleri" listelerine girmek: hotcourses-turkey, lele-app, technopat ve donanımhaber konuları.

## Sonraki ay adayları (13 Ocak takibinde karar)
1. A1–A2 kelime listesi sayfası (Başlangıç seviyesi).
2. Duygular ve meslekler: LGS kartlarından Genel'e akanlarla konu büyürse sayfa.
3. Sayfası olmayan konular için vitrin: Magnific ile 2–3 görsel (kredi, kullanıcı onayıyla).
4. Ocak sonu: LGS aramaları zirveye giriyor (Mart–Haziran). LGS ünite sayfalarını SERP'e göre güçlendir.

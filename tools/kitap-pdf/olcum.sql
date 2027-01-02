-- KANAL RAPORU: gun ve sayfa bazinda. Supabase SQL ekraninda calisir.
select (olustu at time zone 'Europe/Istanbul')::date gun, veri->>'sayfa' sayfa,
  count(*) filter (where ad='kanal_ziyaret') ziyaret,
  count(distinct kimlik) benzersiz,
  count(distinct kimlik) filter (where ad='kanal_ziyaret' and (veri->>'tekrar')::boolean) tekrar_gelen,
  count(*) filter (where ad='kanal_pdf') pdf, count(*) filter (where ad='kanal_mp3') mp3,
  count(distinct kimlik) filter (where ad='kanal_ses_basla') dinleyen,
  round(sum((veri->>'sn')::numeric) filter (where ad='kanal_ses') / nullif(count(distinct kimlik) filter (where ad='kanal_ses'),0)) ort_dinleme_sn,
  count(*) filter (where ad='kanal_sinav_basla') sinav_basladi, count(*) filter (where ad='kanal_sinav_bitti') sinav_bitti,
  round(avg((veri->>'dogru')::numeric) filter (where ad='kanal_sinav_bitti'),1) ort_dogru,
  count(*) filter (where ad='kanal_katil') katil_tik
from olaylar where platform='kanal' group by 1,2 order by 1 desc, 3 desc;

// Search Console URL denetimi sayfasinda "Dizine eklenmesini iste"ye basar ve SONUCU okur.
// Kullanim (chrome-devtools): denetim kutusuna URL yaz + Enter, localStorage.gscHedef = URL,
// sonra bu dosyayi evaluate_script sourcePath ile calistir.
// Eski acik kalan diyaloglari sonuc sanmamak icin istek ONCESI ve SONRASI sayilar karsilastirilir.
async () => {
  const bekle = ms => new Promise(r => setTimeout(r, ms));
  const hedef = localStorage.gscHedef;
  const gorunen = () => [...document.querySelectorAll('[role=button]')].filter(x => x.getBoundingClientRect().width > 0);
  const say = re => [...document.querySelectorAll('[role=dialog],[role=alertdialog]')]
    .filter(d => d.getBoundingClientRect().width > 0 && re.test(d.innerText)).length;
  const ISTENDI = /Dizine eklenmesi istendi/, KOTA = /Kota Aşıldı/i, HATA = /Bir sorun oluştu|Bir hata oluştu/i;
  for (const k of gorunen().filter(x => /^(TAMAM|KAPAT|Kapat|Tamam)$/.test((x.innerText || '').trim()))) k.click();
  let ok = false;
  for (let i = 0; i < 60; i++) {
    const yukl = [...document.querySelectorAll('[role=dialog]')].some(d => d.getBoundingClientRect().width > 0 && /veri alınıyor/.test(d.innerText));
    const ust = [...document.querySelectorAll('*')].some(e => e.children.length === 0 && e.textContent.trim() === hedef && e.getBoundingClientRect().width > 0);
    if (!yukl && ust && gorunen().some(x => x.textContent.includes('Dizine eklenmesini iste'))) { ok = true; break; }
    await bekle(2000);
  }
  if (!ok) return hedef + ' | sayfa yüklenmedi';
  const durum = (document.body.innerText.match(/URL Google'da[^\n]*/) || ['?'])[0];
  const once = [say(ISTENDI), say(KOTA), say(HATA)];
  gorunen().find(x => x.textContent.includes('Dizine eklenmesini iste')).click();
  for (let j = 0; j < 90; j++) {
    await bekle(2000);
    const simdi = [say(ISTENDI), say(KOTA), say(HATA)];
    const sonuc = simdi[0] > once[0] ? 'İSTENDİ' : simdi[1] > once[1] ? 'KOTA AŞILDI' : simdi[2] > once[2] ? 'HATA' : null;
    if (sonuc) {
      await bekle(800);
      for (const k of gorunen().filter(x => /^(TAMAM|KAPAT|Kapat|Tamam)$/.test((x.innerText || '').trim()))) k.click();
      return hedef + ' | ' + durum + ' | ' + sonuc;
    }
  }
  return hedef + ' | ' + durum + ' | zaman aşımı';
}

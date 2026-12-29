/**
 * EN KUCUK PDF YAZICI: her sayfa tek bir JPEG.
 *
 * Kutuphane eklenmedi: ihtiyac yalnizca "resimleri sayfa sayfa tek dosyada
 * ver". Yazi resmin icinde oldugu icin Turkce harfte font gomme derdi yok.
 */
export type PdfSayfa = { jpeg: Uint8Array<ArrayBuffer>; en: number; boy: number };

/** Sayfalar 360 punto genislikte: telefonda ekrani doldurur, yazicida A5'e yakin. */
const GENISLIK = 360;

export function pdfYap(sayfalar: readonly PdfSayfa[], baslik: string): Blob {
  const metin = new TextEncoder();
  const parcalar: Uint8Array<ArrayBuffer>[] = [];
  const yer: number[] = [];
  let boy = 0;
  const yaz = (p: string | Uint8Array<ArrayBuffer>) => {
    const b = typeof p === 'string' ? metin.encode(p) : p;
    parcalar.push(b);
    boy += b.length;
  };
  const nesne = (no: number, ...govde: (string | Uint8Array<ArrayBuffer>)[]) => {
    yer[no] = boy;
    yaz(`${no} 0 obj\n`);
    govde.forEach(yaz);
    yaz('\nendobj\n');
  };

  yaz('%PDF-1.4\n%\u00e2\u00e3\u00cf\u00d3\n');
  nesne(1, '<< /Type /Catalog /Pages 2 0 R >>');
  nesne(2, `<< /Type /Pages /Count ${sayfalar.length} /Kids [${sayfalar.map((_, i) => `${4 + i * 3} 0 R`).join(' ')}] >>`);
  // Baslik UTF-16BE: Turkce harfler dosya bilgisinde bozulmasin
  const onalti = Array.from(baslik, (h) => h.charCodeAt(0).toString(16).padStart(4, '0')).join('');
  nesne(3, `<< /Title <feff${onalti}> /Producer (hafizada.com) >>`);
  sayfalar.forEach((s, i) => {
    const no = 4 + i * 3;
    const h = Math.round((GENISLIK * s.boy) / s.en);
    const icerik = `q ${GENISLIK} 0 0 ${h} 0 0 cm /R Do Q`;
    nesne(no, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${GENISLIK} ${h}] /Resources << /XObject << /R ${no + 2} 0 R >> >> /Contents ${no + 1} 0 R >>`);
    nesne(no + 1, `<< /Length ${icerik.length} >>\nstream\n${icerik}\nendstream`);
    nesne(
      no + 2,
      `<< /Type /XObject /Subtype /Image /Width ${s.en} /Height ${s.boy} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${s.jpeg.length} >>\nstream\n`,
      s.jpeg,
      '\nendstream',
    );
  });
  const son = 4 + sayfalar.length * 3;
  const tablo = boy;
  yaz(`xref\n0 ${son}\n0000000000 65535 f \n`);
  for (let n = 1; n < son; n++) yaz(`${String(yer[n]).padStart(10, '0')} 00000 n \n`);
  yaz(`trailer\n<< /Size ${son} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${tablo}\n%%EOF\n`);
  return new Blob(parcalar, { type: 'application/pdf' });
}

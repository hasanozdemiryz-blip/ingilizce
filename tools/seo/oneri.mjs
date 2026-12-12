// Konu aramalari icin Google Turkiye otomatik tamamlama sinyali.
// Her tohum icin: tohum + " " ve tohum + harf (a..z secili) onerileri.
// Sayi (hacim) degil; insanlarin gercekten yazdigi kaliplar.
//
//   node tools/seo/oneri.mjs "ingilizce kelime" "mutfak eşyaları ingilizce" > seo/veri/<tarih>/oneri.md
// Tohum verilmezse asagidaki VARSAYILAN listesi kullanilir.
const VARSAYILAN = [
  'ingilizce kelime',
  'ingilizce kelime ezberleme',
  'en çok kullanılan ingilizce kelimeler',
  'türkçeye benzeyen ingilizce kelimeler',
  'ingilizce kelimeler türkçe anlamları',
  'ingilizce günlük kalıplar',
  'a1 ingilizce kelimeler',
  'ingilizce öğrenme',
  'ezberlemeden ingilizce',
  'ingilizce kelime nasıl',
  'mutfak eşyaları ingilizce',
  'duygular ingilizce',
  'meslekler ingilizce',
  'hayvanlar ingilizce',
  'ingilizce kelime listesi',
  'ingilizce kelime oyunu',
  'ingilizce kelime kartları',
];
const HARF = 'abcdefghiklmnoprstuyz'.split('');
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));

async function oneriler(q) {
  const u = `https://suggestqueries.google.com/complete/search?client=firefox&hl=tr&gl=tr&ie=utf-8&oe=utf-8&q=${encodeURIComponent(q)}`;
  for (let deneme = 0; deneme < 3; deneme++) {
    try {
      const c = await fetch(u, { headers: { 'user-agent': 'Mozilla/5.0' } });
      if (c.ok) return (await c.json())[1] ?? [];
    } catch {}
    await bekle(2000);
  }
  return [];
}

const tohumlar = process.argv.slice(2).length ? process.argv.slice(2) : VARSAYILAN;
console.log(`# Google otomatik tamamlama (TR, ${new Date().toISOString().slice(0, 10)})\n`);
console.log('Sıra = Google\'ın önerdiği sıra (üstteki daha sık). Hacim değil, sinyal.\n');
for (const t of tohumlar) {
  const ust = await oneriler(`${t} `);
  await bekle(300);
  const uzun = new Set();
  for (const h of HARF) {
    for (const s of await oneriler(`${t} ${h}`)) if (!ust.includes(s)) uzun.add(s);
    await bekle(300);
  }
  console.log(`## ${t}\n`);
  console.log(`- **Üst:** ${ust.join(' · ') || '—'}`);
  console.log(`- **Uzun kuyruk (${uzun.size}):** ${[...uzun].join(' · ') || '—'}\n`);
}

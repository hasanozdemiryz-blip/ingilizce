// Kitap erisim kodlari uretir (tek kullanimlik).
//   node tools/kod-uret.mjs 50            -> 50 kod: ekrana CSV + SQL
//   node tools/kod-uret.mjs 50 lgs        -> urun etiketi 'lgs'
// Cikan SQL'i Supabase SQL editorunde calistir; CSV'yi Shopier siparislerine
// tek tek gondermek icin sakla. Kodlar depoya GIRMEZ (kodlar/ .gitignore'da).
import { randomInt } from 'node:crypto';
import fs from 'node:fs';

const n = Number(process.argv[2] || 10);
const urun = process.argv[3] || 'genel';
// Karistirilan harfler yok: 0/O, 1/I/L, 5/S, 2/Z, 8/B
const ABC = 'ACDEFGHJKMNPQRTUVWXY34679';
const parca = () => Array.from({ length: 4 }, () => ABC[randomInt(ABC.length)]).join('');
const kodlar = new Set();
while (kodlar.size < n) kodlar.add(`${parca()}${parca()}`);
const liste = [...kodlar];
const gorunen = (k) => `HFZ-${k.slice(0, 4)}-${k.slice(4)}`;

fs.mkdirSync('kodlar', { recursive: true });
// Ayni gun ikinci kez calisirsa oncekinin ustune yazmasin: -2, -3...
const gun = new Date().toISOString().slice(0, 10);
let tarih = gun;
for (let i = 2; fs.existsSync(`kodlar/${tarih}-${urun}.csv`); i++) tarih = `${gun}-${i}`;
const csv = 'kod,urun\n' + liste.map((k) => `${gorunen(k)},${urun}`).join('\n') + '\n';
// Veritabaninda tiresiz ve HFZ onekli tutulur; kod_kullan girilenden harf/rakam disini atar.
const sql = `insert into public.kitap_kod (kod, urun) values\n${liste.map((k) => `  ('HFZ${k}', '${urun}')`).join(',\n')};\n`;
fs.writeFileSync(`kodlar/${tarih}-${urun}.csv`, csv);
fs.writeFileSync(`kodlar/${tarih}-${urun}.sql`, sql);
console.log(`${n} kod: kodlar/${tarih}-${urun}.csv ve .sql`);

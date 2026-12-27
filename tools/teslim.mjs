// SIPARIS TESLIMI: isme ozel PDF + siradaki bos kod + musteriye gidecek mesaj.
//   node tools/teslim.mjs "Ad Soyad" [siparis-no]
// Once kod stogu olmali: node tools/kod-uret.mjs 100  (SQL'i Supabase'de calistir).
// Ayni siparis no / ayni ad ikinci kez calisirsa YENI KOD HARCANMAZ, ayni kod verilir.
// kodlar/ ve kitap-cikti/ depoya girmez.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const KOK = path.resolve(import.meta.dirname, '..');
const [ad, siparis = ''] = process.argv.slice(2);
if (!ad?.trim()) { console.error('Kullanim: node tools/teslim.mjs "Ad Soyad" [siparis-no]'); process.exit(1); }
if (/[;\r\n]/.test(ad + siparis)) { console.error('Ad ve siparis no ";" iceremez.'); process.exit(1); }
const K = path.join(KOK, 'kodlar');
const DEFTER = path.join(K, 'teslim.csv');
const defter = fs.existsSync(DEFTER)
  ? fs.readFileSync(DEFTER, 'utf8').trim().split(/\r?\n/).slice(1).map((s) => s.split(';'))
  : [];
const onceki = defter.find((s) => (siparis ? s[1] === siparis : s[2] === ad && !s[1]));

let kod = onceki?.[3];
if (!kod) {
  const verilen = new Set(defter.map((s) => s[3]));
  const stok = (fs.existsSync(K) ? fs.readdirSync(K) : [])
    .filter((f) => /-genel\.csv$/.test(f)).sort()
    .flatMap((f) => fs.readFileSync(path.join(K, f), 'utf8').trim().split(/\r?\n/).slice(1).map((s) => s.split(',')[0]));
  kod = stok.find((k) => !verilen.has(k));
  if (!kod) { console.error('Bos kod kalmadi. Once: node tools/kod-uret.mjs 100 ve SQL\'i Supabase\'de calistir.'); process.exit(1); }
  console.log(`Kalan bos kod: ${stok.length - verilen.size - 1}`);
}

// PDF once: uretim yarida kalirsa kod harcanmis gorunmesin.
execFileSync(process.execPath, [path.join(KOK, 'tools/kitap-pdf/uret.mjs'), ad], { stdio: 'inherit' });
if (!onceki) {
  if (!defter.length) fs.writeFileSync(DEFTER, 'tarih;siparis;ad;kod\n');
  fs.appendFileSync(DEFTER, `${new Date().toISOString().slice(0, 10)};${siparis};${ad};${kod}\n`);
}
const mesaj = `Merhaba ${ad.trim().split(/\s+/)[0]},

Kitabın hazır, senin adına düzenlendi:
[PDF BAĞLANTISI]

Online alıştırmalar için kodun: ${kod}

Kodu bir kez girmen yeterli:
1. hafizada.com/ingilizce/?s=kod adresini aç
2. Hesap aç ya da giriş yap
3. Kodu yaz

Bütün bölümler hesabında süresiz açılır. Kodunu sakla, kimseyle paylaşma.
Takıldığın yer olursa bu mesaja yazman yeterli.

Hafızada İngilizce
`;
const klasor = fs.readdirSync(path.join(KOK, 'kitap-cikti')).map((d) => path.join(KOK, 'kitap-cikti', d))
  .filter((d) => !path.basename(d).startsWith('_')).sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0];
fs.writeFileSync(path.join(klasor, 'mesaj.txt'), mesaj);
console.log(`\n${mesaj}\nKlasor: ${klasor}`);

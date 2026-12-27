// Shopier urun gorselleri (1200x1200): site/medya/kitap -> kitap-cikti/shopier/  ·  node tools/shopier-gorsel.mjs
import fs from 'node:fs';import path from 'node:path';import sharp from 'sharp';
const KOK=path.resolve(import.meta.dirname,'..'),H=path.join(KOK,'kitap-cikti/shopier');fs.mkdirSync(H,{recursive:true});
const N=1200,koy=async(ad,dosyalar,zemin,h)=>{
  const im=await Promise.all(dosyalar.map(async d=>{
    const b=await sharp(path.join(KOK,'site/medya/kitap',d+'.webp')).resize({height:h}).png().toBuffer(),{width:w}=await sharp(b).metadata();
    const m=Buffer.from(`<svg width="${w}" height="${h}"><rect width="${w}" height="${h}" rx="28"/></svg>`);
    return{w,b:await sharp(b).composite([{input:m,blend:'dest-in'}]).png().toBuffer()}}));
  const ara=50,top=im.reduce((a,x)=>a+x.w,0)+ara*(im.length-1);let x=Math.round((N-top)/2);
  await sharp({create:{width:N,height:N,channels:3,background:zemin}}).composite(im.map(i=>{const r={input:i.b,left:x,top:Math.round((N-h)/2)};x+=i.w+ara;return r})).jpeg({quality:92}).toFile(path.join(H,ad+'.jpg'))};
await koy('1-kapak',['kapak'],'#ffcf3a',1100);
await koy('2-kelime-sayfalari',['kelime-1','kelime-2'],'#fff3cf',980);
await koy('3-kendini-dene',['dene','hatirla'],'#fff3cf',980);
await koy('4-online',['online','takip'],'#dff3e8',980);
console.log(H);

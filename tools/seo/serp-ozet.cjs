// seo/serp/<ay>/NN.json dosyalarini tek satirlik ozetlere cevirir.
const fs=require('fs');const path=require('path');const d=process.argv[2];
for(const f of fs.readdirSync(d).filter(f=>/^\d+\.json$/.test(f)).sort()){
 const s=fs.readFileSync(path.join(d,f),'utf8');let j;try{j=JSON.parse(s.slice(s.indexOf('{'),s.lastIndexOf('}')+1))}catch{console.log(f,'BOZUK');continue}
 if(j.captcha){console.log(f,'CAPTCHA');continue}
 if(j.ai){console.log(f,'[AI Mode]',j.q,'| kaynak:',(j.kaynaklar||[]).slice(0,10).join(','),'| hafizada:',/hafizada/.test(JSON.stringify(j))?'VAR':'yok');continue}
 console.log(f,j.q,'| biz:',j.biz||'-','|',(j.sonuclar||[]).map(r=>r.site).slice(0,8).join(','),'| AIO:',j.aio?('VAR '+(j.aioKaynak||[]).slice(0,6).join(',')):'yok','| PAA:',(j.paa||[]).slice(0,4).join(' / '),'| kutu:',(j.kutular||[]).join(','));
}

// Uretilmis site klasorunu yerelde sunar (yalniz 127.0.0.1). Paket gerekmez.
//   node tools/seo/onizle.mjs <site klasoru> [port]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const kok = path.resolve(process.argv[2]);
const port = Number(process.argv[3] || 4789);
const TUR = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.mp4': 'video/mp4', '.xml': 'application/xml', '.txt': 'text/plain', '.json': 'application/json', '.mp3': 'audio/mpeg' };

http
  .createServer((req, res) => {
    let p = path.join(kok, decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (!p.startsWith(kok)) return res.writeHead(403).end();
    if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, 'index.html');
    if (!fs.existsSync(p)) return res.writeHead(404).end('yok');
    res.writeHead(200, { 'content-type': TUR[path.extname(p)] || 'application/octet-stream' });
    fs.createReadStream(p).pipe(res);
  })
  .listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}/`));

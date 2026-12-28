// node render.js <folder-frame> [detik ...]   (tanpa detik = semua frame)
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');
(async()=>{const[out,...r]=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
 const srv=http.createServer((q,s)=>{const p=path.join(__dirname,decodeURIComponent(q.url.split('?')[0]));fs.readFile(p,(e,d)=>{if(e){s.writeHead(404);return s.end()}s.writeHead(200,p.endsWith('.html')?{'Content-Type':'text/html'}:p.endsWith('.js')?{'Content-Type':'text/javascript'}:{});s.end(d)})});
 await new Promise(k=>srv.listen(0,'127.0.0.1',k));const b=await chromium.launch(),N=r.length?1:4;
 await Promise.all([...Array(N).keys()].map(async w=>{const p=await b.newPage();p.on('pageerror',e=>{console.error('ERR',e.message);process.exit(1)});
  await p.goto(`http://127.0.0.1:${srv.address().port}/scene.html?f=0`);await p.evaluate(()=>window.siap);const T=await p.evaluate(()=>window.TOTAL);
  const F=r.length?r.map(x=>Math.round(x*30)):[...Array(T).keys()].filter(i=>i%N==w);
  for(const f of F)fs.writeFileSync(`${out}/f_${String(f).padStart(4,'0')}.jpg`,Buffer.from((await p.evaluate(f=>window.renderFrame(f),f)).split(',')[1],'base64'))}));
 await b.close();srv.close();console.log('selesai')})();

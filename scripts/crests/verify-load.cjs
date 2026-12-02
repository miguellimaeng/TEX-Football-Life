// Loads the game and checks every crest image actually decodes (naturalWidth>0). Usage: node verify-load.cjs [legacy]
const {chromium,webkit}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const engine=process.env.TEX_ENGINE==='webkit'?webkit:chromium;const base=process.argv[2]==='legacy'?'legacy':'.';
const types={'.html':'text/html','.js':'text/javascript','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.webmanifest':'application/json'};
const srv=http.createServer((q,r)=>{let p=new URL(q.url,'http://x').pathname;if(p==='/')p='/index.html';const f=path.join(process.cwd(),base,p);if(!f.startsWith(path.join(process.cwd(),base))||!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',types[path.extname(f)]||'application/octet-stream');r.end(fs.readFileSync(f))});
(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));const b=await engine.launch();const pg=await b.newPage();await pg.goto('http://127.0.0.1:'+srv.address().port+'/');await pg.waitForTimeout(2500);
 await pg.evaluate(()=>window.TEX_DATA_READY);
 const res=await pg.evaluate(async()=>{const names=[...new Set(Object.values(managerPool(null)).flat())];const out={ok:[],broken:[],fallback:[]};
  const els=names.map(n=>[n,crestFor(n)]);document.body.append(...els.map(e=>{e[1].style.cssText='position:fixed;left:-999px';return e[1]}));
  await new Promise(r=>setTimeout(r,12000));
  for(const [n,el] of els){const i=el.querySelector('img');if(!i)out.fallback.push(n);else if(i.complete&&i.naturalWidth>0)out.ok.push([n,i.getAttribute('src')]);else out.broken.push([n,i.getAttribute('src')])}return out});
 console.log(JSON.stringify({engine:process.env.TEX_ENGINE||'chromium',mode:base,total:res.ok.length+res.broken.length+res.fallback.length,loaded:res.ok.length,broken:res.broken,illustrative:res.fallback.length}));
 await b.close();srv.close()})();

// Download validated crests locally and register them in club-extra.js. Usage: node apply.cjs accepted.json
const fs=require('fs'),zlib=require('zlib'),path=require('path');const {UA,sleep}=require('./commons.cjs');
const root=path.join(__dirname,'..','..');const acc=JSON.parse(fs.readFileSync(process.argv[2]));
const slug=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const txt=fs.readFileSync(path.join(root,'club-extra.js'),'utf8');const m=txt.match(/atob\('([^']+)'/);
const extra=JSON.parse(zlib.gunzipSync(Buffer.from(m[1],'base64')).toString());
fs.mkdirSync(path.join(root,'crests'),{recursive:true});const credits={};const failed={};
const kind=b=>b.slice(0,8).equals(Buffer.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a]))?'png':(b[0]===0xff&&b[1]===0xd8)?'jpg':null;
(async()=>{for(const [club,a] of Object.entries(acc)){if(extra[club]?.logo&&!extra[club].logo.startsWith('crests/')&&process.env.KEEP!=='0'){continue}
 if(extra[club]?.logo?.startsWith('crests/')&&fs.existsSync(path.join(root,extra[club].logo)))continue;
 let buf=null;for(let t=0;t<5&&!buf;t++){try{const r=await fetch(a.thumb.replace('//thumb.wikimedia.org','//upload.wikimedia.org').replace(/\?.*$/,'').replace(/\/\d+px-/,'/120px-'),{headers:{'User-Agent':UA}});if(r.ok){buf=Buffer.from(await r.arrayBuffer())}else await sleep(3000*(t+1))}catch(e){await sleep(3000*(t+1))}}
  const k=buf&&kind(buf);if(!k||buf.length<300||buf.length>120000){failed[club]=buf?('arquivo inválido/tamanho '+buf.length):'download falhou';continue}
  const rel='crests/'+slug(club)+'.'+k;fs.writeFileSync(path.join(root,rel),buf);
  const lic=/cc0|cc-zero/i.test(a.license)?'CC0':'Public domain';
  extra[club]={...(extra[club]||{}),logo:rel,logoLicense:lic,logoSource:a.page,logoWikidata:a.id};
  credits[club]={file:rel,license:a.license,commons:a.page,wikidata:'https://www.wikidata.org/wiki/'+a.id,bytes:buf.length};await sleep(1500)}
 const blob=zlib.gzipSync(Buffer.from(JSON.stringify(extra)),{level:9}).toString('base64');
 fs.writeFileSync(path.join(root,'club-extra.js'),txt.replace(m[1],blob));
 const credFile=path.join(__dirname,'credits.json');const prev=fs.existsSync(credFile)?JSON.parse(fs.readFileSync(credFile)):{};
 fs.writeFileSync(credFile,JSON.stringify({...prev,...credits},null,1));
 console.log('added',Object.keys(credits).length,'failed',JSON.stringify(failed))})();

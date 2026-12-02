// Match TEX clubs to Wikidata dump; verify Commons license (PD/CC0 only); output matches.json
// Usage: node match.cjs groups.json wddir out.json
const fs=require('fs');const UA='TEX-Football-Life-crest-import/1.0 (open-source game data audit)';
process.env.NODE_USE_ENV_PROXY='1';
const norm=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\b(fc|cf|sc|ac|ec|afc|fk|sk|bk|if|cd|ca|cr|club|clube|esporte|futebol|de|do|da|football|futbol|association)\b/g,' ').replace(/\s+/g,' ').trim();
function split(name){let m=name.match(/^(.*?)\s*\(([A-Z]{3})\)$/);if(m)return{q:m[1],hint:m[2]};m=name.match(/^(.*?)-([A-Z]{2})$/);if(m)return{q:m[1],hint:m[2]};return{q:name,hint:''}}
const OK=/^(public domain|pd\b|cc0|pd-|cc-zero)/i;
(async()=>{const groups=JSON.parse(fs.readFileSync(process.argv[2]));const res={};const files=new Set();
 const idx={};for(const f of fs.readdirSync(process.argv[3])){const cc=f.slice(0,2);idx[cc]=JSON.parse(fs.readFileSync(process.argv[3]+'/'+f))}
 for(const [g,list] of Object.entries(groups)){const cc=g.slice(0,2);for(const club of list){if(res[club])continue;const {q,hint}=split(club);const key=norm(q);
  const hits=(idx[cc]||[]).filter(e=>e.names.some(n=>norm(n)===key));
  res[club]={group:g,query:q,hint,candidates:hits.map(h=>({id:h.id,logo:h.logo,names:h.names.slice(0,4)})),confidence:hits.length===1&&!hint?'high':hits.length===1?'medium':hits.length>1?'ambiguous':'none'};
  for(const h of hits)files.add(h.logo)}}
 // Commons license check in batches of 40
 const lic={};const arr=[...files];
 for(let i=0;i<arr.length;i+=40){const titles=arr.slice(i,i+40).map(f=>'File:'+f.replace(/_/g,' '));
  for(let t=0;t<5;t++){const r=await fetch('https://commons.wikimedia.org/w/api.php',{method:'POST',headers:{'User-Agent':UA,'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({action:'query',format:'json',prop:'imageinfo',iiprop:'extmetadata|url|mime|size',iiurlwidth:'128',titles:titles.join('|')})});
   const txt=await r.text();let j;try{j=JSON.parse(txt)}catch(e){await new Promise(r=>setTimeout(r,5000*(t+1)));continue}
   for(const p of Object.values(j.query?.pages||{})){const ii=p.imageinfo?.[0];if(!ii)continue;const m=ii.extmetadata||{};lic[p.title.replace(/^File:/,'').replace(/ /g,'_')]={license:m.LicenseShortName?.value||m.License?.value||'',mime:ii.mime,thumb:ii.thumburl,page:ii.descriptionurl,nonFree:(m.NonFree?.value||'')==='true'}}
   break}
  await new Promise(r=>setTimeout(r,1500));console.error(i,arr.length)}
 for(const [club,r] of Object.entries(res))for(const c of r.candidates){const L=lic[c.logo.replace(/ /g,'_')];c.commons=L||null;c.licenseOk=!!(L&&OK.test(L.license)&&!L.nonFree)}
 fs.writeFileSync(process.argv[4],JSON.stringify(res,null,1));
 const v=Object.values(res);console.log('clubs',v.length,'confidence',['high','medium','ambiguous','none'].map(k=>k+':'+v.filter(x=>x.confidence===k).length).join(' '),'licenseOk',v.filter(x=>x.candidates.some(c=>c.licenseOk)).length)})();

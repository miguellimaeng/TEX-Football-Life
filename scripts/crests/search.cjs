// Second pass: Wikidata entity search for clubs unmatched by the SPARQL dump (clubs typed as sports club etc.)
// Usage: node search.cjs matches.json out.json   (throttled ~1 req/s)
const fs=require('fs');const UA='TEX-Football-Life-crest-import/1.0 (open-source game data audit)';
const COUNTRY={BR:'Q155',AR:'Q414',PT:'Q45',EN:['Q145','Q21','Q25','Q22'],ES:'Q29',FR:'Q142',DE:'Q183',IT:'Q38',NL:'Q55',BE:'Q31',CH:'Q39',AT:'Q40',DK:'Q35',SE:'Q34',NO:'Q20',PL:'Q36',CZ:'Q213',GR:'Q41',TR:'Q43',HR:'Q224',US:'Q30',MX:'Q96',CL:'Q298',UY:'Q77',CO:'Q739',PE:'Q419',EC:'Q736',JP:'Q17',KR:'Q884',AU:'Q408',MA:'Q1028',ZA:'Q258',EG:'Q79'};
const CLUBTYPES=new Set(['Q476028','Q847017','Q13393265','Q15944511']);
const norm=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\b(fc|cf|sc|ac|ec|afc|fk|sk|bk|if|cd|ca|cr|club|clube|esporte|futebol|de|do|da|football|futbol|association)\b/g,' ').replace(/\s+/g,' ').trim();
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function api(p){for(let t=0;t<5;t++){try{const r=await fetch('https://www.wikidata.org/w/api.php?'+new URLSearchParams({format:'json',...p}),{headers:{'User-Agent':UA}});const x=await r.text();return JSON.parse(x)}catch(e){await sleep(4000*(t+1))}}return null}
(async()=>{const m=JSON.parse(fs.readFileSync(process.argv[2]));const out=fs.existsSync(process.argv[3])?JSON.parse(fs.readFileSync(process.argv[3])):{};let n=0;
 for(const [club,r] of Object.entries(m)){if(r.candidates.length||out[club])continue;const cc=r.group.slice(0,2),want=[].concat(COUNTRY[cc]);
  const found=[];for(const lang of cc==='BR'?['pt']:['en']){const s=await api({action:'wbsearchentities',search:r.query,language:lang,type:'item',limit:8});await sleep(900);const ids=(s?.search||[]).map(x=>x.id);if(!ids.length)continue;
   const e=await api({action:'wbgetentities',ids:ids.join('|'),props:'claims|labels|aliases',languages:'en|pt|es|de|fr|it'});await sleep(900);
   for(const [id,ent] of Object.entries(e?.entities||{})){const cl=ent.claims||{};const v=p=>(cl[p]||[]).map(x=>x.mainsnak?.datavalue?.value).filter(Boolean);
    if(!v('P31').some(x=>CLUBTYPES.has(x.id)))continue;if(![...v('P17'),...v('P495')].some(x=>want.includes(x.id)))continue;
    const names=[...Object.values(ent.labels||{}).map(l=>l.value),...Object.values(ent.aliases||{}).flat().map(a=>a.value)];
    if(!names.some(n=>norm(n)===norm(r.query)))continue;
    for(const lg of v('P154'))found.push({id,logo:lg,names:names.slice(0,4)})}}
  out[club]=found;if(++n%25===0){fs.writeFileSync(process.argv[3],JSON.stringify(out,null,1));console.error(n,club)}}
 fs.writeFileSync(process.argv[3],JSON.stringify(out,null,1));console.log('searched',n,'found',Object.values(out).filter(x=>x.length).length)})();

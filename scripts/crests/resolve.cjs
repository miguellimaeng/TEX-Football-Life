// Resolve club -> Wikidata entity -> logo file (P154) -> Commons license. Usage: node resolve.cjs groups.json out.json
const fs=require('fs');
const UA='TEX-Football-Life-crest-import/1.0 (open-source game data audit)';
const COUNTRY={BR:'Q155',AR:'Q414',PT:'Q45',EN:'Q145',ES:'Q29',FR:'Q142',DE:'Q183',IT:'Q38',NL:'Q55',BE:'Q31',CH:'Q39',AT:'Q40',DK:'Q35',SE:'Q34',NO:'Q20',PL:'Q36',CZ:'Q213',GR:'Q41',TR:'Q43',HR:'Q224',US:'Q30',MX:'Q96',CL:'Q298',UY:'Q77',CO:'Q739',PE:'Q419',EC:'Q736',JP:'Q17',KR:'Q884',AU:'Q408',MA:'Q1028',ZA:'Q258',EG:'Q79'};
// England clubs may carry UK/England/Wales/Scotland as country
const EXTRA_OK={EN:['Q145','Q21','Q25','Q22']};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function api(base,params,tries=4){const u=base+'?'+new URLSearchParams({format:'json',origin:'*',...params});for(let i=0;i<tries;i++){try{const r=await fetch(u,{headers:{'User-Agent':UA}});if(r.status===429||r.status>=500){await sleep(2000*(i+1));continue}return await r.json()}catch(e){await sleep(1500*(i+1))}}return null}
const WD='https://www.wikidata.org/w/api.php',CM='https://commons.wikimedia.org/w/api.php';
const norm=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\b(fc|cf|sc|ac|ec|esporte clube|futebol clube|clube|club|de|do|da|football|futbol)\b/g,' ').replace(/\s+/g,' ').trim();
function splitName(name){let m=name.match(/^(.*?)\s*\(([A-Z]{3})\)$/);if(m)return{q:m[1],hint:m[2]};m=name.match(/^(.*?)-([A-Z]{2})$/);if(m)return{q:m[1],hint:m[2]};return{q:name,hint:''}}
async function main(){
  const groups=JSON.parse(fs.readFileSync(process.argv[2]));
  const extra=JSON.parse(fs.readFileSync(process.argv[4]||'/dev/null','utf8')||'{}');
  const out=fs.existsSync(process.argv[3])?JSON.parse(fs.readFileSync(process.argv[3])):{};
  const clubs=[];for(const [g,list] of Object.entries(groups))for(const c of list)clubs.push({club:c,group:g,cc:g.slice(0,2)});
  const seen=new Set();let n=0;
  for(const {club,group,cc} of clubs){if(seen.has(club))continue;seen.add(club);if(out[club]&&out[club].done)continue;
    const {q,hint}=splitName(club);const want=[COUNTRY[cc],...(EXTRA_OK[cc]||[])];
    let cands=[];
    for(const lang of cc==='BR'?['pt','en']:['en','pt']){const r=await api(WD,{action:'wbsearchentities',search:q,language:lang,uselang:lang,type:'item',limit:12});for(const s of r?.search||[])if(!cands.find(x=>x.id===s.id))cands.push({id:s.id,label:s.label,desc:s.description||''});await sleep(150)}
    const ids=cands.map(c=>c.id).slice(0,25);let ents={};
    if(ids.length){const r=await api(WD,{action:'wbgetentities',ids:ids.join('|'),props:'claims|labels|aliases|descriptions',languages:'en|pt|es|de|fr|it'});ents=r?.entities||{}}
    const scored=[];
    for(const c of cands){const e=ents[c.id];if(!e||!e.claims)continue;const cl=e.claims;const vals=p=>(cl[p]||[]).map(x=>x.mainsnak?.datavalue?.value).filter(Boolean);
      const inst=vals('P31').map(v=>v.id);const isClub=inst.some(i=>['Q476028','Q847017','Q13393265'].includes(i));
      if(!isClub)continue;
      const ctry=[...vals('P17'),...vals('P495')].map(v=>v.id);const countryOk=ctry.some(i=>want.includes(i));
      const logo=vals('P154')[0]||null;
      const names=[...Object.values(e.labels||{}).map(l=>l.value),...Object.values(e.aliases||{}).flat().map(a=>a.value)].map(norm);
      const exact=names.includes(norm(q));
      let score=(countryOk?4:0)+(exact?4:0)+(logo?1:0);
      if(hint&&c.desc.toLowerCase().includes(hint.toLowerCase()))score+=1;
      scored.push({id:c.id,label:c.label,desc:c.desc,countryOk,exact,logo,score});}
    scored.sort((a,b)=>b.score-a.score);
    out[club]={group,cc,query:q,hint,top:scored.slice(0,3),done:true};
    if(++n%20===0){fs.writeFileSync(process.argv[3],JSON.stringify(out,null,1));console.error(n,club)}
  }
  fs.writeFileSync(process.argv[3],JSON.stringify(out,null,1));
}
main();

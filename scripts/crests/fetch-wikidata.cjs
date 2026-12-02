// Per-country SPARQL dump of association-football clubs that have a logo (P154) in Wikidata (CC0).
// Usage: node fetch-wikidata.cjs outdir
const fs=require('fs');const UA='TEX-Football-Life-crest-import/1.0 (open-source game data audit)';
const COUNTRY={BR:'Q155',AR:'Q414',PT:'Q45',EN:'Q145 wd:Q21 wd:Q25 wd:Q22',ES:'Q29',FR:'Q142',DE:'Q183',IT:'Q38',NL:'Q55',BE:'Q31',CH:'Q39',AT:'Q40',DK:'Q35',SE:'Q34',NO:'Q20',PL:'Q36',CZ:'Q213',GR:'Q41',TR:'Q43',HR:'Q224',US:'Q30',MX:'Q96',CL:'Q298',UY:'Q77',CO:'Q739',PE:'Q419',EC:'Q736',JP:'Q17',KR:'Q884',AU:'Q408',MA:'Q1028',ZA:'Q258',EG:'Q79'};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{fs.mkdirSync(process.argv[2],{recursive:true});
for(const [cc,q] of Object.entries(COUNTRY)){const f=process.argv[2]+'/'+cc+'.json';if(fs.existsSync(f))continue;
 const vals=q.split(' wd:').map((x,i)=>i?x:x.replace(/^/,'')).map(x=>'wd:'+x.replace(/^wd:/,'')).join(' ');
 const query=`SELECT ?c ?logo (GROUP_CONCAT(DISTINCT ?n;separator="|") AS ?names) WHERE { VALUES ?k { wd:${q.replace(/ wd:/g,' wd:')} } ?c wdt:P31 wd:Q476028; wdt:P17 ?k; wdt:P154 ?logo. { ?c rdfs:label ?n } UNION { ?c skos:altLabel ?n } UNION { ?c wdt:P1813 ?n } UNION { ?c wdt:P1448 ?n } FILTER(!BOUND(?n)||true) } GROUP BY ?c ?logo`;
 for(let i=0;i<5;i++){const r=await fetch('https://query.wikidata.org/sparql?format=json&query='+encodeURIComponent(query),{headers:{'User-Agent':UA,Accept:'application/sparql-results+json'}});const t=await r.text();if(r.ok){const j=JSON.parse(t);fs.writeFileSync(f,JSON.stringify(j.results.bindings.map(b=>({id:b.c.value.split('/').pop(),logo:decodeURIComponent(b.logo.value.split('/Special:FilePath/').pop()),names:[...new Set(b.names.value.split('|'))]}))));console.log(cc,j.results.bindings.length);break}console.error(cc,r.status,t.slice(0,100));await sleep(8000*(i+1))}
 await sleep(3000)}})();

// Merge matches + search results, verify Commons license, apply conservative rules and manual overrides.
// Usage: node curate.cjs matches.json search.json overrides.json out-dir
const fs=require('fs');const {lookup,OK}=require('./commons.cjs');
const BAD=/(wordmark|text ?logo|textlogo|former|\bold\b|antigo|antiguo|hist[oó]ric|flag|bandera|primeiro|second crest|\b(?:18|19)\d\d\b|\b20(?:0\d|1[0-4])\b)/i;
(async()=>{const m=JSON.parse(fs.readFileSync(process.argv[2])),s=JSON.parse(fs.readFileSync(process.argv[3])),ov=JSON.parse(fs.readFileSync(process.argv[4]));
 const files=new Set();const cand={};
 for(const [club,r] of Object.entries(m)){cand[club]=r.candidates.map(c=>({id:c.id,logo:c.logo,via:'sparql'}));for(const f of s[club]||[])cand[club].push({id:f.id,logo:f.logo,via:'search'})}
 for(const c of Object.values(cand))for(const x of c)files.add(x.logo);for(const o of Object.values(ov))if(o&&o.logo)files.add(o.logo);
 const lic=await lookup([...files]);
 const accepted={},review={},rejected={};
 for(const [club,r] of Object.entries(m)){const key=n=>n.replace(/ /g,'_');
  if(Object.prototype.hasOwnProperty.call(ov,club)){const o=ov[club];if(o===null){rejected[club]={reason:'rejeitado manualmente'};continue}
   const L=lic[key(o.logo)];if(L&&OK.test(L.license)&&!L.nonFree)accepted[club]={id:o.id,logo:key(o.logo),...L,confidence:'manual',note:o.note||''};else review[club]={reason:'override sem licença PD/CC0 verificável',o};continue}
  const cs=cand[club].filter(x=>{const L=lic[key(x.logo)];return L&&OK.test(L.license)&&!L.nonFree});
  const ids=[...new Set(cs.map(x=>x.id))];
  if(!cs.length){rejected[club]={reason:cand[club].length?'entidade Wikidata encontrada, mas logo sem licença PD/CC0 verificável':'sem entidade correspondente no Wikidata'};continue}
  if(r.hint){review[club]={reason:'nome com sufixo de desambiguação ('+r.hint+')',cs};continue}
  if(ids.length>1){review[club]={reason:'várias entidades homônimas',cs};continue}
  const good=cs.filter(x=>!BAD.test(x.logo));const uniq=[...new Set(good.map(x=>key(x.logo)))];
  if(uniq.length!==1){review[club]={reason:uniq.length?'várias versões de logo':'apenas versões históricas/wordmark',cs};continue}
  accepted[club]={id:ids[0],logo:uniq[0],...lic[uniq[0]],confidence:'high'}}
 fs.mkdirSync(process.argv[5],{recursive:true});
 for(const [n,o] of [['accepted',accepted],['review',review],['rejected',rejected]])fs.writeFileSync(process.argv[5]+'/'+n+'.json',JSON.stringify(o,null,1));
 console.log('accepted',Object.keys(accepted).length,'review',Object.keys(review).length,'rejected',Object.keys(rejected).length)})();

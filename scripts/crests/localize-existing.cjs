// Re-verify license of the pre-existing hotlinked crests on Commons and prepare them for local download via apply.cjs.
const fs=require('fs'),zlib=require('zlib'),path=require('path');const {lookup,OK}=require('./commons.cjs');
const root=path.join(__dirname,'..','..');const txt=fs.readFileSync(path.join(root,'club-extra.js'),'utf8');
const extra=JSON.parse(zlib.gunzipSync(Buffer.from(txt.match(/atob\('([^']+)'/)[1],'base64')).toString());
(async()=>{const items=Object.entries(extra).filter(([c,v])=>v.logo&&/^https:/.test(v.logo));
 const fileOf=v=>decodeURIComponent((v.logoSource||'').split('/wiki/File:')[1]||'').replace(/ /g,'_');
 const lic=await lookup(items.map(([c,v])=>fileOf(v)).filter(Boolean));const acc={},bad={};
 for(const [c,v] of items){const L=lic[fileOf(v)];if(L&&OK.test(L.license)&&!L.nonFree)acc[c]={id:v.logoWikidata||'',...L,page:v.logoSource,license:L.license};else bad[c]=L?('licença agora: '+L.license):'arquivo não encontrado no Commons'}
 fs.writeFileSync(process.argv[2],JSON.stringify(acc,null,1));console.log('hotlinks',items.length,'ok',Object.keys(acc).length,'bad',JSON.stringify(bad))})();

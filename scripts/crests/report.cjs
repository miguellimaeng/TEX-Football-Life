// Generate per-club crest audit. Usage: node report.cjs groups.json cur-dir out.md
const fs=require('fs'),zlib=require('zlib'),path=require('path');
const root=path.join(__dirname,'..','..');const ex=JSON.parse(zlib.gunzipSync(Buffer.from(fs.readFileSync(path.join(root,'club-extra.js'),'utf8').match(/atob\('([^']+)'/)[1],'base64')));
const g=JSON.parse(fs.readFileSync(process.argv[2]));const rev=JSON.parse(fs.readFileSync(process.argv[3]+'/review.json')),rej=JSON.parse(fs.readFileSync(process.argv[3]+'/rejected.json'));
const clubs=[...new Set(Object.values(g).flat())].sort((a,b)=>a.localeCompare(b));const have=clubs.filter(c=>ex[c]?.logo),miss=clubs.filter(c=>!ex[c]?.logo);
let o=`# Auditoria de escudos — TEX Football Life\n\n- Clubes no universo: ${clubs.length}\n- Com escudo local verificado (Public domain/CC0 no Wikimedia Commons): ${have.length}\n- Com distintivo ilustrativo (sem fonte adequada): ${miss.length}\n\nOs escudos são arquivos locais em \`crests/\`; fonte, licença e Wikidata de cada um estão em \`scripts/crests/credits.json\` e no registro do clube. Licença do arquivo não elimina direitos de marca do clube.\n\n## Clubes sem escudo e motivo\n\n| Clube | Grupo | Motivo |\n|---|---|---|\n`;
const grp=c=>Object.keys(g).find(k=>g[k].includes(c));
for(const c of miss){const r=rev[c]?'revisão manual: '+rev[c].reason:rej[c]?.reason||'não avaliado';o+=`| ${c} | ${grp(c)} | ${r} |\n`}
o+=`\n## Clubes com escudo\n\n`+have.map(c=>`- ${c} — ${ex[c].logoLicense} — ${ex[c].logoSource}`).join('\n')+'\n';
fs.writeFileSync(process.argv[4],o);console.log(have.length,miss.length)

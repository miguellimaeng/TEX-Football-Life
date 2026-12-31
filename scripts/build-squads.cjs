// Gera club-squads.js a partir de data/elencos-2026.txt
const fs=require('node:fs');const POS={G:'GOL',D:'DEF',M:'MEI',A:'ATA'},clubs={};let c=null;
for(const line of fs.readFileSync('data/elencos-2026.txt','utf8').split('\n')){if(!line||line[0]==='#')continue;
 if(line[0]==='*'){const [n,a,st,cap]=line.slice(1).split('|');const src='https://en.wikipedia.org/wiki/'+encodeURI(a.replace(/ /g,'_'));c=clubs[n]={players:[],source:src,sources:[src],stadium:st};if(cap)c.capacity=Number(cap);continue}
 const m=/^([GDMA]): (.*)$/.exec(line);if(!m)throw new Error('linha: '+line);
 for(const item of m[2].split(', ')){const x=/^(?:(\d+) )?(.+?)(?: (\d\d))?$/.exec(item.trim()),y=x[3]?Number(x[3]):null;c.players.push([x[2],POS[m[1]],x[1]?Number(x[1]):null,y===null?null:2026-(y>40?1900+y:2000+y)])}}
// Mesmo atleta em dois clubes: fica no registro sem numero (contratacao mais recente); empate, no ultimo.
const seen={};for(const [n,v] of Object.entries(clubs))for(const p of v.players)(seen[p[0]]=seen[p[0]]||[]).push([n,p]);
for(const list of Object.values(seen)){if(list.length<2)continue;const same=list.filter(x=>x[1][1]===list[0][1][1]&&(!x[1][3]&&!list[0][1][3]||x[1][3]&&list[0][1][3]&&Math.abs(x[1][3]-list[0][1][3])<2));if(same.length<2||(!same[0][1][3]&&!same[0][1][0].includes(' ')))continue;const all=n=>clubs[n].players.every(p=>p[2]===null),keep=[...same].reverse().find(x=>x[1][2]===null&&!all(x[0]))||same[same.length-1];for(const x of same)if(x!==keep){console.log('  duplicado: '+x[1][0]+' sai de '+x[0]+', fica em '+keep[0]);clubs[x[0]].players=clubs[x[0]].players.filter(p=>p!==x[1])}}
for(const [n,v] of Object.entries(clubs))for(const p of Object.values(POS))if(!v.players.some(x=>x[1]===p))throw new Error(n+' sem '+p);
fs.writeFileSync('club-squads.js','/* Elencos de 46 clubes: colaboradores da Wikipedia em ingles (CC BY-SA 4.0), 30/12/2026. */\nwindow.TEX_SQUADS='+JSON.stringify(clubs)+';\n');
// Selecoes da Copa de 2026 (data/selecoes-2026.txt) vao no mesmo arquivo.
const nations={};let n=null;for(const line of fs.readFileSync('data/selecoes-2026.txt','utf8').split('\n')){if(!line||line[0]==='#')continue;if(line[0]==='*'){const [name,flag,group,elo]=line.slice(1).split('|');n=nations[name]={flag,group,elo:Number(elo),players:[]};continue}const m=/^([GDMA]): (.*)$/.exec(line);for(const item of m[2].split('; ')){const [name,born,caps,club]=item.split('/');n.players.push([name,POS[m[1]],2026-Number(born),Number(caps),club])}}
if(Object.keys(nations).length!==48||Object.values(nations).some(v=>v.players.length!==26||v.players.filter(p=>p[1]==='GOL').length<3))throw new Error('selecoes incompletas');
fs.appendFileSync('club-squads.js','/* Selecoes 2026: FIFA World Cup 2026 Dataset, CC0 1.0. */\nwindow.TEX_NATIONS='+JSON.stringify(nations)+';\n');
console.log(Object.keys(nations).length+' selecoes');
console.log(Object.keys(clubs).length+' clubes, '+Object.values(clubs).reduce((n,v)=>n+v.players.length,0)+' atletas');

const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),babel=require('@babel/core');
const dest='legacy';fs.mkdirSync(dest,{recursive:true});
const transform=code=>babel.transformSync(code,{sourceType:'script',presets:[[require('@babel/preset-env'),{targets:{ios:'9.3',ie:'11'},forceAllTransforms:true,exclude:['@babel/plugin-transform-block-scoped-functions'],modules:false,useBuiltIns:false}]],comments:false,compact:true}).code;
function decode(file){const text=fs.readFileSync(file,'utf8'),m=text.match(/atob\('([^']+)'\)/);if(!m)throw Error('Missing data '+file);return JSON.parse(zlib.gunzipSync(Buffer.from(m[1],'base64')).toString('utf8'))}
const data=decode('club-data.js'),extra=decode('club-extra.js');for(const name of Object.keys(extra))data.clubs[name]=Object.assign({},data.clubs[name]||{},extra[name]);
fs.writeFileSync(path.join(dest,'data.js'),'window.TEX_DATA='+JSON.stringify(data)+';window.TEX_DATA_READY=Promise.resolve(window.TEX_DATA);');
fs.copyFileSync('club-squads.js',path.join(dest,'club-squads.js'));
const poly=fs.readFileSync(require.resolve('core-js-bundle/minified.js'),'utf8');
fs.writeFileSync(path.join(dest,'polyfills.js'),poly+'\n'+fs.readFileSync(require.resolve('regenerator-runtime/runtime.js'),'utf8'));
let html=fs.readFileSync('index.html','utf8');html=html.replace(/<script src="club-data.js"><\/script>\s*<script src="club-extra.js"><\/script>\s*<script src="club-squads.js"><\/script>/,'<script src="polyfills.js"></script><script src="dom-compat.js"></script><script src="data.js"></script><script src="club-squads.js"></script>');if(!html.includes('src="data.js"'))throw Error('Data loader replacement failed');
html=html.replace(/<script>([\s\S]*?)<\/script>/g,(_,code)=>'<script>'+transform(code+'\n;window.TEX_QA_DRAW=function(){return drawManage.apply(this,arguments)};window.TEX_QA_AGENCY=function(a){return drawAgency128(a)};window.TEX_QA_EVENT=function(){return drawEvent()};').replace(/<\/script/gi,'<\\/script')+'</script>');
html=html.replace('</style>','\n@supports not (display:grid){.grid,.dashboard-grid,.mode-picker,.home-saves132,.manager-layout,.retirement-paths{display:block!important}.grid>*,.dashboard-grid>*,.mode-picker>*,.home-saves132>*{margin-bottom:10px!important;width:100%!important}.home-hero132{display:block!important}.home-visual132{display:none!important}.manager-top{display:block!important}#managerNav{display:flex;overflow-x:auto;white-space:nowrap}}\n</style>');
fs.writeFileSync(path.join(dest,'index.html'),html);
if(fs.existsSync('crests'))fs.cpSync('crests',path.join(dest,'crests'),{recursive:true});
for(const file of ['tex-icon.svg','manifest.webmanifest'])fs.copyFileSync(file,path.join(dest,file));
fs.copyFileSync('scripts/legacy-dom.js',path.join(dest,'dom-compat.js'));
console.log('Legacy build created',Object.keys(data.clubs).length,'club records',fs.statSync(path.join(dest,'index.html')).size,'bytes');

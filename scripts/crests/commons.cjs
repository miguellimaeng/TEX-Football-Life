const UA='TEX-Football-Life-crest-import/1.0 (open-source game data audit)';
const OK=/^(public domain|pd\b|cc0|pd-|cc-zero)/i;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function lookup(files,width=128){const lic={};const arr=[...new Set(files)];
 for(let i=0;i<arr.length;i+=40){const titles=arr.slice(i,i+40).map(f=>'File:'+f.replace(/_/g,' '));
  for(let t=0;t<5;t++){let j;try{const r=await fetch('https://commons.wikimedia.org/w/api.php',{method:'POST',headers:{'User-Agent':UA,'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({action:'query',format:'json',prop:'imageinfo',iiprop:'extmetadata|url|mime|size|timestamp',iiurlwidth:String(width),titles:titles.join('|')})});j=JSON.parse(await r.text())}catch(e){await sleep(5000*(t+1));continue}
   for(const p of Object.values(j.query?.pages||{})){const ii=p.imageinfo?.[0];if(!ii)continue;const m=ii.extmetadata||{};lic[p.title.replace(/^File:/,'').replace(/ /g,'_')]={license:m.LicenseShortName?.value||'',mime:ii.mime,thumb:ii.thumburl,page:ii.descriptionurl,nonFree:(m.NonFree?.value||'')==='true',w:ii.width,h:ii.height,ts:ii.timestamp}}
   break}await sleep(1500)}
 return lic}
module.exports={lookup,OK,UA,sleep};

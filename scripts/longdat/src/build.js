const fs=require('fs');
global.fs=fs;
const code=['spec1.js','spec2.js','spec3.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n');
const F=async u=>{for(let i=0;i<5;i++){try{return await fetch(u)}catch(e){await new Promise(r=>setTimeout(r,900))}}throw new Error(u)};
const run=new Function(code+'\nreturn {sp,S};');
const {sp}=run();
(async()=>{
 const out=[];
 for(const s of sp){
  const m=await (await F('https://api.gbif.org/v1/species/match?name='+encodeURIComponent(s.sci))).json();
  if(!m.usageKey||m.matchType==='NONE'){console.error('KHÔNG KHỚP GBIF',s.sci);process.exit(1)}
  let ic='NE'; try{const j=await (await F('https://api.gbif.org/v1/species/'+m.usageKey+'/iucnRedListCategory')).json(); ic=j.code||'NE'}catch(e){}
  if(s.iucn==='GBIF') s.iucn=ic; 
  const gb={title:'GBIF Backbone + hạng IUCN: '+s.sci,url:'https://www.gbif.org/species/'+m.usageKey};
  const iu={title:'IUCN Red List (tìm theo tên khoa học): '+s.sci,url:'https://www.iucnredlist.org/search?query='+encodeURIComponent(s.sci)};
  const sources=[gb].concat(s.extra||[]); if(!s.extinct) sources.splice(1,0,iu);
  const o={id:s.id,name:s.name,sci:s.sci,group:s.group,zone:s.zone,depth:s.depth};
  if(s.era) o.era=s.era; if(s.extinct) o.extinct=true;
  o.region=s.region; o.park=s.park||null; o.active=s.active; o.size=s.size; o.diet=s.diet; o.habitat=s.habitat;
  o.adapt=s.adapt||null; o.relative=s.relative||null; if(s.nest) o.nest=s.nest;
  o.iucn=s.iucn; o.vnRedList=null; o.has3d=false; o.model=null; o.sound=null; o.facts=s.facts; o.sources=sources;
  if(s.kyLuc) o.kyLuc=s.kyLuc;
  out.push(o);
 }
 const doc={version:1,updated:'2026-12-24',note:'Hạng IUCN lấy từ GBIF (loài hoá thạch: NE, không áp dụng). depth.est:true là ước tính; chỉ est:false và kyLuc là số có nguồn.',note2:'Sách Đỏ Việt Nam chưa xác minh nên null. Hoá thạch: mốc niên đại theo nguồn ghi ở từng loài, đơn vị triệu năm.',species:out};
 fs.mkdirSync('/Users/lap60775/a4b/game/landing/long-dat/data',{recursive:true});
 fs.writeFileSync('/Users/lap60775/a4b/game/landing/long-dat/data/species.json',JSON.stringify(doc,null,1)+'\n');
 const c={};out.forEach(s=>c[s.zone]=(c[s.zone]||0)+1);
 console.log(out.length,JSON.stringify(c),'VN',out.filter(s=>s.region==='vn').length, out.map(s=>s.id+':'+s.iucn).join(' '));
})();

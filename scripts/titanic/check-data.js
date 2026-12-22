// Kiểm dữ liệu landing/titanic/data. Chạy: node scripts/titanic/check-data.js
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'../../landing/titanic');
const rd=f=>JSON.parse(fs.readFileSync(path.join(root,f),'utf8'));
const err=[];const bad=m=>err.push(m);
const CERT=['certain','estimate','disputed'];
const DECKS=['A','B','C','D','E','F','G','Boat','Orlop','Tank Top',null];
const GROUPS=['ngoai-that','dieu-khien','hang-nhat','hang-nhi','hang-ba','ha-tang','hai-trinh','xac-tau'];
const bi=(o,w)=>{if(!o||!o.vi||!o.en||!String(o.vi).trim()||!String(o.en).trim())bad(w+': thiếu vi/en')};
const srcs=new Set(rd('data/sources.json').sources.map(s=>s.code));
const nguon=fs.readFileSync(path.join(root,'img/NGUON.md'),'utf8');
srcs.forEach(c=>{if(!nguon.includes('| '+c+' |'))bad('NGUON.md thiếu mã '+c)});
const chkSrc=(a,w)=>{if(!Array.isArray(a)||!a.length)bad(w+': thiếu sources');else a.forEach(c=>{if(!srcs.has(c))bad(w+': mã nguồn lạ '+c)})};
const ids=new Set();
const pl=rd('data/places.json').places;
pl.forEach(p=>{const w='place '+p.id;
 if(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.id))bad(w+': id không kebab-case');
 if(ids.has(p.id))bad(w+': trùng id');ids.add(p.id);
 if(!GROUPS.includes(p.group))bad(w+': nhóm lạ '+p.group);
 bi(p.name,w+' name');bi(p.desc,w+' desc');
 if(!DECKS.includes(p.deck))bad(w+': boong lạ '+p.deck);
 if(p.map){if(!(p.map.x>=0&&p.map.x<=1000&&p.map.y>=0&&p.map.y<=200))bad(w+': map ngoài biên')}
 else if(p.deck!==null)bad(w+': map null nhưng có boong');
 if(!Array.isArray(p.era)||!p.era.length||p.era.some(e=>!['1912','2026'].includes(e)))bad(w+': era sai');
 if(!CERT.includes(p.certainty))bad(w+': certainty sai');
 chkSrc(p.sources,w);});
let last=-1;const tid=new Set();
const tl=rd('data/timeline.json').events;
tl.forEach(e=>{const w='timeline '+e.id;
 if(tid.has(e.id))bad(w+': trùng id');tid.add(e.id);
 bi(e.title,w+' title');bi(e.desc,w+' desc');
 const m=/^(\d\d):(\d\d)$/.exec(e.time);
 if(!m)bad(w+': giờ sai');else{const t=(e.day===15?1440:0)+(+m[1])*60+(+m[2]);
  if(t!==e.t)bad(w+': t không khớp giờ');}
 if(e.t<last)bad(w+': giờ không tăng dần');last=e.t;
 if(!CERT.includes(e.certainty))bad(w+': certainty sai');
 if(!e.scene||!e.view)bad(w+': thiếu scene/view');
 chkSrc(e.sources,w);});
const fid=new Set();
rd('data/facts.json').facts.forEach(f=>{const w='fact '+f.id;
 if(fid.has(f.id))bad(w+': trùng id');fid.add(f.id);
 bi(f.label,w+' label');bi(f.note,w+' note');
 if(f.value===undefined||f.value==='')bad(w+': thiếu value');
 if(!CERT.includes(f.certainty))bad(w+': certainty sai');
 chkSrc(f.sources,w);});
// dòng JSON ≤ 200 ký tự
['places','timeline','facts','sources'].forEach(n=>{
 fs.readFileSync(path.join(root,'data/'+n+'.json'),'utf8').split('\n').forEach((l,i)=>{
  if(l.length>200)bad(n+'.json dòng '+(i+1)+' dài '+l.length)})});
if(err.length){console.log(err.join('\n'));process.exit(1)}
console.log('✓ dữ liệu đạt ('+pl.length+' địa điểm, '+tl.length+' mốc)');

// Chụp từng cú máy phim loài: node scripts/daiduong/check-cine-shots.js <thư-mục-ra> <mobile|land|desk> "0:0,0:0.25,0:0.5,0:0.75"|all id…
// Cần server: cd landing && python3 -m http.server 8123 ; NODE_PATH=<thư mục có puppeteer-core>
const P=require('puppeteer-core'),fs=require('fs');
const [,,out,mode,spec,...ids]=process.argv;const m=mode==='mobile',land=mode==='land';fs.mkdirSync(out,{recursive:true});
(async()=>{const b=await P.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:'new',args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--mute-audio']});
const p=await b.newPage();
await p.setViewport(m?{width:375,height:553,deviceScaleFactor:1,isMobile:true,hasTouch:true}:land?{width:844,height:390,isMobile:true,hasTouch:true}:{width:1280,height:720});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('response',r=>r.status()>=400&&console.log('HTTP',r.status(),r.url()));p.on('console',c=>(c.type()==='error'||(c.type()==='warn'&&/phim|glb|env|thợ|THREE/.test(c.text())))&&console.log('CON',c.text().slice(0,200)));
await p.goto('http://localhost:8123/dai-duong/?debug=1&q='+(m?'med':'high'),{waitUntil:'load'});await p.waitForFunction(()=>window.__cine,{timeout:30000});
await p.addStyleTag({content:'.dd-debug{display:none}'});
const sleep=t=>new Promise(r=>setTimeout(r,t));
for(const id of ids){
  await p.evaluate(i=>window.__cine.open(i),id);
  try{await p.waitForFunction(i=>window.__cine.state.id===i&&window.__cine.state.ready,{timeout:20000},id)}catch(e){console.log('NOTREADY',id);continue}
  await sleep(700);
  const st=await p.evaluate(()=>window.__cine.state);
  const list=st.mode!=='3d'?['photo']:spec==='all'?st.seq.map((_,i)=>i+':0.5'):spec.split(',');
  for(const s of list){ if(s!=='photo'){const [i,u]=s.split(':'); await p.evaluate((i,u)=>window.__cine.shot(i,u),+i,+u); await sleep(450);} else await sleep(1200);
    await p.screenshot({path:`${out}/${mode}-${id}-${s.replace(':','-')}.jpg`,type:'jpeg',quality:80});}
  console.log(id,st.mode,st.seq.join(','), JSON.stringify(await p.evaluate(()=>[window.__ddStats.tris,window.__ddStats.calls])));
}
await b.close()})();

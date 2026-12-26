// Kiểm cảnh sinh vật: node shot-life.js <thư mục ra> <desk|mobile> <độ sâu hoặc độsâu@idCảnh...> (server http://localhost:8123 = landing/; PUPPETEER=<đường dẫn puppeteer-core>)
const P=require(process.env.PUPPETEER||'puppeteer-core');
const fs=require('fs');
const [,,out,mode,...ds]=process.argv;(async()=>{fs.mkdirSync(out,{recursive:true});
const b=await P.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:'new',args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--mute-audio']});
const p=await b.newPage();const m=mode==='mobile';
await p.setViewport(m?{width:375,height:553,deviceScaleFactor:2,isMobile:true,hasTouch:true}:{width:1440,height:810});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('response',r=>r.status()>=400&&console.log('HTTP',r.status(),r.url()));p.on('console',c=>(c.type()==='error'||/glb|env|warn/i.test(c.type()))&&console.log('CON',c.text().slice(0,300)));
await p.goto('http://localhost:8123/dai-duong/?debug=1&q='+(m?'med':'high'),{waitUntil:'load'});await p.waitForFunction(()=>window.__kp&&window.__ddStats,{timeout:30000});await new Promise(r=>setTimeout(r,1000));
const sleep=(t)=>new Promise(r=>setTimeout(r,t));
for(const d of ds){const [dm,id]=d.split('@');await p.evaluate(d=>window.__kp.bar.set(+d),dm);await sleep(3000);
 if(id&&!await p.evaluate(id=>window.__kp.scene.crowd.show(id),id)){console.log('KHONG-CO-CANH',d);continue}await sleep(3000);
 for(let k=0;k<3;k++){await p.screenshot({path:`${out}/${mode}-${d}-${k}.png`});
  const r=await p.evaluate(async(d)=>{const sc=window.__kp.scene,sp=window.__kp.species,c=sc.crowd;const bx=c.boxes();
   if(sc.whale.visible){const w=sc.whale.root.position;bx.push({id:sc.whale.species.id,c:[w.x,w.y,w.z],half:[15,3.5,5],len:30});}
   const bad=[];for(const o of bx){const s=sp.find(x=>x.id===o.id);if(s&&!o.decor&&(+d<s.depth.min-1||+d>s.depth.max+1))bad.push('SAI-DO-SAU '+o.id);}
   for(let i=0;i<bx.length;i++)for(let j=i+1;j<bx.length;j++){const A=bx[i],B=bx[j];if(A.swarm||B.swarm||A.len<0.2&&B.len<0.2)continue;
     if([0,1,2].every(a=>Math.abs(A.c[a]-B.c[a])<(A.half[a]+B.half[a])*0.9))bad.push('GIAO '+A.id+':'+A.i+' x '+B.id+':'+B.i);}
   if(sc.env)for(const o of bx){if(o.swarm||o.mode==='still'||o.mode==='crawl')continue;const f=sc.env.heightAt(o.c[0],o.c[2]);if(f!=null&&o.c[1]-o.half[1]<f-0.05)bad.push('CHAM-DAY '+o.id);}
   return {...c.stats(),ids:[...new Set(bx.map(o=>o.id))],bad:[...new Set(bad)]}},dm);
  const st=await p.evaluate(()=>window.__ddStats);
  console.log(mode,d,k,r.scene,'life',r.tris,r.calls,'page',st.tris,st.calls,r.ids.join(','),r.bad.join(';'));await sleep(3500);}
}
await Promise.race([b.close(),sleep(5000)]);b.process()?.kill("SIGKILL");process.exit(0)})();

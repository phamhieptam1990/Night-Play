// Chụp /dai-duong/ ở nhiều độ sâu: NODE_PATH=<thư mục node_modules có puppeteer-core> node scripts/daiduong/shot.js <thư mục ra> <desk|mobile> <độ sâu...>
// Cần server: (cd landing && python3 -m http.server 8123)
const P=require('puppeteer-core');
const [,,out,mode,...ds]=process.argv;(async()=>{
const b=await P.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:'new',args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--mute-audio']});
const p=await b.newPage();const m=mode==='mobile';
await p.setViewport(m?{width:375,height:553,deviceScaleFactor:2,isMobile:true,hasTouch:true}:{width:1440,height:810});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',c=>c.type()==='error'&&console.log('CON',c.text().slice(0,200)));
await p.goto('http://localhost:8123/dai-duong/?debug=1&q='+(m?'med':'high'),{waitUntil:'load'});await p.waitForFunction(()=>window.__kp&&window.__ddStats,{timeout:30000});await new Promise(r=>setTimeout(r,1500));

for(const d of ds){await p.evaluate(d=>window.__kp.bar.set(+d),d);await new Promise(r=>setTimeout(r,3500));await p.screenshot({path:`${out}/${mode}-${d}.png`});console.log(mode,d,JSON.stringify(await p.evaluate(()=>window.__ddStats)))}
await b.close()})();

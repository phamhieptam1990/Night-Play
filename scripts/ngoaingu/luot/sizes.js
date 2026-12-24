// node sizes.js <bài> <cảnh...>  (cảnh = số, hoặc s<trang sổ>): chụp mọi cỡ lớn
const p=require("puppeteer-core"),fs=require("fs");
const SIZES=[["ip768",768,1024,1],["ip1024",1024,768,1],["ip820",820,1180,1],["ip1366",1366,1024,1],["pc1280",1280,720,0],["pc1920",1920,1080,0]];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const [bai,...views]=process.argv.slice(2),out=process.env.OUT+"/sz/";fs.mkdirSync(out,{recursive:true});
const b=await p.launch({executablePath:"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",headless:"new",args:["--use-angle=metal","--enable-gpu","--ignore-gpu-blocklist"]});
const errs=[];
try{for(const [tag,w,h,t] of SIZES){const pg=await b.newPage();await pg.setViewport({width:w,height:h,deviceScaleFactor:1,hasTouch:!!t,isMobile:!!t});
pg.on("pageerror",e=>errs.push(tag+" "+e.message));pg.on("console",m=>m.type()==="error"&&errs.push(tag+" "+m.text()));
for(const v of views){const sh=v[0]==="s";const n=+v.replace("s","");
await pg.goto("http://127.0.0.1:8124/tinhoc/luot/"+bai+"/",{waitUntil:"networkidle0"});
await pg.evaluate((bai,i)=>localStorage.setItem("th-luot-"+bai,JSON.stringify({i,p:{},seen:{},done:{}})),bai,sh?0:n);
await pg.reload({waitUntil:"networkidle0"});await sleep(1300);
if(sh){await pg.evaluate(n=>window.__luot.book.open(n),n);await sleep(1200);}
await pg.screenshot({path:`${out}${bai}-${tag}-${v}.png`});}
await pg.close();}}finally{await b.close();}
console.log(JSON.stringify(errs.slice(0,6)));})();

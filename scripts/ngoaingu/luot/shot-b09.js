// NODE_PATH=... OUT=<thư mục> node shot-b09.js w h tag view... : view = cảnh[:lựa chọn...] hoặc sN (trang sổ)
const p=require("puppeteer-core");
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const [w,h,tag,fs,...views]=process.argv.slice(2),out=process.env.OUT+"/s9/";require("fs").mkdirSync(out,{recursive:true});
const b=await p.launch({executablePath:"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",headless:"new"});const errs=[];
try{const pg=await b.newPage();await pg.setViewport({width:+w,height:+h,deviceScaleFactor:+w<700?2:1,hasTouch:true,isMobile:+w<1280});
pg.on("pageerror",e=>errs.push(e.message));pg.on("console",m=>m.type()==="error"&&errs.push(m.text()));
pg.on("response",r=>r.status()>=400&&errs.push(r.status()+" "+r.url()));
await pg.goto("http://127.0.0.1:8124/tinhoc/luot/b09/",{waitUntil:"networkidle0"});
for(const v of views){const [s,...c]=v.split(":");const book=s[0]==="s";
await pg.evaluate((i,fs)=>{localStorage.setItem("ng-rp-fs",fs);localStorage.setItem("th-luot-b09",JSON.stringify({i,done:{},rules:[]}))},book?0:+s,fs);
await pg.reload({waitUntil:"networkidle0"});await sleep(700);
if(book){await pg.evaluate(n=>window.__luot.book.open(n),+s.slice(1));await sleep(2600);}
for(const k of c){await pg.evaluate(k=>[...document.querySelectorAll(`[data-k="${k}"]`)][0].click(),k);await sleep(3400);}
await pg.screenshot({path:`${out}${tag}-${v.replace(/:/g,"_")}.png`});}
}finally{await b.close();}console.log(tag,JSON.stringify(errs.slice(0,6)));})();

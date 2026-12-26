// Nút ≥44px, tràn/cắt chữ, fs1+fs4, sáng/tối, vi/en: node scripts/daiduong/check-cine-ui.js  (ảnh ra ./shots/ui)
// Cần server: cd landing && python3 -m http.server 8123 ; NODE_PATH=<thư mục có puppeteer-core>
const P=require('puppeteer-core');require('fs').mkdirSync('shots/ui',{recursive:true});
const sleep=t=>new Promise(r=>setTimeout(r,t));
(async()=>{const b=await P.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:'new',args:['--use-angle=metal','--mute-audio']});
const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
const V=[['m375',375,553,true]];
for(const [n,w,h,m] of V){for(const [fs,theme,lang] of [[1,'dark','vi'],[4,'light','vi'],[4,'dark','en']]){
 await p.setViewport({width:w,height:h,isMobile:m,hasTouch:m});await p.goto('about:blank');await p.goto('http://localhost:8123/dai-duong/',{waitUntil:'load'});
 await p.evaluate((fs,theme,lang)=>localStorage.setItem('kp-dai-duong',JSON.stringify({fs,theme,lang})),fs,theme,lang);
 await p.goto('about:blank');await p.goto('http://localhost:8123/dai-duong/?debug=1#ca-voi-xanh',{waitUntil:'load'});await p.addStyleTag({content:'.dd-debug{display:none}'});
 await p.waitForFunction(()=>window.__cine?.state.ready,{timeout:30000});await sleep(2000);
 const intro=await p.evaluate(()=>[!document.querySelector('.dd-cine .dd-title').hidden,document.querySelector('.dd-cine-pill').hidden]);
 if(!intro[0]||!intro[1])console.log('FAIL giới thiệu: tiêu đề',intro[0],'phụ đề ẩn',intro[1]);
 await p.screenshot({path:`shots/ui/${n}-${fs}-${theme}-${lang}-title.jpg`,type:'jpeg',quality:80});
 await p.waitForFunction(()=>!document.querySelector('.dd-cine-pill').hidden,{timeout:15000});await sleep(400);
 const info=await p.evaluate(()=>{const bad=[],r=e=>e.getBoundingClientRect();
  for(const e of document.querySelectorAll('.dd-cine button')){if(e.hidden)continue;const b=r(e);if(b.width<44||b.height<44)bad.push(['nhỏ',e.className,b.width|0,b.height|0]);if(b.right>innerWidth+1||b.left<-1||b.bottom>innerHeight+1)bad.push(['tràn',e.className]);if(e.scrollWidth>e.clientWidth+1)bad.push(['cắt chữ',e.className])}
  if(!document.querySelector('.dd-cine .dd-title').hidden)bad.push(['tiêu đề còn khi có phụ đề']);
  const lines=[...document.querySelectorAll('.dd-cine-pill>*')].map(e=>Math.round(r(e).height/parseFloat(getComputedStyle(e).lineHeight)));if(lines.some(x=>x>2))bad.push(['phụ đề quá 2 dòng',lines]);
  const t=r(document.querySelector('.dd-cine-bottom')),top=r(document.querySelector('.dd-cine-top'));return{fs:document.documentElement.dataset.kpFs,font:getComputedStyle(document.querySelector('.dd-cine-pill b')).fontSize,lines,room:(t.top-top.bottom)/innerHeight,bad}});
 console.log(n,fs,theme,lang,JSON.stringify(info));await p.screenshot({path:`shots/ui/${n}-${fs}-${theme}-${lang}.jpg`,type:'jpeg',quality:80});
 if(fs===4){await p.click('.dd-cine-info').catch(e=>console.log(e.message));await sleep(900);await p.screenshot({path:`shots/ui/${n}-${fs}-${theme}-${lang}-card.jpg`,type:'jpeg',quality:80});}
}}
await p.evaluate(()=>localStorage.clear());await b.close()})();

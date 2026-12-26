// Ghép ảnh: node mont-life.js <thư mục> <desk|mobile> <ra.png> <độ sâu...>
const P=require(process.env.PUPPETEER||'puppeteer-core'),fs=require('fs'),path=require('path');
const [,,dir,mode,out,...ds]=process.argv;(async()=>{const w=mode==='desk'?480:250,h=mode==='desk'?270:369;
let html='<body style="margin:0;background:#f0f;display:flex;flex-wrap:wrap;width:'+w*3+'px;font:14px sans-serif">';
for(const d of ds)for(let k=0;k<3;k++){const f=path.resolve(dir,`${mode}-${d}-${k}.png`);const src=fs.existsSync(f)?'data:image/png;base64,'+fs.readFileSync(f).toString('base64'):'';
html+=`<div style="position:relative;width:${w}px;height:${h}px"><img src="${src}" style="width:100%;height:100%"><b style="position:absolute;left:4px;bottom:2px;color:#ff0">${d} m</b></div>`}
const b=await P.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:'new'});const p=await b.newPage();await p.setViewport({width:w*3,height:h*ds.length});
await p.setContent(html);await p.screenshot({path:out});await b.close()})();

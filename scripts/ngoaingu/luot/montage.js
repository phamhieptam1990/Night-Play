// node montage.js out.jpg cols thumbW file...
const p=require("/Users/lap60775/a4b/luu-phien-24-12/cong-cu/node_modules/puppeteer-core"),fs=require("fs"),path=require("path");
(async()=>{const [out,cols,tw,...files]=process.argv.slice(2);
const b=await p.launch({executablePath:"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",headless:"new"});
try{const pg=await b.newPage();await pg.setViewport({width:+cols*(+tw+10)+10,height:100});
const html=`<body style="margin:0;background:#888;font:12px sans-serif;display:flex;flex-wrap:wrap;gap:10px;padding:10px;align-items:flex-start">`+files.map(f=>`<figure style="margin:0;width:${tw}px">${path.basename(f)}<br><img style="width:100%" src="data:image/jpeg;base64,${fs.readFileSync(f).toString("base64")}"></figure>`).join("");
await pg.setContent(html,{waitUntil:"load"});await pg.screenshot({path:out,fullPage:true,type:"jpeg",quality:82});}finally{await b.close();}})();

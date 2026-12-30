// Lớp chữ kiểu tiêu đề phim: dòng nhãn thưa chữ + đường kẻ mảnh + tiêu đề đậm hiện từng từ + số đếm lên. Dựng bằng Chrome, chụp từng khung PNG alpha (overlay.js) để ghép; cũng dùng cho thẻ kết và ảnh tĩnh.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..', '..', '..');
const ACC = { c: '#ffb27a', shade: 0 };   // shade>0: nền tối dần từ giữa khung xuống đáy cho chữ trắng đọc rõ   // màu nhấn đường kẻ (mặc định cam); configure({accent}) đổi cho từng trang
const configure = (o) => Object.assign(ACC, o.accent ? { c: o.accent } : {}, o.shade != null ? { shade: o.shade } : {}, { none: !!o.noShade });   // noShade: không phủ bóng tối (chữ nằm trên dải riêng)
const FONT = '-apple-system,"SF Pro Display","Helvetica Neue",Arial,sans-serif';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const uri = (f, mime) => `data:${mime};base64,` + fs.readFileSync(f).toString('base64');
// CSS chữ: kích thước theo bề rộng w; khối chữ neo trái, đáy ở bottom (0..1 của h)
const css = (w, h) => `*{margin:0;box-sizing:border-box}html,body{width:${w}px;height:${h}px;background:transparent;font-family:${FONT};color:#fff;overflow:hidden}
.blk{position:absolute;left:${w * 0.075}px;right:${w * 0.075}px;text-shadow:0 2px 22px rgba(0,0,0,.55)}
.k{font-weight:600;font-size:${w * 0.026}px;letter-spacing:.34em;text-transform:uppercase;color:#cfe0ff;white-space:nowrap}
.r{height:${Math.max(2, w * 0.0025)}px;background:linear-gradient(90deg,${ACC.c},transparent);margin:${w * 0.022}px 0 ${w * 0.03}px;width:0}
.m{font-weight:800;font-size:${w * 0.083}px;line-height:1.04;letter-spacing:-.015em}.m span{display:inline-block;opacity:0;margin-right:.26em}
.s{font-weight:300;font-size:${w * 0.036}px;letter-spacing:.04em;margin-top:${w * 0.026}px;color:rgba(255,255,255,.88);text-wrap:balance}   /* balance: dòng phụ không rớt 1 từ mồ côi */
.n{font-weight:200;font-size:${w * 0.27}px;line-height:.9;letter-spacing:-.04em;font-variant-numeric:tabular-nums}.nl{font-weight:600;font-size:${w * 0.04}px;letter-spacing:.06em;margin-top:${w * 0.016}px}`;
const doc = (w, h, body, extra = '') => `<!doctype html><meta charset=utf-8><style>${css(w, h)}${extra}</style>${body}`;
// items: [{t0,t1,kicker,lines:[..],sub,stat:{n,label},bottom}]; vẽ theo thời gian t trong trang bằng window.draw(t)
const timelineHtml = (w, h, items) => doc(w, h, `<div id=sh style="${ACC.none ? 'display:none!important;' : ''}position:absolute;left:0;right:0;${ACC.shade ? `top:${h * 0.4}px;bottom:0;background:linear-gradient(180deg,rgba(2,4,14,0),rgba(2,4,14,${ACC.shade * 0.8}) 45%,rgba(2,4,14,${ACC.shade}))` : `top:${h * 0.5}px;height:${h * 0.38}px;background:linear-gradient(180deg,rgba(2,4,14,0),rgba(2,4,14,.5) 55%,rgba(2,4,14,0))`};opacity:0"></div><div id=root></div>
<script>const W=${w},H=${h},items=${JSON.stringify(items)},cl=x=>Math.max(0,Math.min(1,x)),ez=x=>1-Math.pow(1-cl(x),3);
const root=document.getElementById('root'),sh=document.getElementById('sh');
items.forEach((it,i)=>{if(it.panel){const p=document.createElement('div');p.id='p'+i;p.style.cssText='position:absolute;left:0;right:0;bottom:0;height:'+(H*it.panel)+'px;background:linear-gradient(180deg,rgba(3,6,18,0),rgba(3,6,18,.94) 22%,rgba(3,6,18,.97))';root.appendChild(p)}const d=document.createElement('div');d.className='blk';if(it.top){d.style.top=(H*it.bottom*0.5)+'px';d.style.bottom='auto'}else{d.style.bottom=(H*(1-(it.bottom||0.775)))+'px';d.style.top='auto'}d.id='i'+i;
 d.innerHTML=(it.kicker?'<div class=k>'+it.kicker+'</div><div class=r></div>':'')+(it.stat?'<div class=n></div><div class=nl>'+it.stat.label+'</div>':'')+(it.lines?'<div class=m>'+it.lines.join('<br>').split(/(<br>)/).map(p=>p==='<br>'?p:p.split(' ').map(x=>'<span>'+x+'</span>').join('')).join('')+'</div>':'')+(it.sub?'<div class=s>'+it.sub+'</div>':'');root.appendChild(d)});
window.draw=(t)=>{let any=0;items.forEach((it,i)=>{const d=document.getElementById('i'+i),a=t-it.t0,out=cl((it.t1-t)/0.3),pn=document.getElementById('p'+i);if(pn){pn.style.display=(a<0||t>it.t1)?'none':'block';pn.style.opacity=Math.min(out,cl(a/0.25))}if(a<0||t>it.t1){d.style.display='none';return}if(!it.panel)any=1;d.style.display='block';d.style.opacity=out;
 const k=d.querySelector('.k'),r=d.querySelector('.r'),n=d.querySelector('.n'),s=d.querySelector('.s');
 if(k){k.style.opacity=ez(a/0.4);k.style.letterSpacing=(0.5-0.16*ez(a/0.9))+'em'}if(r)r.style.width=(W*0.34*ez((a-0.1)/0.7))+'px';
 if(n)n.textContent=Math.round(it.stat.n*ez((a-0.05)/0.9));
 d.querySelectorAll('.m span').forEach((sp,j)=>{const q=ez((a-0.18-j*0.09)/0.45);sp.style.opacity=q;sp.style.transform='translateY('+(26*(1-q))+'px)'});
 if(s){s.style.opacity=ez((a-0.5)/0.5)}});sh.style.opacity=any?1:0};</script>`);
async function renderTimeline(br, w, h, items, total, dir, fps = 30) {
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const pg = await br.newPage(); await pg.setViewport({ width: w, height: h, deviceScaleFactor: 1 }); await pg.setContent(timelineHtml(w, h, items), { waitUntil: 'load' });
  const n = Math.ceil(total * fps); let blank = null;
  for (let i = 0; i < n; i++) {
    const t = i / fps, act = items.some((it) => t >= it.t0 && t <= it.t1), f = path.join(dir, String(i).padStart(4, '0') + '.png');
    if (!act && blank) { fs.copyFileSync(blank, f); continue; }
    await pg.evaluate((t) => window.draw(t), t); await pg.screenshot({ path: f, type: 'png', omitBackground: true }); if (!act) blank = f;
  }
  await pg.close(); return n;
}
async function png(br, html, w, h, out, opaque) {
  const pg = await br.newPage(); await pg.setViewport({ width: w, height: h, deviceScaleFactor: 1 }); await pg.setContent(html, { waitUntil: 'load' }); await pg.screenshot({ path: out, type: opaque ? 'jpeg' : 'png', ...(opaque ? { quality: 95 } : { omitBackground: true }) }); await pg.close();
}
// Thẻ kết: nền khung quay + mờ, linh vật/biểu tượng, logo, URL, cam kết. cfg = {mascot (đường dẫn svg/png), glow:'r,g,b', brand, title:[dòng], url, tag:[dòng], dim}
async function renderEnd(br, w, h, bgPath, out, cfg) {
  const bg = uri(bgPath, 'image/jpeg'), logo = uri(path.join(ROOT, 'landing', 'lp', 'img', 'logo.svg'), 'image/svg+xml'), mf = cfg.mascot, mas = uri(mf, /\.svg$/.test(mf) ? 'image/svg+xml' : 'image/png');
  const html = doc(w, h, `<div style="position:absolute;inset:0;background:url(${bg}) center/cover;filter:brightness(${cfg.dim || 0.42}) blur(3px) saturate(1.1)"></div>
  <div style="position:absolute;inset:0;background:radial-gradient(70% 50% at 50% 40%,rgba(8,10,40,0),rgba(2,3,14,.8))"></div>
  <div style="position:absolute;left:0;right:0;top:${h * (cfg.top == null ? (h < w * 1.5 ? 0.1 : 0.2) : cfg.top)}px;text-align:center;text-shadow:0 3px 26px rgba(0,0,0,.7)">
   <img src="${mas}" style="width:${w * 0.34}px;filter:drop-shadow(0 0 ${w * 0.05}px rgba(${cfg.glow || '255,170,110'},.35))">
   <div class=k style="margin-top:${w * 0.05}px;letter-spacing:.5em;font-size:${w * 0.03}px;display:flex;justify-content:center;align-items:center;gap:${w * 0.02}px"><img src="${logo}" style="width:${w * 0.07}px;border-radius:${w * 0.016}px">${cfg.brand || 'Night Play'}</div>
   <div style="font-weight:800;font-size:${w * 0.092}px;margin-top:${w * 0.05}px;line-height:1.02;letter-spacing:-.015em">${cfg.title.join('<br>')}</div>
   <div style="display:inline-block;margin-top:${w * 0.06}px;padding:${w * 0.024}px ${w * 0.06}px;border-radius:99px;background:rgba(255,255,255,.13);border:2px solid rgba(255,255,255,.4);font-weight:700;font-size:${w * 0.054}px">${cfg.url}</div>
   <div class=s style="margin-top:${w * 0.06}px;font-size:${w * 0.036}px;font-weight:400;letter-spacing:.06em">${cfg.tag.join('<br>')}</div></div>`);
  await png(br, html, w, h, out, true);
}
module.exports = { renderTimeline, renderEnd, png, doc, css, FONT, uri, esc, ROOT, configure };

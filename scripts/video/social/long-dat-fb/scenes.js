// Các cảnh quay của video Lòng Đất (landing/long-dat). fn chạy TRONG trang mỗi khung (u 0..1). Điều khiển qua window.__ld (setRegion, goTo, bar, card, scene, species).
const E = 'const E=(a,b,k)=>a+(b-a)*k,S3=k=>k*k*(3-2*k),e=S3(u);';
const BARCSS = '.kp-back,.kp-dock,.kp-mascot,.kp-toast,.kp-load,.ld-region,.kp-sheet{visibility:hidden!important}';
const sc = (id, dur, init, fn, extra = {}) => ({ id, q: '', dur, boot: 9000, init, fn, keepUi: true, css: BARCSS, ...extra });
const REG = (id, ms = 6000) => `const X=window.__ld;await X.setRegion("${id}");await new Promise(r=>setTimeout(r,${ms}));`;
// đèn pin quét vòng tròn (pointermove kiểu chuột) trên canvas
const TORCH = 'const cv=document.getElementById("kp-canvas"),a=u*6.28,x=w*(.5+.28*Math.cos(a)),y=h*(.5+.16*Math.sin(a*1.3));cv.dispatchEvent(new PointerEvent("pointermove",{pointerType:"mouse",clientX:x,clientY:y,bubbles:true}));';
const GOSP = (id, ms = 6000) => `const X=window.__ld;await X.goTo(X.species.find(s=>s.id==="${id}"));await new Promise(r=>setTimeout(r,${ms}));X.card.close();await new Promise(r=>setTimeout(r,800));`;
module.exports = [
  sc('nest', 4.8, REG('to-kien'), E + 'const X=window.__ld;X.bar.set(X.bar.pos+(i<2?0:0.4));'),
  sc('cave', 5.2, REG('hang-doi-hoang-hon'), E + TORCH),
  sc('doong', 4.8, REG('son-doong'), E + TORCH),
  sc('fossil', 5.8, GOSP('khung-long-bao-chua'), E + 'const X=window.__ld;if(i%6===0)X.bar.set(X.bar.pos+(u<.5?4:-3));'),
];
const click = (pg, sel, txt) => pg.evaluate((s, t) => { const el = [...document.querySelectorAll(s)].find((x) => !t || x.textContent.includes(t)); if (el) el.click(); }, sel, txt);
// Cảnh điện thoại: giao diện app thật 390x844; mở bộ chọn khu -> Tất cả -> thẻ khủng long bạo chúa có lời kể -> Sổ tay
module.exports.phone = { id: 'phone', q: '', dur: 4.8, mobile: true, keepUi: true, boot: 9000, fn: '',
  init: 'await window.__ld.setRegion("all");await new Promise(r=>setTimeout(r,4000));',
  pre: async (pg, i, n) => {
    if (i === Math.round(n * 0.1)) await click(pg, '.ld-region');
    if (i === Math.round(n * 0.3)) await click(pg, '.kp-cell,.kp-sheet button', 'Tất cả');
    if (i === Math.round(n * 0.45)) await pg.evaluate(() => { const x = window.__ld; x.goTo(x.species.find((s) => s.id === 'khung-long-bao-chua')); });
    if (i === Math.round(n * 0.75)) await pg.evaluate(() => { window.__ld.card.close(); });
    if (i === Math.round(n * 0.78)) await click(pg, '.kp-dk[data-k="journal"]'); } };

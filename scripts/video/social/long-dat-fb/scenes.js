// Các cảnh quay của video Lòng Đất (landing/long-dat). fn chạy TRONG trang mỗi khung (u 0..1). Điều khiển qua window.__ld (setRegion, goTo, bar, card, scene, species).
const E = 'const E=(a,b,k)=>a+(b-a)*k,S3=k=>k*k*(3-2*k),e=S3(u);';
const BARCSS = '.kp-back,.kp-dock,.kp-mascot,.kp-toast,.kp-load,.ld-region,.kp-sheet,.ld-top,.ld-depth,.ld-hud,.ld-room,.ld-cine>:not(.ld-cine-view):not(.ld-cine-veil){visibility:hidden!important}';
// bản app mới hiện dần theo thời gian ảo: bước sẵn vài giây để không quay lúc còn tối
const WARM = (n) => `for(let k=0;k<${n};k++){__vm.step(33.333);if(k%6===0)await new Promise(r=>setTimeout(r,40));}`;
// hang tối: nâng sáng khung 3D khi quay (vẫn giữ quầng đèn pin)
const BRIGHT = '#kp-canvas{filter:brightness(2.1) contrast(1.04) saturate(1.05)}';
const sc = (id, dur, init, fn, extra = {}) => ({ id, q: '', dur, boot: 9000, init, fn, keepUi: true, css: BARCSS, ...extra });
const REG = (id, ms = 6000) => `const X=window.__ld;await X.setRegion("${id}");await new Promise(r=>setTimeout(r,${ms}));` + WARM(75);
// đèn pin quét vòng tròn (pointermove kiểu chuột) trên canvas
const TORCH = 'const cv=document.getElementById("kp-canvas"),a=u*6.28,x=w*(.5+.28*Math.cos(a)),y=h*(.5+.16*Math.sin(a*1.3));cv.dispatchEvent(new PointerEvent("pointermove",{pointerType:"mouse",clientX:x,clientY:y,bubbles:true}));';
const GOSP = (id, ms = 6000) => `const X=window.__ld;await X.goTo(X.species.find(s=>s.id==="${id}"));await new Promise(r=>setTimeout(r,${ms}));X.card.close();await new Promise(r=>setTimeout(r,800));` + WARM(170);
const click = (pg, sel, txt) => pg.evaluate((s, t) => { const el = [...document.querySelectorAll(s)].find((x) => !t || x.textContent.includes(t)); if (el) el.click(); }, sel, txt);
module.exports = [
  sc('nest', 4.8, REG('to-kien'), E + 'const X=window.__ld;X.bar.set(X.bar.pos+(i<2?0:0.4));'),
  sc('cave', 5.2, REG('hang-doi-hoang-hon'), E + TORCH, { css: BARCSS + BRIGHT }),
  sc('doong', 4.8, REG('son-doong'), E + TORCH, { css: BARCSS + BRIGHT }),
  // phim khủng long bạo chúa: xương trong đá, giữa cảnh chuyển sang "Dựng lại"
  sc('fossil', 5.8, GOSP('khung-long-bao-chua'), '', { pre: async (pg, i, n) => { if (i === Math.round(n * 0.46)) await click(pg, '.ld-cine button', 'Dựng lại'); } }),
];
// Cảnh điện thoại: giao diện app thật 390x844; mở bộ chọn khu -> Tất cả -> phim khủng long bạo chúa có lời kể -> Sổ tay
const step = (pg, n) => pg.evaluate(async (k) => { for (let j = 0; j < k; j++) { window.__vm.step(33.333); if (j % 6 === 0) await new Promise((r) => setTimeout(r, 40)); } }, n);
module.exports.phone = { id: 'phone', q: '', dur: 4.8, mobile: true, keepUi: true, boot: 9000, fn: '',
  init: 'await window.__ld.setRegion("all");await new Promise(r=>setTimeout(r,4000));' + WARM(75),
  pre: async (pg, i, n) => {
    if (i === Math.round(n * 0.1)) await click(pg, '.ld-region');
    if (i === Math.round(n * 0.3)) await click(pg, '.kp-cell,.kp-sheet button', 'Tất cả');
    if (i === Math.round(n * 0.42)) { await pg.evaluate(() => { const x = window.__ld; x.goTo(x.species.find((s) => s.id === 'khung-long-bao-chua')); }); await new Promise((r) => setTimeout(r, 5000));
      await pg.evaluate(() => window.__ld.card.close()); await step(pg, 180); }
    if (i === Math.round(n * 0.76)) { await pg.evaluate(() => { window.__ld.film.close(); }); await new Promise((r) => setTimeout(r, 800)); await step(pg, 30); }
    if (i === Math.round(n * 0.8)) await click(pg, '.kp-dk[data-k="journal"]'); } };

// Các cảnh quay của video Rừng Xanh (landing/rung-xanh). fn chạy TRONG trang mỗi khung (u 0..1). Điều khiển qua window.__rx (scene, bar, card, setRegion).
const E = 'const E=(a,b,k)=>a+(b-a)*k,S3=k=>k*k*(3-2*k),e=S3(u);';
// vào độ cao h (m) không chuyển mượt, chờ mô hình .glb nạp rồi dựng lại đám động vật
const GO = (h, ms = 6000) => `const X=window.__rx,K=X.scene;K.setHeight(${h},false);K.snap();await new Promise(r=>setTimeout(r,${ms}));K.setHeight(${h},false);await new Promise(r=>setTimeout(r,1500));K.setHeight(${h},false);K.snap();` + WARM(75);
// UI mỏng: chỉ giữ thanh độ cao + nhãn tầng
const BARCSS = '.kp-back,.kp-dock,.kp-mascot,.kp-toast,.kp-load,.rx-tod,.rx-region,.rx-debug,.kp-sheet,.rx-top,.rx-empty,.rx-depth,.kp-title,.kp-cine-top,.kp-cine-bottom{visibility:hidden!important}';
// bản app mới hiện dần theo thời gian ảo: bước sẵn vài giây trước khi quay
const WARM = (n) => `for(let k=0;k<${n};k++){__vm.step(33.333);if(k%6===0)await new Promise(r=>setTimeout(r,40));}`;
const sc = (id, dur, init, fn, extra = {}) => ({ id, q: '?night=0', dur, boot: 9000, init, fn, ...extra });
// dựng lại đám thú mỗi 8 khung khi máy quay đang leo
const LIVE = 'if(i%8===0)window.__rx.scene.setHeight(H,false);';
module.exports = [
  // khu Việt Nam ở thảm lá (mô hình okapi đang hiện thiếu chân trong app nên không quay)
  sc('floor', 3.9, 'await window.__rx.setRegion("vn");' + GO(1.6), E + 'const H=E(1.6,3.4,e);window.__rx.scene.setHeight(H,false);', {}),
  sc('climb', 5.2, GO(2.5), E + 'const H=E(2.5,32,e);window.__rx.bar.set(H);' + LIVE, { keepUi: true, css: BARCSS }),
  sc('canopy', 5.2, GO(21), E + 'const H=E(20,27,e);window.__rx.bar.set(H);'+LIVE+'', { keepUi: true, css: BARCSS }),
  sc('emerge', 3.6, GO(42), E + 'const H=E(42,55,e);window.__rx.bar.set(H);' + LIVE, { keepUi: true, css: BARCSS }),
  sc('night', 4.7, GO(3), E + 'const H=E(2,9,e);window.__rx.bar.set(H);'+LIVE+'', { q: '?night=1', keepUi: true, css: BARCSS }),
];
const click = (pg, sel, txt) => pg.evaluate((s, t) => { const el = [...document.querySelectorAll(s)].find((x) => !t || x.textContent.includes(t)); if (el) el.click(); }, sel, txt);
// Cảnh điện thoại: giao diện app thật 390x844 (đêm); mở bộ chọn khu -> Cát Tiên -> thẻ hồng hoàng -> Sổ tay
module.exports.phone = { id: 'phone', q: '?night=1', dur: 4.8, mobile: true, keepUi: true, boot: 9000, fn: '',
  init: 'window.__rx.bar.set(18);window.__rx.scene.setHeight(18,false);window.__rx.scene.snap();await new Promise(r=>setTimeout(r,5000));',
  pre: async (pg, i, n) => { const u = i / (n - 1);
    if (i === Math.round(n * 0.1)) await click(pg, '.rx-region');
    if (i === Math.round(n * 0.3)) await click(pg, '.kp-cell,.kp-sheet button', 'Cát Tiên');
    if (i === Math.round(n * 0.5)) await pg.evaluate(() => { const x = window.__rx; x.bar.set(25); x.card.open(x.species.find((s) => s.id === 'hong-hoang')); });
    if (i === Math.round(n * 0.75)) await pg.evaluate(() => { window.__rx.card.close(); });
    if (i === Math.round(n * 0.78)) await click(pg, '.kp-dk[data-k="journal"]'); } };

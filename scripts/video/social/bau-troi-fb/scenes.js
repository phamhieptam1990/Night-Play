// Các cảnh quay của video Bầu Trời (landing/bau-troi). fn chạy TRONG trang mỗi khung (u 0..1). Điều khiển qua window.__bt (scene, bar, card, goTo, startFly, flight).
const E = 'const E=(a,b,k)=>a+(b-a)*k,S3=k=>k*k*(3-2*k),e=S3(u);';
// vào độ cao h (m) không chuyển mượt, chờ mô hình .glb nạp rồi dựng lại đám chim
const GO = (h, ms = 6000) => `const X=window.__bt,K=X.scene;K.setHeight(${h},false);K.snap();await new Promise(r=>setTimeout(r,${ms}));K.setHeight(${h},false);await new Promise(r=>setTimeout(r,1500));K.setHeight(${h},false);K.snap();`;
const BARCSS = '.kp-back,.kp-dock,.kp-mascot,.kp-toast,.kp-load,.bt-tod,.bt-region,.bt-flybtn,.bt-debug,.kp-sheet{visibility:hidden!important}';
const sc = (id, dur, init, fn, extra = {}) => ({ id, q: '?night=0', dur, boot: 9000, init, fn, ...extra });
const LIVE = 'if(i%8===0)window.__bt.scene.setHeight(H,false);';
// bay: vào chế độ Bay bằng cắt lớn, giữa cảnh nhấn "tăng tốc" (phím cách) để bổ nhào, rồi nhả
const FLY = 'const X=window.__bt;await X.startFly(X.species.find(s=>s.id==="cat-lon"));await new Promise(r=>setTimeout(r,4000));';
const KEY = (t, k) => `window.dispatchEvent(new KeyboardEvent("${t}",{key:"${k}"}));`;
module.exports = [
  sc('cloud', 4.8, GO(480), E + 'const H=E(470,560,e);window.__bt.bar.set(H);' + LIVE, { keepUi: true, css: BARCSS }),
  sc('space', 5.2, GO(7600), E + 'const H=E(7600,9800,e);window.__bt.bar.set(H);' + LIVE, { keepUi: true, css: BARCSS }),
  sc('fly', 5.8, FLY, 'if(i===0)window.__st=0;if(u>0.42&&window.__st===0){window.__st=1;' + KEY('keydown', ' ') + '}if(u>0.8&&window.__st===1){window.__st=2;' + KEY('keyup', ' ') + '}',
    { keepUi: false }),
];
const click = (pg, sel, txt) => pg.evaluate((s, t) => { const el = [...document.querySelectorAll(s)].find((x) => !t || x.textContent.includes(t)); if (el) el.click(); }, sel, txt);
// Cảnh điện thoại: giao diện app thật 390x844 (ngày); mở bộ chọn khu -> Tràm Chim -> thẻ cắt lớn có lời kể -> Sổ tay
module.exports.phone = { id: 'phone', q: '?night=0', dur: 4.8, mobile: true, keepUi: true, boot: 9000, fn: '',
  init: 'window.__bt.bar.set(500);window.__bt.scene.setHeight(500,false);window.__bt.scene.snap();await new Promise(r=>setTimeout(r,5000));',
  pre: async (pg, i, n) => {
    if (i === Math.round(n * 0.1)) await click(pg, '.bt-region');
    if (i === Math.round(n * 0.3)) await click(pg, '.kp-cell,.kp-sheet button', 'Tất cả');
    if (i === Math.round(n * 0.45)) await pg.evaluate(() => { const x = window.__bt; x.goTo(x.species.find((s) => s.id === 'cat-lon')); });
    if (i === Math.round(n * 0.75)) await pg.evaluate(() => { window.__bt.card.close(); });
    if (i === Math.round(n * 0.78)) await click(pg, '.kp-dk[data-k="journal"]'); } };

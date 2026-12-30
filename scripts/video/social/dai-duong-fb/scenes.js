// Các cảnh quay của video Đại Dương (landing/dai-duong). fn chạy TRONG trang mỗi khung (u 0..1). Điều khiển bằng window.__kp.scene (độ sâu, cá voi, ánh sáng).
const E = 'const E=(a,b,k)=>a+(b-a)*k,S3=k=>k*k*(3-2*k),e=S3(u);';
// vào độ sâu d (m), chờ mô hình .glb nạp xong rồi dựng lại đám sinh vật
const DIVE = (d, ms = 6000) => `const K=window.__kp.scene;K.setDepth(${d},false);await new Promise(r=>setTimeout(r,${ms}));K.crowd.rebuild(${d});await new Promise(r=>setTimeout(r,1500));K.crowd.rebuild(${d});`;
// camera trôi nhẹ quanh chỗ cũ (đi máy)
const NOWHALE = 'window.__kp.scene.whale.update=()=>{};window.__kp.scene.whale.root.visible=false;';   // cá voi chỉ xuất hiện ở cảnh riêng
const DRIFT = 'const c=window.__kp.scene.R.camera;if(!window.C0)window.C0=c.position.clone();';
// bản app mới: phim từng loài (cine) — mở phim rồi bước sẵn thời gian ảo qua đoạn mở đầu
const WARM = (n) => `for(let k=0;k<${n};k++){__vm.step(33.333);if(k%6===0)await new Promise(r=>setTimeout(r,40));}`;
const FILM = (id, n = 150) => `const X=window.__kp;X.cine.open(X.species.find(s=>s.id==="${id}"));await new Promise(r=>setTimeout(r,8000));` + WARM(n);
const sc = (id, dur, init, fn, extra = {}) => ({ id, q: '', dur, boot: 9000, init, fn, ...extra });
module.exports = [
  sc('surface', 4.0, NOWHALE + DIVE(4) + DRIFT, E + 'window.__kp.scene.setDepth(E(2,40,e),false);' + 'const c=window.__kp.scene.R.camera;c.position.set(C0.x,C0.y+E(0.2,-0.4,e),C0.z-E(0,2,e));'),
  sc('reef', 4.0, NOWHALE + DIVE(12) + DRIFT, E + 'const c=window.__kp.scene.R.camera;c.position.set(C0.x+E(-1.2,1.2,e),C0.y,C0.z-E(0,1.5,e));'),
  sc('whale', 5.0, FILM('ca-voi-xanh'), '', { dpr: 2 }),
  // cá quỷ đen ở vùng nửa đêm: đốm sáng mồi câu trên đầu
  sc('glow', 4.8, FILM('ca-quy-den'), ''),
  sc('deep', 4.0, DIVE(3200, 7000) + DRIFT, E + 'const c=window.__kp.scene.R.camera;c.position.set(C0.x+E(-0.8,0.8,e),C0.y,C0.z-E(0,1.2,e));'),
  sc('mariana', 4.8, DIVE(8200, 7000) + DRIFT, E + 'const K=window.__kp.scene,d=E(9800,10994,e),c=K.R.camera;K.light.look(d);K.crowd.setGlow(d);c.fov=E(48,38,e);c.updateProjectionMatrix();c.position.set(C0.x,C0.y-E(0.8,3.4,e),C0.z);'),
];
// Cảnh điện thoại: giao diện app thật 390x844; mở phim cá voi xanh (có phụ đề lời kể) rồi Sổ tay
const step = (pg, n) => pg.evaluate(async (k) => { for (let j = 0; j < k; j++) { window.__vm.step(33.333); if (j % 6 === 0) await new Promise((r) => setTimeout(r, 40)); } }, n);
module.exports.phone = { id: 'phone', q: '', dur: 4.2, mobile: true, keepUi: true, boot: 9000, fn: '', css: '.kp-toast{visibility:hidden!important}',
  init: 'window.__kp.bar.set(60);await new Promise(r=>setTimeout(r,5000));' + WARM(60),
  pre: async (pg, i, n) => {
    if (i === Math.round(n * 0.14)) { await pg.evaluate(() => { const k = window.__kp; k.cine.open(k.species.find((s) => s.id === 'ca-voi-xanh')); }); await new Promise((r) => setTimeout(r, 6000)); await step(pg, 170); }
    if (i === Math.round(n * 0.68)) { await pg.evaluate(() => window.__kp.cine.close()); await new Promise((r) => setTimeout(r, 800)); await step(pg, 30); }
    if (i === Math.round(n * 0.72)) await pg.evaluate(() => document.querySelector('.kp-dk[data-k="journal"]')?.click()); } };

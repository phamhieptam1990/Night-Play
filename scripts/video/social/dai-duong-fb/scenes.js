// Các cảnh quay của video Đại Dương (landing/dai-duong). fn chạy TRONG trang mỗi khung (u 0..1). Điều khiển bằng window.__kp.scene (độ sâu, cá voi, ánh sáng).
const E = 'const E=(a,b,k)=>a+(b-a)*k,S3=k=>k*k*(3-2*k),e=S3(u);';
// vào độ sâu d (m), chờ mô hình .glb nạp xong rồi dựng lại đám sinh vật
const DIVE = (d, ms = 6000) => `const K=window.__kp.scene;K.setDepth(${d},false);await new Promise(r=>setTimeout(r,${ms}));K.crowd.rebuild(${d});await new Promise(r=>setTimeout(r,1500));K.crowd.rebuild(${d});`;
// camera trôi nhẹ quanh chỗ cũ (đi máy)
const NOWHALE = 'window.__kp.scene.whale.update=()=>{};window.__kp.scene.whale.root.visible=false;';   // cá voi chỉ xuất hiện ở cảnh riêng
const DRIFT = 'const c=window.__kp.scene.R.camera;if(!window.C0)window.C0=c.position.clone();';
const sc = (id, dur, init, fn, extra = {}) => ({ id, q: '', dur, boot: 9000, init, fn, ...extra });
module.exports = [
  sc('surface', 4.0, NOWHALE + DIVE(4) + DRIFT, E + 'window.__kp.scene.setDepth(E(2,40,e),false);' + 'const c=window.__kp.scene.R.camera;c.position.set(C0.x,C0.y+E(0.2,-0.4,e),C0.z-E(0,2,e));'),
  sc('reef', 4.0, NOWHALE + DIVE(12) + DRIFT, E + 'const c=window.__kp.scene.R.camera;c.position.set(C0.x+E(-1.2,1.2,e),C0.y,C0.z-E(0,1.5,e));'),
  sc('whale', 5.0, DIVE(30) + 'window.__kp.scene.whale.debugAt(0);', 'const W=window.__kp.scene.whale;W.debugAt(0.12+0.76*u);', { dpr: 2 }),
  // 1.000 m: nắng tắt, sinh vật phát quang bừng lên (đám sinh vật dựng ở 1.100 m, ánh sáng đi từ 520 m xuống 1.100 m)
  sc('glow', 4.8, DIVE(1100, 7000), E + 'const K=window.__kp.scene,d=E(520,1180,e);K.light.look(d);K.crowd.setGlow(d);'),
  sc('deep', 4.0, DIVE(3200, 7000) + DRIFT, E + 'const c=window.__kp.scene.R.camera;c.position.set(C0.x+E(-0.8,0.8,e),C0.y,C0.z-E(0,1.2,e));'),
  sc('mariana', 4.8, DIVE(8200, 7000) + DRIFT, E + 'const K=window.__kp.scene,d=E(9800,10994,e),c=K.R.camera;K.light.look(d);K.crowd.setGlow(d);const sm=K.light.snow.material;sm.opacity=1;sm.size=0.35;sm.fog=false;sm.color.set(0xbfe6ff);sm.needsUpdate=true;c.fov=E(48,38,e);c.updateProjectionMatrix();c.position.set(C0.x,C0.y-E(0.8,3.4,e),C0.z);'),
];
// Cảnh điện thoại: giao diện app thật 390x844; mở thẻ cá voi xanh rồi Sổ tay
module.exports.phone = { id: 'phone', q: '', dur: 4.2, mobile: true, keepUi: true, boot: 9000, fn: '',
  init: 'window.__kp.bar.set(60);await new Promise(r=>setTimeout(r,5000));',
  pre: async (pg, i, n) => { const u = i / (n - 1);
    if (i === Math.round(n * 0.12)) await pg.evaluate(() => { const k = window.__kp; k.card.open(k.species.find((s) => s.id === 'ca-voi-xanh')); });
    if (i === Math.round(n * 0.6)) await pg.evaluate(() => { const k = window.__kp; k.card.close(); }); } };

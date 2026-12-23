// Các cảnh quay của video Titanic (landing/titanic). fn chạy TRONG trang mỗi khung (u 0..1, t giây). Ngoại thất: đặt quỹ đạo __tt.st (cần ?dbg); nội thất: __ttRef.set("x,y,z,yaw,pitch,fov") (cần ?walkdbg, refshot=1).
const E = 'const E=(a,b,k)=>a+(b-a)*k,S3=k=>k*k*(3-2*k),e=S3(u);';
const IN = (z) => `?walkdbg=${z}&refshot=1&nointro&q=high&dbg`;
// đi máy trong khu: từ cam a tới cam b (mảng 6 số: x,y,z,yaw,pitch,fov)
const DIM = (k, c = 1, sat = 1) => `document.querySelector("#tt-canvas").style.filter="brightness(${k}) contrast(${c}) saturate(${sat})";`;
// ẩn đám đông nội thất (người bóng đen không mặt, cả bóng người tĩnh của khung nội thất màu 141824; cần &dbg trong IN): bật cờ tiết kiệm pin của app TRƯỚC khi khu mở (không sửa code app) rồi dọn người đã dựng
const NOCROWD = 'const SS=await import("/titanic/js/tt-state.js");SS.S.battery=true;window.TTCrowd&&TTCrowd.drop();__tt.scene.traverse(o=>{if(o.isInstancedMesh&&o.material.color&&o.material.color.getHexString()==="141824")o.visible=false;});';
const dolly = (a, b, k = 1, c = 1, sat = 1) => (k < 1 || c !== 1 ? DIM(k, c, sat) : '') + E + `const A=${JSON.stringify(a)},B=${JSON.stringify(b)};__ttRef.set(A.map((v,i)=>E(v,B[i],e)).join(","));`;
// đi máy tương đối quanh vị trí mặc định khi vào khu (đọc từ camera thật)
const around = (fwd, dyaw) => E + `if(!window.B0){const c=__ttRef.cam;window.B0=[c.position.x,c.position.y,c.position.z,-c.rotation.y*180/Math.PI-90,c.rotation.x*180/Math.PI];}const b=B0;const a=(b[3]+${dyaw}*e)*Math.PI/180;__ttRef.set([b[0]+Math.cos(a)*${fwd}*e,b[1],b[2]+Math.sin(a)*${fwd}*e,b[3]+${dyaw}*e,b[4],72].join(","));`;
module.exports = [
  { id: 'hook', q: '?cam=low&nointro&dbg&q=high', tod: 'dusk', dur: 4.6, boot: 14000,   // hoàng hôn: Titanic ra khơi
    init: 'window.S0={yaw:__tt.st.yaw,pitch:__tt.st.pitch,dist:__tt.st.dist};',
    fn: E + 'const s=__tt.st;s.zoomed=true;s.yaw=S0.yaw+E(0.25,0.85,e);s.pitch=E(0.07,0.16,e);s.dist=E(250,160,e);' },
  { id: 'stair', q: IN('grand-staircase'), dur: 5.2, boot: 14000, init: NOCROWD,   // Cầu thang lớn (dựng 3D)
    fn: dolly([34, 7.2, -1.6, -24, 10, 66], [29, 8.1, -0.6, -6, 12, 66], 0.8) },
  { id: 'dining', q: IN('dining-saloon'), dur: 3.4, boot: 14000, init: NOCROWD, fn: dolly([4, 8.1, 5.1, 188, -12, 70], [0.5, 8.1, 4.9, 190, -11, 70]) },   // hạng nhất
  { id: 'third', q: IN('general-3'), dur: 3.4, boot: 14000, init: NOCROWD, fn: dolly([-98, 8.05, -3.2, 10, -4, 68], [-91, 8.05, -3.2, 2, -4, 68], 0.6, 1.3, 1.2) },        // hạng ba
  { id: 'boiler', q: IN('boiler'), dur: 3.4, boot: 14000, init: 'window.B0=null;', fn: around(2.6, 6) },                                                                 // thợ đốt than
  { id: 'night', q: '?go=dem-dinh-menh&nointro&dbg&q=high', dur: 5.8, boot: 16000,   // 23:40: tảng băng trôi sát mạn phải (máy ở mạn phải, băng ở tiền cảnh)
    init: 'const M=await import("/titanic/js/tt-night-shots.js");for(const k in M.SHOTS)M.SHOTS[k]={focus:[95,14,15],yaw:1.45,pitch:0.1,dist:230};const C=await import("/titanic/js/tt-night-clock.js");window.NC=C;C.seek(1419.78);C.setSpeed(1);C.play();',
    fn: 'NC.seek(1419.78+0.34*u);' },
  { id: 'wreck', q: '?wreck=dive-skip&nointro&q=high&dbg', dur: 4.6, boot: 30000,   // ROV bay từ mũi tới góc mũi tàu nổi tiếng, bật đèn
    init: 'window.W=__ttw;', fn: E + 'const sp=W.world.spots,a=sp.tip,b=sp.bow;W.rov.place(a.pos.clone().lerp(b.pos,e),a.look.clone().lerp(b.look,e));W.rov.beamIntensity(1);' },
];
// Cảnh điện thoại: giao diện app thật ở khung 390x844 DPR3; kéo xoay con tàu bằng chuột
module.exports.phone = { id: 'phone', q: '?nointro&q=high', dur: 4.2, mobile: true, keepUi: true, boot: 14000, fn: '',
  pre: async (pg, i, n) => { const u = i / (n - 1), x = 90 + 210 * (0.5 - 0.5 * Math.cos(u * Math.PI)), y = 330 + 40 * Math.sin(u * 3); if (i === 0) { await pg.mouse.move(90, 330); await pg.mouse.down(); } else await pg.mouse.move(x, y); } };

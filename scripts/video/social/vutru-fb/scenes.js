// Các cảnh quay của video Khám Phá Vũ Trụ. fn chạy TRONG trang mỗi khung (u 0..1, t giây): điều khiển giàn máy quay __vt.rig bằng đường đi viết tay (mượt, không phụ thuộc tốc độ vẽ).
// FY(f): lệch khung để chủ thể nằm cách đỉnh f chiều cao.
const HEAD = 'const V=__vt,R=V.rig,s=R.s,E=(a,b,k)=>a+(b-a)*k,S3=k=>k*k*(3-2*k),e=S3(u),FY=(f)=>1-2*f; R.lastInput=R.t; R.drift={yaw:0,pitch:0,r:0};';
module.exports = [
  { id: 'eclipse', hash: '#fx-nhat-thuc', q: '&at=2027-08-02&view=ground-c', dur: 5.2, boot: 14000, dpr: 3,   // nhật thực toàn phần 2/8/2027 (ngày thật, tính thiên văn), từ tâm bóng; sweep nhẫn kim cương -> toàn phần -> nhẫn kim cương
    init: 'window.C=__vt.fx.clock.date.getTime(); __vt.fx.clock.playing=false;',
    fn: 'const e=u*u*(3-2*u), c=document.querySelector("#vt-canvas"); __vt.fx.seek(C+(33.2+9.4*e)*60000); c.style.transformOrigin="50% 42%"; c.style.transform="scale("+(4.4-1.6*u)+")";' },
  { id: 'land', hash: '#sao-hoa', dur: 9, css: '.vt-helm,.vt-helm *{visibility:visible!important}', fn: '',   // hạ cánh Sao Hỏa trong mũ phi hành gia (HUD, dù, dấu giày)
    init: 'dispatchEvent(new CustomEvent("vt:land",{detail:{id:"sao-hoa"}}));' },
  { id: 'saturn', hash: '#sao-tho', dur: 3.6,   // cận cảnh Sao Thổ, vành tràn khung, máy quét chậm
    init: 'window.G={...__vt.rig.s};',
    fn: HEAD + 'R.shake=0.25; s.r=G.r*E(0.62,0.5,e); s.yaw=G.yaw+E(-0.35,0.35,e); s.pitch=E(0.34,0.2,e); s.roll=E(-0.07,0.05,e); s.fy=FY(0.45);' },
  { id: 'halong', hash: '#walk-halong', q: '&gio=17.3', dur: 4.2,   // Vịnh Hạ Long 3D lúc hoàng hôn
    init: 'dispatchEvent(new CustomEvent("vt:walk-axis",{detail:{x:0,y:0.35}}));',
    fn: 'const c=document.querySelector("#vt-canvas"); c.style.transformOrigin="50% 24%"; c.style.transform="scale("+(1.2+0.14*u)+") translateX("+(-2.5*u)+"%)";',
    pre: async (pg, i) => { if (i === 0) { await pg.mouse.move(540, 900); await pg.mouse.down(); } else await pg.mouse.move(540 + i * 1.6, 900); } },
  { id: 'vn360', hash: '#country-VNM', dur: 3.8,   // đặt chân 360° ở Đồng bằng sông Cửu Long (ảnh 360° thật, CC BY-SA)
    setup: async (pg) => { await pg.evaluate(() => dispatchEvent(new CustomEvent('vt:go', { detail: { scene: 'pano', id: 'VNM', i: 2 } }))); await new Promise((r) => setTimeout(r, 6000)); },
    fn: HEAD + 'const P=V.pano.st; P.vy=0; P.vp=0; P.yaw=E(0.2,1.6,e); P.pitch=E(-0.30,-0.12,e); P.fov=E(86,66,e);' },
    { id: 'aurora', hash: '#fx-cuc-quang', dur: 3.6, boot: 12000,   // vòng cực quang nhìn từ quỹ đạo, đẩy máy sát
    fn: 'const c=document.querySelector("#vt-canvas"); c.style.transformOrigin="50% 38%"; c.style.transform="scale("+(1.45+0.5*u*u*(3-2*u))+")";' },
];
// Cảnh điện thoại: giao diện app THẬT (không ẩn UI) ở khung 390x844 DPR3, kéo xoay địa cầu bằng chuột (đường kéo trong dragPath để vẽ ngón tay lúc ghép)
module.exports.phone = { id: 'phone', hash: '#earth', dur: 4.2, mobile: true, keepUi: true, boot: 11000, fn: '',
  pre: async (pg, i, n) => { const u = i / (n - 1), x = 90 + 210 * (0.5 - 0.5 * Math.cos(u * Math.PI * 1.0)), y = 330 + 40 * Math.sin(u * 3); if (i === 0) { await pg.mouse.move(90, 330); await pg.mouse.down(); } else await pg.mouse.move(x, y); } };

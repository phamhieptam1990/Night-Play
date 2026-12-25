// Khối 3D của năm ấn phẩm: mỗi cuốn một dáng (bìa cứng có gáy tròn, gáy xoắn, tạp chí mỏng, tờ in kẹp, khổ lớn bìa mềm), ruột giấy thấy từng lớp.
// Gốc toạ độ ở giữa đáy. dung/mo = [góc xoay khi đứng kệ, nghiêng], [khi được chọn].
import * as THREE from '/vu-tru/lib/three.module.min.js';
import { gay, ruot, XANH, NGA, VANG, GACH } from './r-sach-bia.js';

const tex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const son = (color, them = {}) => new THREE.MeshStandardMaterial({ color, roughness: .62, ...them });
const dan = (c, them = {}) => new THREE.MeshStandardMaterial({ map: tex(c), roughness: .55, side: THREE.DoubleSide, ...them });
const them = (g, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); g.add(m); return m; };
const hop = (g, w, h, d, mat, x, y, z) => them(g, new THREE.BoxGeometry(w, h, d), mat, x, y, z);

/** tấm bìa góc bo, mép vát để bắt sáng */
function tamBia(g, w, h, d, mau, x, y, z) {
  const r = .045, s = new THREE.Shape(), a = w / 2 - .012, b = h / 2 - .012;
  s.moveTo(-a, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a, b); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: Math.max(.004, d - .024), bevelThickness: .012, bevelSize: .012, bevelSegments: 2 });
  return them(g, geo, son(mau), x, y, z - d / 2 + .012);
}
/** khối ruột giấy: cạnh phải vạch dọc, mặt trên vạch ngang */
function khoiRuot(g, w, h, d, soTo, x, y) {
  const doc = dan(ruot(true, soTo)), ngang = dan(ruot(false, soTo)), tron = son(0xefe3c6);
  hop(g, w, h, d, [doc, tron, ngang, tron, tron, tron], x, y, 0);
}

function cung(bia, w, h, d, mau, gayBia) {
  return () => {
    const g = new THREE.Group(), t = .085, y = h / 2;
    for (const z of [d / 2 - t / 2, -d / 2 + t / 2]) tamBia(g, w, h, t, mau, 0, y, z);
    khoiRuot(g, w - .12, h - .17, d - 2 * t - .006, 30, -.03, y);
    them(g, new THREE.PlaneGeometry(w - .05, h - .05), dan(bia), .004, y, d / 2 + .003);
    const cong = them(g, new THREE.CylinderGeometry(d / 2, d / 2, h, 36, 1, true, Math.PI, Math.PI), dan(gayBia), -w / 2 + .01, y, 0);
    cong.scale.x = .34;
    for (const yy of [.004, h - .004]) { const n = them(g, new THREE.CircleGeometry(d / 2, 36, Math.PI / 2, Math.PI).rotateX(-Math.PI / 2), son(mau, { side: THREE.DoubleSide }),
      -w / 2 + .01, yy, 0); n.scale.x = .34; }
    // dải ruy-băng đánh dấu trang
    hop(g, .09, .34, .012, son(GACH), .45, .14, d / 2 - t - .05);
    return g;
  };
}
function xoan(bia, w, h) {
  return () => {
    const g = new THREE.Group(), y = h / 2 + .07;
    const to = [son(0xf8f2de), son(0xe9dec0)];
    for (let i = 0; i < 9; i++) hop(g, w - .06 - (i % 3) * .014, h - .06 - (i % 2) * .02, .017, to[i % 2], .012 * (i % 3), y - .012 * (i % 2), -.11 + i * .027);
    tamBia(g, w, h, .03, '#a23a26', 0, y, -.15);
    tamBia(g, w, h, .03, '#fbf9f2', 0, y, .145);
    them(g, new THREE.PlaneGeometry(w - .03, h - .03), dan(bia, { roughness: .4 }), 0, y, .162);
    const kim = son(0x33414f, { metalness: .75, roughness: .3 });
    for (let i = 0; i < 17; i++) them(g, new THREE.TorusGeometry(.2, .022, 10, 40).rotateX(Math.PI / 2), kim, -w / 2 + .05, y - h / 2 + .16 + i * (h - .32) / 16, 0).scale.set(.75, 1, 1);
    return g;
  };
}
/** tờ có góc dưới phải cong lên */
function toCong(w, h, k) {
  const g = new THREE.PlaneGeometry(w, h, 40, 56), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) / w + .5, v = .5 - p.getY(i) / h, c = Math.max(0, u + v - 1.35) / .65;
    p.setZ(i, k * c * c + .025 * Math.sin(u * Math.PI));
  }
  g.computeVertexNormals();
  return g;
}
function tapChi(bia, w, h) {
  return () => {
    const g = new THREE.Group(), y = h / 2;
    for (let i = 0; i < 6; i++) them(g, toCong(w - .03, h - .03, .03 + i * .045), son(i % 2 ? 0xfaf5e6 : 0xd9caa3, { side: THREE.DoubleSide }), .034 - i * .004, y + .002 * i, -.14 + i * .028);
    them(g, toCong(w, h, .34), dan(bia, { roughness: .32 }), 0, y, .05);
    them(g, new THREE.CylinderGeometry(.1, .1, h, 20, 1, true, Math.PI, Math.PI), son(GACH, { side: THREE.DoubleSide }), -w / 2 + .004, y, -.045).scale.x = .25;
    return g;
  };
}
function toKep(bia, w, h) {
  return () => {
    const g = new THREE.Group(), y = h / 2 + .03;
    [[.07, -.028], [-.035, .02], [.035, -.012], [-.008, .008]].forEach(([dx, xoay], i) => {
      them(g, new THREE.PlaneGeometry(w, h), son(i % 2 ? 0xfffaee : 0xe4d7b2, { side: THREE.DoubleSide }), dx, y + .01 * i, -.14 + i * .045).rotation.z = xoay;
    });
    them(g, toCong(w, h, .16), dan(bia, { roughness: .7 }), 0, y, .04);
    const den = son(0x1b222b, { metalness: .5, roughness: .35 }), kim = son(0xc8ccd0, { metalness: .9, roughness: .2 });
    const s = new THREE.Shape(); s.moveTo(-.34, 0); s.lineTo(.34, 0); s.lineTo(.27, .2); s.lineTo(-.27, .2); s.closePath();
    them(g, new THREE.ExtrudeGeometry(s, { depth: .24, bevelThickness: .02, bevelSize: .02 }), den, 0, h - .09, -.11);
    for (const z of [-.09, .15]) them(g, new THREE.TorusGeometry(.15, .016, 8, 32, Math.PI), kim, 0, h + .11, z).scale.y = 1.15;
    return g;
  };
}
function mem(bia, w, h, d, gayBia) {
  return () => {
    const g = new THREE.Group(), y = h / 2;
    for (const z of [d / 2 - .016, -d / 2 + .016]) tamBia(g, w, h, .032, GACH, 0, y, z);
    khoiRuot(g, w - .045, h - .03, d - .066, 34, -.012, y);
    them(g, new THREE.PlaneGeometry(w - .02, h - .02), dan(bia, { roughness: .4 }), 0, y, d / 2 + .002);
    hop(g, .03, h, d, [son(GACH), dan(gayBia), son(GACH), son(GACH), son(GACH), son(GACH)], -w / 2 + .005, y, 0);
    return g;
  };
}
export function AN_PHAM(b) {
  return {
    'sach-1': { dung3d: cung(b.a, 2.15, 3.02, .66, XANH, gay(XANH, VANG, 'Kỹ thuật giống và nuôi giáp xác', 'ĐH Cần Thơ')), dung: [.46], mo: [-.42] },
    'sach-2': { dung3d: xoan(b.b, 2.08, 2.86), dung: [.4], mo: [-.3] },
    'sach-3': { dung3d: tapChi(b.c, 2.25, 3.01), dung: [-.46], mo: [-.1] },
    'sach-4': { dung3d: toKep(b.d, 1.92, 2.68), dung: [-.42, .012], mo: [-.1] },
    'sach-5': { dung3d: mem(b.e, 2.42, 3.16, .42, gay(GACH, NGA, 'Farming freshwater prawns', 'FAO 428', 120)), dung: [-.66], mo: [.22] },
  };
}

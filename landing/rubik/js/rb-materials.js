/* Vật liệu: nhựa đen thân khối + nhãn dán bóng (MeshPhysicalMaterial, clearcoat). Nhãn dán có texture vẽ canvas 1 lần. */
import * as THREE from 'three';

export const COLORS = { U: '#f4f4ee', D: '#ffd60a', F: '#12a64a', B: '#1660d8', R: '#e01e2c', L: '#ff7410' };
export const FACES = 'URFDLB';

/* pattern(g, n): vẽ thêm hoa văn (màu tối, nhân với màu nhãn) lên nền trắng, dùng cho bộ màu Mù màu. */
export function stickerTexture(pattern) {
  const n = 128, c = document.createElement('canvas'); c.width = c.height = n;
  const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, n, n);
  const rad = g.createRadialGradient(n * .42, n * .38, n * .05, n / 2, n / 2, n * .78);
  rad.addColorStop(0, 'rgba(255,255,255,0)'); rad.addColorStop(1, 'rgba(0,0,0,.22)');
  g.fillStyle = rad; g.fillRect(0, 0, n, n);
  const d = g.getImageData(0, 0, n, n), px = d.data;   // hạt nhựa rất nhẹ, ổn định (không ngẫu nhiên khác nhau mỗi lần)
  for (let i = 0, s = 7; i < px.length; i += 4) { s = (s * 16807) % 2147483647; const v = ((s % 1000) / 1000 - .5) * 10; px[i] += v; px[i + 1] += v; px[i + 2] += v; }
  g.putImageData(d, 0, 0);
  if (pattern) pattern(g, n);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  t.repeat.set(1 / 0.74, 1 / 0.74); t.offset.set(.5, .5);   // UV của nhãn là toạ độ thô x,y trong [-0.39, 0.39]
  return t;
}

export function makeMaterials() {
  const map = stickerTexture();
  const body = new THREE.MeshPhysicalMaterial({ color: 0x0d0d10, roughness: .55, metalness: 0, clearcoat: .2, clearcoatRoughness: .45 });
  const stickers = {}; body.userData.cc = .2;
  for (const f of FACES) {
    stickers[f] = new THREE.MeshPhysicalMaterial({ color: COLORS[f], map, roughness: .6, metalness: 0, clearcoat: .06, clearcoatRoughness: .5, envMapIntensity: .4, specularIntensity: .3,
      polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); stickers[f].userData.cc = .06;
  }
  return {
    body, stickers, baseMap: map, mode: 'dark', bodyColors: null,
    setTheme(mode) {
      this.mode = mode; const bc = this.bodyColors;
      body.color.set(bc ? bc[mode] : (mode === 'light' ? 0x1a1a1f : 0x0d0d10));
      // nền sáng: thân/viền nhìn xéo (mặt đáy khi xem phía sau) phản chiếu trời trắng rồi chìm vào nền, ô trắng mất biên -> thân mờ, gần như không phản chiếu
      const light = mode === 'light';
      body.envMapIntensity = light ? 0.12 : 1; body.specularIntensity = light ? 0.08 : 1; body.roughness = light ? 0.8 : 0.55;
      body.clearcoat = light || this.noCoat ? 0 : body.userData.cc;
      body.needsUpdate = true;
    },
    noCoat: false,   // hạ chất lượng: tắt clearcoat (rb-themes đọc cờ này khi đổi bộ màu)
    setCoat(on) { this.noCoat = !on; [body, ...Object.values(stickers)].forEach((m) => { m.clearcoat = on && !(m === body && this.mode === 'light') ? m.userData.cc : 0; m.needsUpdate = true; }); },
    dispose() { map.dispose(); body.dispose(); for (const f of FACES) stickers[f].dispose(); }
  };
}

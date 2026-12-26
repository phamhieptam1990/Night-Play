// Đèn cảnh theo độ sâu + biến màu cho giao diện (--sea-top/--sea-bot, theme-color). Nước, tia, hạt, hậu kỳ nằm ở look/.
import { rgb } from './dd-zones.js';
import { paramsAt } from './look/params.js';

const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// 1 = nắng đầy đủ (mặt biển), 0 = tối hẳn (từ 1.000 m trở xuống)
export const sunFactor = (d) => Math.pow(1 - sm(10, 1000, d), 1.5);
// 0..1: sinh vật phát quang bừng lên từ ~700 m, rõ hẳn sau 1.000 m
export const glowFactor = (d) => sm(650, 1250, d);
const dotTex = (THREE) => {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
};

export function createLight(THREE, scene, look) {
  const hemi = new THREE.HemisphereLight(0xbfe9ff, 0x0a2a4a, 1.4), sun = new THREE.DirectionalLight(0xffffff, 3);
  sun.position.set(3, 9, 2); scene.add(hemi, sun);
  const set = (c, a) => c.setRGB(a[0] / 255, a[1] / 255, a[2] / 255, THREE.SRGBColorSpace);
  return {
    hemi, sun, tex: dotTex(THREE), snow: look.particles.snow, bio: look.particles.bio,
    // dựng lại đèn và màu giao diện khi đổi độ sâu (cảnh không phụ thuộc theme sáng/tối)
    look(depth) {
      const p = paramsAt(depth), st = document.body.style;
      look.setDepth(depth);
      set(hemi.color, p.sky); set(hemi.groundColor, p.ground); set(sun.color, p.sun); hemi.intensity = p.hemiI; sun.intensity = p.sunI;
      st.setProperty('--sea-top', rgb(p.up)); st.setProperty('--sea-bot', rgb(p.down)); st.backgroundColor = rgb(p.hor);
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', rgb(p.hor));
    },
    update(dt, t, vel) { look.update(dt, t, vel); }
  };
}

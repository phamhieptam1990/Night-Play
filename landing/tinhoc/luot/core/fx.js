/* Hào quang, chữ nổi trong cảnh, bầu trời sao. */
import * as THREE from "/vu-tru/lib/three.module.min.js";

let glowTex, dotTex;
function radial(stops) {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d"), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  stops.forEach(([p, a]) => r.addColorStop(p, `rgba(255,255,255,${a})`));
  g.fillStyle = r;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}
export function glowTexture() { return (glowTex ||= radial([[0, 1], [0.18, 0.55], [0.5, 0.14], [1, 0]])); }
export function dotTexture() { return (dotTex ||= radial([[0, 1], [0.35, 0.95], [0.6, 0.25], [1, 0]])); }

export function glow(color, size, opacity = 0.9) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTexture(), color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  s.scale.set(size, size, 1);
  return s;
}

/* chữ phát sáng nằm trong cảnh (không hộp, không viền) */
export function label(text, { color = "#ffe7a8", size = 0.5, halo = "rgba(255,170,60,.85)" } = {}) {
  const c = document.createElement("canvas"), g = c.getContext("2d");
  const font = "800 88px ui-rounded, 'SF Pro Rounded', system-ui, sans-serif";
  g.font = font;
  c.width = Math.ceil(g.measureText(text).width) + 70;
  c.height = 140;
  g.font = font;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.shadowColor = halo;
  g.shadowBlur = 26;
  g.fillStyle = color;
  g.fillText(text, c.width / 2, 74);
  g.fillText(text, c.width / 2, 74);
  const t = new THREE.CanvasTexture(c);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false }));
  s.userData.base = [(size * c.width) / c.height, size];
  s.scale.set(...s.userData.base, 1);
  s.renderOrder = 5;
  return s;
}

/* chữ hiện ra có nảy */
export function popIn(sprite, k) {
  const e = k >= 1 ? 1 : 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2);
  const [w, h] = sprite.userData.base;
  sprite.scale.set(w * Math.max(e, 0.001), h * Math.max(e, 0.001), 1);
  sprite.material.opacity = Math.min(1, k * 2);
  sprite.visible = k > 0;
}

export function stars(n, box) {
  const p = [];
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) p.push(box.x0 + rnd() * box.w, box.y0 + rnd() * box.h, box.z - rnd() * 8);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  return new THREE.Points(g, new THREE.PointsMaterial({
    map: dotTexture(), color: 0xbfd2ff, size: 3.2, sizeAttenuation: false, transparent: true, depthWrite: false, opacity: 0.85,
  }));
}

// Hậu cảnh bờ kênh miền Tây vẽ bằng canvas (dựng theo ảnh bờ kênh của trại): cây cao, bụi chuối, lùm sát nước.
import * as THREE from '/vu-tru/lib/three.module.min.js';
import { U, BG_GLSL, rng } from './shared.js';

function paint(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  return t;
}

// tán lá: nhiều chấm lá chồng nhau, mép xốp như nhìn xa
function crown(g, r, x, y, rx, ry, cols, n, dot) {
  for (let i = 0; i < n; i++) {
    const a = r() * 6.283, k = Math.sqrt(r()), px = x + Math.cos(a) * rx * k, py = y + Math.sin(a) * ry * k;
    // nửa trên hứng sáng
    g.fillStyle = cols[Math.min(cols.length - 1, Math.floor(r() * 2 + (py < y ? 1.3 : 0)))];
    g.beginPath(); g.ellipse(px, py, dot * (0.6 + r()), dot * (0.4 + r() * 0.6), r() * 3, 0, 7); g.fill();
  }
}

// lá chuối: phiến rộng rủ xuống, có gân giữa, mép rách
function bananaLeaf(g, r, x, y, ang, len, wide, col, rib) {
  const pt = (t) => [x + Math.cos(ang) * len * t, y - Math.sin(ang) * len * t + 0.42 * len * t * t];
  g.fillStyle = col;
  for (let i = 1; i < 18; i++) {
    const t = i / 18, [px, py] = pt(t), [qx, qy] = pt(t + 0.05);
    const dir = Math.atan2(qy - py, qx - px), w = wide * Math.sin(t * 2.9 + 0.15);
    for (const s of [1, -1]) {
      g.beginPath(); g.moveTo(px, py); g.lineTo(qx, qy);
      g.lineTo(px + Math.cos(dir + s * 1.15) * w * (0.85 + r() * 0.25), py + Math.sin(dir + s * 1.15) * w * (0.85 + r() * 0.25));
      g.fill();
    }
  }
  g.strokeStyle = rib; g.lineWidth = 1.6;
  g.beginPath(); g.moveTo(x, y);
  for (let i = 1; i <= 16; i++) g.lineTo(...pt(i / 18));
  g.stroke();
}

// hàng cây cao thân mảnh phía bên kia kênh
const farTex = () => paint(1024, 320, (g, w, h) => {
  const r = rng(29), cols = ['#4f6a3c', '#5d7a42', '#76904c', '#8ea35a'];
  for (let i = 0; i < 90; i++) crown(g, r, (i / 90) * w + r() * 20, h - 50 - r() * 30, 34, 34 + r() * 16, cols, 90, 5);
  for (let i = 0; i < 26; i++) {
    const x = 30 + (i / 26) * (w - 60) + r() * 24, tall = r() < 0.22 ? 250 + r() * 55 : 100 + r() * 90, top = h - tall;
    g.strokeStyle = '#6d7258'; g.lineWidth = 2.6;
    g.beginPath(); g.moveTo(x, h - 30); g.lineTo(x + (r() - 0.5) * 14, top + 24); g.stroke();
    for (let k = 0; k < 5; k++) crown(g, r, x + (r() - 0.5) * 30, top + 24 + k * tall * 0.11, 17 + k * 4 + r() * 8, 24 + r() * 10, cols, 80, 3.8);
  }
  g.fillStyle = '#4f6a3c'; g.fillRect(0, h - 40, w, 40);
});

// bờ bên kia: bụi chuối và lùm cây thấp sát mé nước
const nearTex = () => paint(1024, 256, (g, w, h) => {
  const r = rng(61), greens = ['#4a6a24', '#5f822c', '#769a36', '#8cab44'], shrub = ['#2f4719', '#42601f', '#587a2a', '#6f8f34'];
  for (let i = 0; i < 46; i++) crown(g, r, (i / 46) * w + r() * 20, h - 24 - r() * 22, 30, 24 + r() * 18, shrub, 110, 4.4);
  for (let c = 0; c < 13; c++) {
    const x = (c / 13) * w + r() * 110, top = h - 34 - r() * r() * 90;
    for (const dx of [-w, 0, w]) {
      if (x + dx < -160 || x + dx > w + 160) continue;
      g.strokeStyle = '#7b7a44'; g.lineWidth = 6;
      g.beginPath(); g.moveTo(x + dx, h); g.lineTo(x + dx, top); g.stroke();
      for (let f = 0; f < 7; f++) bananaLeaf(g, r, x + dx, top + r() * 18, 0.25 + (f / 6) * 2.65 + (r() - 0.5) * 0.3, 60 + r() * 45, 13 + r() * 7, greens[Math.floor(r() * 4)], '#b9bf6a');
    }
  }
  for (let i = 0; i < 40; i++) crown(g, r, (i / 40) * w + r() * 26, h - 6, 22, 14 + r() * 8, shrub, 70, 3.6);
});

function layer(tex, fade, wide, tall, repeat, mist) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(wide, tall).translate(0, tall / 2, 0), new THREE.ShaderMaterial({
    uniforms: { ...U, uFade: fade, tMap: { value: tex }, uRep: { value: repeat }, uMist: { value: mist } },
    transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: BG_GLSL + `uniform sampler2D tMap; uniform float uFade, uRep, uMist; varying vec2 vUv;
      void main(){ vec4 t = texture2D(tMap, vec2(vUv.x*uRep, vUv.y)); if (t.a < .02) discard;
        vec2 suv = gl_FragCoord.xy/uRes;
        vec3 air = skyCol(vec2(suv.x, max(uLine, uHor) + .02));
        vec3 c = mix(t.rgb, air, clamp(uMist + (1.-vUv.y)*uMist*.45, 0., 1.));
        gl_FragColor = vec4(c, t.a*uFade); }`,
  }));
  return m;
}

// thu nhỏ ảnh để phóng lên thì nhoè đều (ctx.filter chưa chạy trên Safari cũ)
function soften(tex, k) {
  const src = tex.image, c = document.createElement('canvas');
  c.width = src.width / k; c.height = src.height / k;
  c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
  tex.image = c;
  return tex;
}

/** hai lớp hậu cảnh, chân đặt ở y; z = lớp bụi chuối gần; soft: nhoè và nhạt đi để chủ thể nổi */
export function* backdrop(fade, y, z, soft = false) {
  const group = new THREE.Group();
  const far = layer(soft ? soften(farTex(), 4) : farTex(), fade, 96, 10, 2, soft ? 0.56 : 0.34);
  far.position.set(0, y - 0.3, z - 11); far.renderOrder = -6;
  yield;
  const near = layer(soft ? soften(nearTex(), 4) : nearTex(), fade, 60, 3.4, 2, soft ? 0.36 : 0.1);
  near.position.set(0, y, z); near.renderOrder = -5;
  group.add(far, near);
  yield;
  return group;
}

// Hạt mềm cho phản ứng: bong bóng, mây mực, đốm sáng. Mỗi loại là MỘT lệnh vẽ (tấm vuông nhân bản luôn quay về máy quay, không giới hạn
// cỡ như gl_PointSize). Ảnh hạt vẽ sẵn bằng canvas: mây mực là khói nhiễu nhiều lớp, bong bóng chỉ có viền mỏng và đốm phản quang.
const rnd = (a, b) => a + Math.random() * (b - a);

function canvas(size, draw) { const c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'), size); return c; }
function puff(g, S) {   // cụm khói: nhiều đốm mềm lệch tâm
  for (let i = 0; i < 70; i++) {
    const a = rnd(0, 6.28), d = Math.pow(Math.random(), 0.7) * S * 0.28, x = S / 2 + Math.cos(a) * d, y = S / 2 + Math.sin(a) * d, r = rnd(S * 0.07, S * 0.2);
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.22)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, S, S);
  }
}
function bubble(g, S) {
  const c = S / 2, R = S * 0.45, gr = g.createRadialGradient(c, c, 0, c, c, R);
  gr.addColorStop(0, 'rgba(255,255,255,.02)'); gr.addColorStop(0.7, 'rgba(255,255,255,.08)'); gr.addColorStop(0.9, 'rgba(255,255,255,.62)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(c, c, R, 0, 6.3); g.fill();
  const hl = g.createRadialGradient(c - R * 0.36, c - R * 0.4, 0, c - R * 0.36, c - R * 0.4, R * 0.3);
  hl.addColorStop(0, 'rgba(255,255,255,.95)'); hl.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = hl; g.fillRect(0, 0, S, S);
}
function dot(g, S) {
  const c = S / 2, gr = g.createRadialGradient(c, c, 0, c, c, c);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.18, 'rgba(255,255,255,.55)'); gr.addColorStop(0.5, 'rgba(255,255,255,.14)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, S, S);
}
const VS = `attribute vec3 iPos; attribute vec3 iData; varying vec2 vUv; varying float vA;
void main() { vUv = uv; vA = iData.y; float c = cos(iData.z), s = sin(iData.z);
  vec4 mv = modelViewMatrix * vec4(iPos, 1.0); mv.xy += mat2(c, s, -s, c) * position.xy * iData.x; gl_Position = projectionMatrix * mv; }`;
const FS = `uniform sampler2D uMap; uniform vec3 uColor; uniform float uGain; varying vec2 vUv; varying float vA;
void main() { float a = texture2D(uMap, vUv).a; a = clamp(a * uGain, 0.0, 1.0) * vA; if (a < 0.004) discard; gl_FragColor = vec4(uColor, a); }`;

function layer(THREE, scene, { max, draw, color, gain = 1, add = false, order = 5 }) {
  const geo = new THREE.InstancedBufferGeometry(), base = new THREE.PlaneGeometry(1, 1);
  geo.index = base.index; geo.setAttribute('position', base.attributes.position); geo.setAttribute('uv', base.attributes.uv);
  const pos = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3), data = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3);
  geo.setAttribute('iPos', pos); geo.setAttribute('iData', data); geo.instanceCount = 0;
  const mat = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending,
    uniforms: { uMap: { value: new THREE.CanvasTexture(canvas(128, draw)) }, uColor: { value: new THREE.Color(color) }, uGain: { value: gain } } });
  const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = order; mesh.visible = false; scene.add(mesh);
  const list = [];
  return {
    add(p) { if (list.length < max) list.push({ t: 0, delay: 0, rot: 0, spin: 0, ...p }); },
    clear() { list.length = 0; mesh.visible = false; geo.instanceCount = 0; },
    update(dt) {
      let n = 0;
      for (let i = list.length - 1; i >= 0; i--) { const p = list[i]; if (p.delay > 0) p.delay -= dt; else p.t += dt; if (p.t >= p.life) list.splice(i, 1); }
      for (const p of list) {
        if (p.delay > 0) continue;
        const u = p.t / p.life, at = p.step(p, u, dt);
        if (!at) continue;
        pos.setXYZ(n, at[0], at[1], at[2]); data.setXYZ(n, at[3], at[4], p.rot + p.spin * p.t); n++;
      }
      geo.instanceCount = n; mesh.visible = n > 0; pos.needsUpdate = data.needsUpdate = true;
    }
  };
}
const fade = (u, i = 0.12, o = 0.45) => Math.min(1, u / i) * Math.min(1, (1 - u) / o);

export function createFx(THREE, scene) {
  let L = null;
  const make = () => L ||= {
    ink: layer(THREE, scene, { max: 56, draw: puff, color: 0x1d1220, gain: 1.15, order: 4 }),
    bub: layer(THREE, scene, { max: 130, draw: bubble, color: 0xdff4ff, order: 6 }),
    glow: layer(THREE, scene, { max: 24, draw: dot, color: 0x8ff2ff, add: true, order: 7 })
  };
  return {
    // bong bóng nổi lên, lắc lư, to dần chút
    bubbles(p, size, { count = 8, rise = 0.5, life = 1.6 } = {}) {
      if (!p) return; const l = make().bub;
      for (let i = 0; i < count; i++) {
        const o = [p.x + rnd(-0.3, 0.3) * size, p.y + rnd(-0.15, 0.2) * size, p.z + rnd(-0.3, 0.3) * size], r = size * rnd(0.07, 0.24), ph = rnd(0, 6.28), up = size * rise * rnd(1, 2.4);
        l.add({ life: life * rnd(0.7, 1.15), delay: rnd(0, 0.35), step: (s, u) => [o[0] + Math.sin(s.t * 5 + ph) * r * 0.5, o[1] + up * (s.t + s.t * s.t * 0.4),
          o[2], r * (0.7 + 0.5 * u), fade(u, 0.1, 0.3) * 0.95] });
      }
    },
    // vòng bong bóng: các bọt xếp thành hình xuyến, vừa trôi theo hướng dir vừa nở rộng
    ring(p, dir, radius) {
      const l = make().bub, d = dir.clone().normalize(), a = new THREE.Vector3(0, 1, 0).cross(d).normalize(), b = d.clone().cross(a), n = 84;
      for (let i = 0; i < n; i++) {
        const th = (i / n) * Math.PI * 2, r = radius * rnd(0.17, 0.27), j = rnd(-0.04, 0.04);
        l.add({ life: 2.1, step: (s, u) => {
          const R = radius * (0.35 + 0.85 * (1 - Math.pow(1 - u, 2))) * (1 + j), t = th + s.t * 0.9, go = radius * 1.5 * (1 - Math.pow(1 - u, 1.6));
          const c = Math.cos(t) * R, q = Math.sin(t) * R;
          return [p.x + d.x * go + a.x * c + b.x * q, p.y + d.y * go + a.y * c + b.y * q + radius * 0.5 * u * u, p.z + d.z * go + a.z * c + b.z * q, r, fade(u, 0.07, 0.4) * 0.75];
        } });
      }
    },
    // mây mực: phụt nhanh rồi chậm lại, loang rộng và loãng dần
    ink(p, size, drift) {
      const l = make().ink;
      for (let i = 0; i < 54; i++) {
        // lõi đặc ở giữa + nhiều tia khói mỏng văng xa: ra hình mây mực chứ không phải một cục đen
        const wisp = i >= 20, th = rnd(0, 6.28), ph = Math.acos(rnd(-1, 1)), sp = size * (wisp ? rnd(0.35, 0.85) : rnd(0.05, 0.3));
        const vx = Math.sin(ph) * Math.cos(th) * sp, vy = Math.cos(ph) * sp * 0.6 + size * 0.06, vz = Math.sin(ph) * Math.sin(th) * sp * 0.6;
        const r0 = size * (wisp ? rnd(0.08, 0.2) : rnd(0.2, 0.34)), top = wisp ? rnd(0.3, 0.6) : rnd(0.45, 0.65);
        l.add({ life: rnd(2.8, 4.2), delay: (i % 18) * 0.018, rot: rnd(0, 6.28), spin: rnd(-0.6, 0.6), step: (s, u) => {
          const k = 1 - Math.exp(-s.t * 2.4), sw = Math.sin(s.t * 1.7 + th) * size * 0.07 * s.t, lift = Math.cos(s.t * 1.3 + ph * 3) * size * 0.04 * s.t;
          return [p.x + vx * k + drift.x * size * s.t + sw, p.y + vy * k + lift, p.z + vz * k + drift.z * size * s.t,
            r0 * (0.55 + 1.3 * k + 0.9 * u), fade(u, 0.04, 0.75) * top];
        } });
      }
    },
    // quầng sáng bám theo một điểm trên thân; level(t) → 0..1
    glow(at, size, life, level) {
      const l = make().glow;
      for (const [k, a] of [[1, 0.85], [0.32, 1]]) l.add({ life, step: (s) => { const p = at(); if (!p) return null; const v = level(s.t);
        return [p.x, p.y, p.z, size * k * (0.6 + 0.5 * v), a * v]; } });
    },
    sparks(at, size, life) {
      const l = make().glow;
      for (let i = 0; i < 9; i++) {
        const th = rnd(0, 6.28), d = rnd(0.25, 0.8) * size, ph = rnd(0, 6.28);
        l.add({ life: life * rnd(0.6, 1), delay: rnd(0, 0.6), step: (s, u) => { const p = at(); if (!p) return null;
          return [p.x + Math.cos(th) * d * (0.4 + u), p.y + Math.sin(th) * d * (0.4 + u) - size * 0.2 * u, p.z, size * 0.07, fade(u) * (0.6 + 0.4 * Math.sin(s.t * 9 + ph))]; } });
      }
    },
    update(dt) { if (L) for (const l of Object.values(L)) l.update(dt); },
    clear() { if (L) for (const l of Object.values(L)) l.clear(); }
  };
}

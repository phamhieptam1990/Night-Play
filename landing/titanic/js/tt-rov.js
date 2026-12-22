// ROV điều khiển: góc nhìn camera, vận tốc có quán tính (chậm, nặng), đèn pha (2 chùm SpotLight + nón sáng thể tích), kéo để nhìn, WASD/QE trên máy tính, không xuyên đáy bùn và thân dưới mũi.
const BEAM_V = 'varying vec3 vN; ' +
  'varying vec3 vV; ' +
  'varying float vT; ' +
  'void main(){ vT = position.z / -62.0; ' +
  'vec4 mv = modelViewMatrix * vec4(position, 1.0); ' +
  'vN = normalize(normalMatrix * normal); ' +
  'vV = -mv.xyz; ' +
  'gl_Position = projectionMatrix * mv; ' +
  '}';
const BEAM_F = 'varying vec3 vN; ' +
  'varying vec3 vV; ' +
  'varying float vT; ' +
  'uniform float uI; ' +
  'void main(){ float e = abs(dot(normalize(vN), normalize(vV))); ' +
  'float a = 0.055 * (0.35 + 0.65 * e) * pow(max(0.0, 1.0 - vT), 2.0) * smoothstep(0.03, 0.22, vT) * uI; ' +
  'gl_FragColor = vec4(vec3(0.82, 0.93, 1.0) * a, a); ' +
  '}';
export function createRov(THREE, { cam, canvas, world, reduce }) {
  const R = { pos: new THREE.Vector3(215, 34, 58), vel: new THREE.Vector3(), yaw: 0, pitch: 0, ax: 0, ay: 0, up: 0, boost: false, lamps: true, manual: true }, keys = new Set(), ptr = new Map();
  const rig = new THREE.Group(), beams = [], uni = { uI: { value: 1 } };
  const bmat = new THREE.ShaderMaterial({ uniforms: uni, vertexShader: BEAM_V, fragmentShader: BEAM_F, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide, fog: false });
  const spots = [-0.62, 0.62].map((x) => {
    const s = new THREE.SpotLight('#eaf4ff', 300, 300, 0.5, 0.6, 1.0); s.position.set(x, -0.42, -0.2); s.target.position.set(x * 0.2, -0.1, -20); rig.add(s, s.target);
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 62 * Math.tan(0.4), 62, 22, 1, true).rotateX(-Math.PI / 2).translate(0, 0, -31), bmat); cone.position.copy(s.position);
      cone.renderOrder = 5; rig.add(cone); beams.push(cone); return s;
  });
  const fill = new THREE.PointLight('#bcd8ff', 40, 60, 1.2); fill.position.set(0, 0, 0.2); rig.add(fill);
  cam.rotation.order = 'YXZ';
  const apply = () => { cam.position.copy(R.pos); cam.rotation.set(R.pitch, -R.yaw - Math.PI / 2, 0); };
  const toLocal = (p, host, out) => host.worldToLocal(out.copy(p));
  const tmp = new THREE.Vector3(), dir = new THREE.Vector3();
  function push() {                                                              // đẩy ra khỏi khối đặc (ROV có bán kính 1,2 m)
    if (R.pos.y < 1.1) { R.pos.y = 1.1; if (R.vel.y < 0) R.vel.y = 0; }
    for (const s of world.solids) {
      const p = toLocal(R.pos, s.host, tmp); const g = 1.3; let best = 1e9, ax = -1, sgn = 1;
      for (let a = 0; a < 3; a++) { if (p.getComponent(a) <= s.min[a] - g || p.getComponent(a) >= s.max[a] + g) { best = -1; break; }
        const d1 = p.getComponent(a) - (s.min[a] - g), d2 = s.max[a] + g - p.getComponent(a); if (Math.min(d1, d2) < best) { best = Math.min(d1, d2); ax = a; sgn = d1 < d2 ? -1 : 1; } }
      if (best >= 0) { p.setComponent(ax, sgn < 0 ? s.min[ax] - g : s.max[ax] + g); s.host.localToWorld(p); R.pos.copy(p); R.vel.multiplyScalar(0.5); }
    }
    R.pos.x = Math.max(-1100, Math.min(420, R.pos.x)); R.pos.z = Math.max(-420, Math.min(420, R.pos.z)); R.pos.y = Math.min(R.pos.y, 160);
  }
  function step(dt, red) {
    if (R.manual) {
      const kx = (keys.has('d') ? 1 : 0) - (keys.has('a') ? 1 : 0), ky = (keys.has('w') ? 1 : 0) - (keys.has('s') ? 1 : 0),
        ku = (keys.has('e') || keys.has(' ') ? 1 : 0) - (keys.has('q') || keys.has('c') ? 1 : 0);
      if (keys.has('arrowleft')) R.yaw -= dt * 1.1; if (keys.has('arrowright')) R.yaw += dt * 1.1;
      let ax = R.ax + kx, ay = R.ay + ky; const l = Math.hypot(ax, ay); if (l > 1) { ax /= l; ay /= l; }
      const sp = (R.boost || keys.has('shift') ? 16 : 4.2) * (red ? 0.7 : 1), c = Math.cos(R.yaw), s = Math.sin(R.yaw), cp = Math.cos(R.pitch), sn = Math.sin(R.pitch);
      dir.set(c * cp * ay - s * ax, sn * ay + (R.up + ku) * 0.55, s * cp * ay + c * ax).multiplyScalar(sp);       // tiến theo hướng nhìn (cả lên/xuống), ngang theo trục, lên/xuống thẳng đứng
      R.vel.lerp(dir, 1 - Math.exp(-dt * (red ? 3 : 1.35)));
      R.pos.addScaledVector(R.vel, dt); push();
    }
    apply();
  }
  const look = (dx, dy) => { R.yaw += dx * 0.0042; R.pitch = Math.max(-1.35, Math.min(1.35, R.pitch - dy * 0.0042)); };
  const on = (n, f) => canvas.addEventListener(n, f, true), stop = (e) => { if (R.active) e.stopImmediatePropagation(); };
  on('pointerdown', (e) => { if (!R.active) return; stop(e); canvas.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); });
  on('pointermove', (e) => { const p = ptr.get(e.pointerId); if (!R.active || !p) return; stop(e); look(e.clientX - p[0], e.clientY - p[1]); p[0] = e.clientX; p[1] = e.clientY; });
  ['pointerup', 'pointercancel'].forEach((n) => on(n, (e) => { if (!R.active) return; stop(e); ptr.delete(e.pointerId); }));
  on('wheel', (e) => { if (R.active) { stop(e); e.preventDefault(); } });
  const KEYS = ['w', 'a', 's', 'd', 'q', 'e', 'c', ' ', 'shift', 'arrowleft', 'arrowright'];
  addEventListener('keydown', (e) => { if (!R.active || e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return; const k = e.key.toLowerCase();
    if (KEYS.includes(k)) { e.stopImmediatePropagation(); e.preventDefault(); keys.add(k); } }, true);
  addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase())); addEventListener('blur', () => keys.clear());
  const setLamps = (v) => { R.lamps = v; spots.forEach((s) => { s.visible = v; }); fill.visible = v; beams.forEach((b) => { b.visible = v; }); };
  return {
    state: R, rig, step, look, setLamps, apply,
    attach(scn) { scn.add(cam); cam.add(rig); R.active = true; },
    detach(scn) { R.active = false; keys.clear(); ptr.clear(); cam.remove(rig); scn.remove(cam); },
    axis(x, y) { R.ax = x; R.ay = y; }, vertical(v) { R.up = v; }, boost(v) { R.boost = v; },
    place(pos, look) { R.pos.copy(pos); dir.subVectors(look, pos); R.yaw = Math.atan2(dir.z, dir.x); R.pitch = Math.atan2(dir.y, Math.hypot(dir.x, dir.z)); R.vel.set(0, 0, 0); apply(); },
    beamIntensity(v) { uni.uI.value = v; spots.forEach((s) => { s.intensity = 300 * Math.min(1, v + 0.001); }); }
  };
}

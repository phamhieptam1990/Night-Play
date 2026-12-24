// Tiền cảnh ngoài tiêu cự lướt qua ống kính (cỏ, hoa, lá, dải mây) và hạt bay: phấn hoa/côn trùng ban ngày, đom đóm đêm, đèn làng xa.
import { OUT } from '../look/glsl.js';
import { WORLD, LAND } from './glsl.js';
import { NOISE } from '../look/glsl.js';
import { frontAtlas } from './textures.js';
import { rng } from './util.js';

const CAM = 10;
const VS = 'attribute float aCell; attribute float aFade; varying vec2 vUv; varying float vF; void main(){ vUv = vec2((uv.x + aCell) / 4., uv.y); vF = aFade;'
  + ' gl_Position = projectionMatrix * viewMatrix * instanceMatrix * vec4(position, 1.); }';
const FS = `uniform sampler2D uMap; uniform vec3 uTint; uniform float uA; varying vec2 vUv; varying float vF;
void main(){ vec4 t = texture2D(uMap, vUv); float a = t.a * vF * uA; if (a < .01) discard; gl_FragColor = vec4(t.rgb * uTint, a); ${OUT} }`;
export function createFront(THREE, scene, camera, U, quality, houses) {
  const N = quality.mobile ? 9 : 14, r = rng(3);
  const g = new THREE.PlaneGeometry(1, 1), cell = new THREE.InstancedBufferAttribute(new Float32Array(N), 1), fade = new THREE.InstancedBufferAttribute(new Float32Array(N), 1);
  g.setAttribute('aCell', cell); g.setAttribute('aFade', fade);
  const mat = new THREE.ShaderMaterial({ uniforms: { uMap: { value: frontAtlas(THREE) }, uTint: { value: new THREE.Color(1, 1, 1) }, uA: { value: 1 } }, vertexShader: VS, fragmentShader: FS,
    transparent: true, depthWrite: false, depthTest: false });
  const mesh = new THREE.InstancedMesh(g, mat, N); mesh.frustumCulled = false; mesh.renderOrder = 20; mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(mesh);
  const items = Array.from({ length: N }, (_, i) => ({ i, z: r(-12, CAM - 0.5), side: i % 2 ? 1 : -1, u: r(), v: r(), s: r(0.8, 1.3), rot: r(-0.4, 0.4) }));
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3();
  // hạt: N điểm trong hộp trước máy, trôi ngược lại theo tốc độ bay
  const M = quality.mobile ? 90 : 220, mp = new Float32Array(M * 3);
  for (let i = 0; i < M; i++) mp.set([r(-9, 9), r(-4, 3), r(-24, 8)], i * 3);
  const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.BufferAttribute(mp, 3));
  const dot = document.createElement('canvas'); dot.width = dot.height = 32;
  const dx = dot.getContext('2d'), gr = dx.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, '#fff'); gr.addColorStop(0.3, 'rgba(255,255,255,.6)'); gr.addColorStop(1,
    'rgba(255,255,255,0)'); dx.fillStyle = gr; dx.fillRect(0, 0, 32, 32);
  const motes = new THREE.Points(mg, new THREE.PointsMaterial({ map: new THREE.CanvasTexture(dot), size: 0.07, color: 0xffd890, transparent: true, depthWrite: false,
    blending: THREE.AdditiveBlending }));
  motes.frustumCulled = false; motes.renderOrder = 10; scene.add(motes);
  // đèn làng: một đốm mỗi nhà (dùng chung vị trí nhà), chỉ ban đêm
  const lg = new THREE.InstancedBufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0], 3));
  lg.setAttribute('aBase', houses.geometry.getAttribute('aBase'));
  const lamps = new THREE.Points(lg, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec4 aBase; varying float vA; uniform float uVillage; ${NOISE}${WORLD}${LAND}
void main(){ vec2 w = btTile(aBase.xy, 300., 125.), l = btToLocal(w); vec4 mv = viewMatrix * vec4(l.x, -uAlt + btLand(w) - btDrop(l) + .9, l.y, 1.);
  vA = step(.35, aBase.w) * uVillage * (1. - btWater(w)) * step(3.5, btRiverDist(w) + (1. - uRiver) * 9.) * (.8 + .2 * sin(uBtTime * 2. + aBase.w * 80.)) * (1. - smoothstep(330., 480., -mv.z));
  gl_PointSize = vA > 0. ? clamp(420. / -mv.z, 2.5, 16.) : 0.; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying float vA; void main(){ float d = length(gl_PointCoord - .5); float a = smoothstep(.5, .0, d); gl_FragColor = vec4(vec3(2.6, 1.5, .52) * a * a * vA, a * vA); ${OUT} }` }));
  lg.instanceCount = houses.geometry.instanceCount; lamps.frustumCulled = false; lamps.renderOrder = 3; scene.add(lamps);
  let kinds = [0, 2], speed = 6, night = false, alt = 3, still = false, moteA = 1, shown = true;
  return {
    show(on) { shown = on; mesh.visible = on; motes.visible = on && moteA > 0; },
    set(prm, isNight) {
      night = isNight; alt = prm.alt; speed = prm.speed;
      kinds = alt < 6 ? [0, 0, 2] : alt < 20 ? [1] : [3];
      const sun = prm.sun;
      if (alt < 20) mat.uniforms.uTint.value.setScalar(night ? 0.06 : 0.55);
      else mat.uniforms.uTint.value.setRGB(sun[0] / 255, sun[1] / 255, sun[2] / 255, THREE.SRGBColorSpace).multiplyScalar(night ? 0.12 : 0.9);
      mat.uniforms.uA.value = alt > 80 ? 0.22 : alt < 20 ? 0.95 : 0.38;
      moteA = alt < 16 ? 1 : 0; motes.visible = shown && moteA > 0;
      motes.material.color.set(night ? 0xd8ff6a : 0xffd890); motes.material.size = night ? 0.13 : 0.055; motes.material.opacity = night ? 0.95 : 0.7;
      lamps.visible = night && prm.village > 0.05 && alt < 80;
      for (const it of items) cell.array[it.i] = kinds[it.i % kinds.length]; cell.needsUpdate = true;
    },
    update(dt, t, stillNow) {
      still = stillNow;
      const v = still ? 0 : speed, aspect = camera.aspect, tan = Math.tan((camera.fov * Math.PI) / 360);
      for (const it of items) {
        it.z += v * dt * 1.1;
        if (it.z > CAM - 0.6) { it.z = -14 - Math.random() * 6; it.u = Math.random(); it.v = Math.random(); it.side = -it.side; it.s = 0.8 + Math.random() * 0.5; }
        const d = CAM - it.z, hh = tan * d, hw = hh * aspect, k = cell.array[it.i];
        let x, y, sx, sy;
        if (k === 0 || k === 2) { x = it.side * hw * (0.5 + it.u * 0.7); y = -hh * (0.92 + it.v * 0.25) - 0.1; sx = sy = (k === 2 ? 0.9 : 1.5) * it.s; }
        else if (k === 1) { x = it.side * (hw * 0.85 + 0.4 + it.u * 1.2); y = hh * (it.v * 1.6 - 1); sx = sy = 1.6 * it.s; }
        else { x = it.side * hw * (1.05 + it.u * 0.6); y = hh * (it.v * 1.5 - 0.95); sx = Math.min(4.2, hw * 1.3) * it.s; sy = sx * 0.45; }
        fade.array[it.i] = Math.min(1, (it.z + 14) / 5) * Math.min(1, (CAM - it.z) / 1.6);
        q.setFromEuler(e.set(0, 0, it.rot + (k < 3 ? Math.sin(t * 1.7 + it.u * 9) * 0.06 : 0)));
        mesh.setMatrixAt(it.i, m.compose(p.set(x, y, it.z), q, s.set(sx, sy, 1)));
      }
      mesh.instanceMatrix.needsUpdate = true; fade.needsUpdate = true;
      if (motes.visible) {
        for (let i = 0; i < M; i++) {
          const o = i * 3; mp[o + 2] += v * dt * 0.5; mp[o] += Math.sin(t * (still ? 0.1 : 1.3) + i) * dt * 0.35; mp[o + 1] += Math.cos(t * (still ? 0.1 : 1.1) + i * 1.7) * dt * 0.25;
          if (mp[o + 2] > 8.5) mp[o + 2] -= 32;
        }
        mg.attributes.position.needsUpdate = true;
      }
    }
  };
}

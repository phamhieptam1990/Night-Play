// Hậu kỳ gộp: cảnh -> render target HalfFloat (MSAA từ bậc Vừa) -> [bloom nửa độ phân giải, chỉ bậc Cao+] -> MỘT pass ACES/LUT/vignette/hạt/quang sai.
import * as THREE from 'three';
import { VERT, BRIGHT, BLUR, COMPOSE } from './shaders/vt-post-glsl.js';
import { cfg, onQuality } from './vt-quality.js';

// LUT theo cảnh: shadow/high = tint nhân; exp = phơi sáng; sat; con; vig
export const GRADES = {
  neutral: { shadow: [0.95, 0.97, 1.04], high: [1.03, 1.0, 0.97], exp: 1.15, sat: 1.08, con: 1.08, vig: 0.42 },
  system: { shadow: [0.9, 0.98, 1.1], high: [1.07, 1.0, 0.91], exp: 1.12, sat: 1.08, con: 1.0, vig: 0.46 }, // tông phim: tối ngả xanh, sáng ngả ấm
  intro: { shadow: [0.9, 0.95, 1.08], high: [1.06, 1.0, 0.94], exp: 1.2, sat: 1.1, con: 1.0, vig: 0.5 },
  'sao-hoa': { shadow: [1.0, 0.88, 0.8], high: [1.12, 1.0, 0.84], exp: 1.2, sat: 1.12, con: 1.12, vig: 0.46 },
  'sao-hai-vuong': { shadow: [0.8, 0.92, 1.16], high: [0.92, 1.0, 1.1], exp: 1.15, sat: 1.1, con: 1.1, vig: 0.46 },
  'sao-thien-vuong': { shadow: [0.86, 1.0, 1.1], high: [0.95, 1.04, 1.06], exp: 1.15, sat: 1.05, con: 1.08, vig: 0.44 },
  'sao-kim': { shadow: [1.05, 0.95, 0.78], high: [1.12, 1.04, 0.82], exp: 1.18, sat: 1.1, con: 1.1, vig: 0.46 },
  'mat-troi': { shadow: [1.0, 0.9, 0.8], high: [1.08, 1.0, 0.9], exp: 0.95, sat: 1.12, con: 1.0, vig: 0.4 },
};
const tri = new THREE.BufferGeometry();
tri.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
tri.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2));
const mk = (frag, uniforms) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false, toneMapped: false });

const still = matchMedia('(prefers-reduced-motion: reduce)').matches; // giảm chuyển động: hạt phim đứng yên

export function createPost(renderer) {
  const fsScene = new THREE.Scene(), fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(tri, null); quad.frustumCulled = false; fsScene.add(quad);
  const opt = (s) => ({ type: THREE.HalfFloatType, depthBuffer: false, samples: 0, ...s });
  let main = null, A, B, C, D, size = { w: 2, h: 2 };
  const U = { tMap: { value: null }, tBloom: { value: null }, tWide: { value: null }, uBloom: { value: 0 }, uTime: { value: 0 }, uGrain: { value: 1 }, uCA: { value: 1 },
    uVig: { value: 0.42 }, uExp: { value: 1.15 }, uSat: { value: 1.08 }, uCon: { value: 1.08 }, uFade: { value: 1 }, uShadow: { value: new THREE.Vector3(1, 1, 1) },
    uHigh: { value: new THREE.Vector3(1, 1, 1) }, uRes: { value: new THREE.Vector2(2, 2) } };
  const mCompose = mk(COMPOSE, U), mBright = mk(BRIGHT, { tMap: { value: null }, uThr: { value: 1.0 } }), mBlur = mk(BLUR, { tMap: { value: null }, uDir: { value: new THREE.Vector2() } });
  const cur = { shadow: new THREE.Vector3(1, 1, 1), high: new THREE.Vector3(1, 1, 1), exp: 1.15, sat: 1.08, con: 1.08, vig: 0.42 };
  let tgt = GRADES.neutral, snap = true, bloomAmt = 0.55, fade = 1;

  function alloc() {
    const q = cfg(), pr = renderer.getPixelRatio(), w = Math.max(2, Math.floor(size.w * pr)), h = Math.max(2, Math.floor(size.h * pr));
    if (main) { main.dispose(); A && A.dispose(); B && B.dispose(); C && C.dispose(); D && D.dispose(); }
    main = new THREE.WebGLRenderTarget(w, h, opt({ depthBuffer: true, samples: q.msaa }));
    U.uRes.value.set(w, h);
    if (q.bloom) {
      const hw = Math.max(2, w >> 1), hh = Math.max(2, h >> 1), qw = Math.max(2, w >> 2), qh = Math.max(2, h >> 2);
      A = new THREE.WebGLRenderTarget(hw, hh, opt()); B = new THREE.WebGLRenderTarget(hw, hh, opt());
      C = new THREE.WebGLRenderTarget(qw, qh, opt()); D = new THREE.WebGLRenderTarget(qw, qh, opt());
    } else A = B = C = D = null;
    // lọc tuyến tính cho mọi RT để làm mờ mượt
    [main, A, B, C, D].forEach(t => { if (t) { t.texture.minFilter = t.texture.magFilter = THREE.LinearFilter; } });
  }
  function pass(mat, target) { quad.material = mat; renderer.setRenderTarget(target); renderer.render(fsScene, fsCam); }
  function blur(src, tmp, dst, w, h) {
    mBlur.uniforms.tMap.value = src.texture; mBlur.uniforms.uDir.value.set(1 / w, 0); pass(mBlur, tmp);
    mBlur.uniforms.tMap.value = tmp.texture; mBlur.uniforms.uDir.value.set(0, 1 / h); pass(mBlur, dst);
  }
  function setSize(w, h) { size = { w, h }; alloc(); }
  onQuality(() => alloc());

  function render(scene, camera, overlay, t, dt) {
    if (!main) alloc();
    const q = cfg(); renderer.setRenderTarget(main); renderer.autoClear = true; renderer.clear();
    renderer.render(scene, camera);
    if (overlay) { renderer.autoClear = false; renderer.render(overlay.scene, overlay.camera); renderer.autoClear = true; }
    let useBloom = 0;
    if (q.bloom && A) {
      mBright.uniforms.tMap.value = main.texture; pass(mBright, A);
      blur(A, B, A, A.width, A.height);
      mBlur.uniforms.tMap.value = A.texture; mBlur.uniforms.uDir.value.set(0, 0); pass(mBlur, C); // thu nhỏ về 1/4 (uDir=0 là phép sao chép)
      blur(C, D, C, C.width, C.height); blur(C, D, C, C.width, C.height);
      U.tBloom.value = A.texture; U.tWide.value = C.texture; useBloom = bloomAmt;
    }
    const k = snap ? 1 : Math.min(1, dt * 2.2); snap = false;
    cur.shadow.lerp(new THREE.Vector3(...tgt.shadow), k); cur.high.lerp(new THREE.Vector3(...tgt.high), k);
    ['exp', 'sat', 'con', 'vig'].forEach(p => { cur[p] += (tgt[p] - cur[p]) * k; });
    U.tMap.value = main.texture; U.uBloom.value = useBloom; U.uTime.value = still ? 0 : t; U.uGrain.value = q.grain; U.uCA.value = q.ca;
    U.uVig.value = cur.vig; U.uExp.value = cur.exp; U.uSat.value = cur.sat; U.uCon.value = cur.con; U.uShadow.value.copy(cur.shadow); U.uHigh.value.copy(cur.high); U.uFade.value = fade;
    pass(mCompose, null);
  }
  return { render, setSize, grade: (name, now) => { tgt = GRADES[name] || GRADES.neutral; if (now) snap = true; },
    setBloom: v => { bloomAmt = v; }, setFade: v => { fade = v; }, get target() { return main; }, dbg: () => ({ A, C, U, bloomAmt }) };
}

// Nạp mô hình tôm càng xanh (BlueMesh, CC BY 4.0), đánh số bộ phận cho từng đỉnh, gắn vật liệu.
import * as THREE from '/vu-tru/lib/three.module.min.js';
import { GLTFLoader } from './lib/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './lib/libs/meshopt_decoder.module.js';
import { patch } from './shared.js';
import { ganXet, VS_HEAD, VS_MAIN, FS_HEAD, FS_MAIN } from './benh-to.js';

export const PARTS = ['', 'chuy', 'rau', 'cang', 'chan-bo', 'chan-boi', 'duoi', 'mat', 'giap'];
const P = Object.fromEntries(PARTS.map((n, i) => [n, i]));
const MODEL_URL = new URL('../../models/tom-cang-xanh.glb', import.meta.url).href;
export const boneNo = (b) => { const m = /_0(\d+)$/.exec(b.name); return m ? +m[1] : -1; };

function partOfBone(n) {
  if (n >= 8 && n <= 35) return P.rau;
  if (n >= 94 && n <= 97) return P.rau;
  if (n >= 4 && n <= 7) return P.mat;
  if (n === 92 || n === 93) return P.mat;
  if (n === 3 || n === 91) return P.chuy;
  if ((n >= 36 && n <= 48) || n === 98 || n === 99) return P.cang;
  if ((n >= 49 && n <= 76) || (n >= 100 && n <= 105)) return P['chan-bo'];
  if ((n >= 83 && n <= 90) || n === 106 || n === 107) return P.duoi;
  return P.giap;
}

// nhip(): nhường luồng giữa chừng (nap.js) để việc tính trên đỉnh không chặn khung hình
export async function loadShrimp(fade, uniforms, nhip = async () => {}) {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const gltf = await loader.loadAsync(MODEL_URL);
  const root = gltf.scene, meshes = [], pleo = [];
  root.updateMatrixWorld(true);
  const v = new THREE.Vector3();
  root.traverse((o) => { if (o.isSkinnedMesh) meshes.push(o); });
  const src = meshes[0].material;
  if (src.map) src.map.anisotropy = 4;

  const worlds = [];
  for (const m of meshes) {
    m.layers.enable(1);
    const g = m.geometry, pos = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight;
    const box = new THREE.Box3();
    const world = new Float32Array(pos.count * 3);
    worlds.push(world);
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i); m.applyBoneTransform(i, v); v.applyMatrix4(m.matrixWorld);
      world.set([v.x, v.y, v.z], i * 3); box.expandByPoint(v);
      if ((i & 511) === 511) await nhip();
    }
    const size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
    const isPleo = c.z > -6.5 && c.y < -9.15 && size.z < 0.4 && size.y < 0.45;   // 5 đôi chân bơi dưới bụng
    const part = new Float32Array(pos.count);
    for (let i = 0; i < pos.count; i++) {
      let best = 0, bi = 0;
      for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k); if (w > best) { best = w; bi = si.getComponent(i, k); } }
      let id = partOfBone(boneNo(m.skeleton.bones[bi]));
      const y = world[i * 3 + 1], z = world[i * 3 + 2];
      if (isPleo) id = P['chan-boi'];
      else if (id === P.giap && z < -7.3 && y > -8.8) id = P.chuy;
      else if (id === P.giap && z > -5.75) id = P.duoi;
      if (size.x < 0.05) id = P.chuy;                 // lưới răng cưa trên chuỳ
      if (size.x < 0.25 && size.y < 0.15 && c.y > -8.8 && c.z > -7.2) id = P.mat;
      part[i] = id;
      if ((i & 2047) === 2047) await nhip();
    }
    await nhip();
    g.setAttribute('aPart', new THREE.BufferAttribute(part, 1));
    const opt = { part: true, key: 'sk', uniforms: { ...uniforms } };
    if (isPleo) {
      // chân bơi không có xương riêng: quay quanh bản lề mép trên ngay trong shader (trước phép biến đổi xương)
      let top = -1e9, bot = 1e9, iTop = 0, iBot = 0;
      for (let i = 0; i < pos.count; i++) { const y = world[i * 3 + 1]; if (y > top) { top = y; iTop = i; } if (y < bot) { bot = y; iBot = i; } }
      const a = new THREE.Vector3().fromBufferAttribute(pos, iTop), b = new THREE.Vector3().fromBufferAttribute(pos, iBot);
      const i0 = si.getX(iTop);
      const full = new THREE.Matrix4().multiplyMatrices(m.matrixWorld, m.bindMatrixInverse)
        .multiply(m.skeleton.bones[i0].matrixWorld).multiply(m.skeleton.boneInverses[i0]).multiply(m.bindMatrix);
      const inv = new THREE.Matrix3().setFromMatrix4(full).invert();
      const u = {
        uPh: { value: 0 }, uBeat: { value: 0 }, uAmp: { value: 1 }, uHinge: { value: a },
        uAxis: { value: new THREE.Vector3(1, 0, 0).applyMatrix3(inv).normalize() }, uLen: { value: a.distanceTo(b) },
      };
      Object.assign(opt.uniforms, u);
      opt.key = 'pl';
      opt.vsHead = 'uniform float uBeat, uPh, uAmp, uLen; uniform vec3 uHinge, uAxis;\n';
      opt.vsMain = `{ vec3 r = transformed - uHinge; float k = clamp(length(r)/uLen, 0., 1.);
        float a = (sin(uBeat - uPh)*.55 + .1) * uAmp * (.35 + .65*k);
        transformed = uHinge + r*cos(a) + cross(uAxis,r)*sin(a) + uAxis*dot(uAxis,r)*(1.-cos(a)); }`;
      pleo.push({ u, z: c.z });
    }
    // càng ngả lam rõ, thân ngả xanh rêu như tôm đực ngoài đồng
    opt.fsMain = `{ vec2 vPartUv = vMapUv; float blue = smoothstep(-.005,.03, gl_FragColor.b - gl_FragColor.r);
      float spot = vn(vPartUv*38.)*.6 + vn(vPartUv*130.)*.4;
      float claw = step(2.5, vPart) * step(vPart, 3.5);
      vec3 body = mix(vec3(.61,.79,.61), vec3(.52,.84,1.08), blue);
      gl_FragColor.rgb *= mix(body, mix(vec3(.78,1.00,.96), vec3(.40,1.00,2.20), blue), claw) * (.68 + .64*spot);
      /* đèn riêng cho tôm lớn (uSang = 1; trang Bệnh dùng 0.55, giữ nguyên công thức soi): chính ấm trên trái, hắt bụng, viền lưng và càng */
      vec3 alb = diffuseColor.rgb * mix(body, vec3(.55,.95,1.7), claw * (.45 + .55*blue));
      vec3 nw = normalize((vec4(normal,0.) * viewMatrix).xyz);
      float mep = pow(1. - clamp(abs(dot(normal, normalize(vViewPosition))),0.,1.), 2.2);
      float lon = step(.8, uSang), chan = step(3.5, vPart) * step(vPart, 4.5);
      /* tôm trang chủ: thân ô liu ngả xanh có vân đậm nhạt, càng xanh cô ban, chân vàng cam nhẹ; đèn khuếch tán dịu để không bạc màu */
      vec3 sac = mix(mix(vec3(.66,.90,.86), vec3(1.30,.98,.62), chan), vec3(.40,.70,1.55), claw) * (.62 + .76*spot);
      alb *= mix(vec3(1.), sac, lon); gl_FragColor.rgb *= mix(vec3(1.), sac, lon);
      gl_FragColor.rgb += uSang * alb * (mix(vec3(1.55,1.30,.92), vec3(1.20,1.02,.74), lon) * max(dot(nw, normalize(vec3(-.5,.70,.52))),0.)
        + vec3(.55,.68,.70) * clamp(.35 - nw.y,0.,1.) * mix(1., .75, lon) + vec3(mix(.30, .24, lon)));
      gl_FragColor.rgb += uSang * mep * (vec3(.62,.78,.86) * smoothstep(-.1,.75,nw.y) + claw * vec3(.05,.34,.95));
      float xam = dot(gl_FragColor.rgb, vec3(.2126,.7152,.0722));
      gl_FragColor.rgb = max(mix(vec3(xam), gl_FragColor.rgb, 1. + .28*lon), 0.); }
      ${FS_MAIN}`;
    opt.vsHead = VS_HEAD + (opt.vsHead || '');
    opt.vsMain = VS_MAIN + (opt.vsMain || '');
    opt.fsHead = 'uniform float uSang;\n' + FS_HEAD;
    const mat = new THREE.MeshStandardMaterial({
      map: src.map, normalMap: src.normalMap, roughnessMap: src.roughnessMap, metalnessMap: src.metalnessMap,
      roughness: 0.40, metalness: 0.20, side: THREE.DoubleSide, envMapIntensity: 1.5,
    });
    mat.normalScale.copy(src.normalScale).multiplyScalar(1.2);
    m.material = patch(mat, fade, opt);
    m.frustumCulled = false;
  }
  src.dispose();
  // toạ độ thân (đuôi..đầu, bụng..lưng) cho phần tô dấu hiệu bệnh
  ganXet(meshes, worlds).forEach((a, i) => meshes[i].geometry.setAttribute('aXet', new THREE.BufferAttribute(a, 2)));
  // vỏ lột: bản sao trong mờ dùng chung lưới và bộ xương, lệch dần khỏi thân
  const shellFade = { value: 0 }, shellOff = { value: new THREE.Vector3() };
  const shellMat = (opt) => patch(new THREE.MeshStandardMaterial({ transparent: true }), shellFade, opt);
  const plain = shellMat({ key: 'shell', shell: true, uniforms: { uOff: shellOff }, vsHead: 'uniform vec3 uOff;\n', vsPost: 'mvPosition.xyz += uOff; gl_Position = projectionMatrix * mvPosition;' });
  const shells = meshes.map((m) => {
    const s = new THREE.SkinnedMesh(m.geometry, plain);
    s.position.copy(m.position); s.quaternion.copy(m.quaternion); s.scale.copy(m.scale);
    m.parent.add(s);
    s.bind(m.skeleton, m.bindMatrix);
    s.frustumCulled = false; s.visible = false; s.renderOrder = 3;
    return s;
  });
  pleo.sort((a, b) => a.z - b.z).forEach((p, i) => (p.u.uPh.value = i * 0.85));
  return { root, meshes, pleo, shells, shellFade, shellOff, clip: gltf.animations[0] };
}

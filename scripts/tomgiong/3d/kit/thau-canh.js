// Thau nhựa trắng khuấy nước, nhìn từ trên hơi nghiêng: con khoẻ bám mép ngược dòng, con yếu bị cuốn vào giữa.
// Mọi chuyển động tính theo t và lặp đúng chu kỳ T giây (video lặp không giật).
import * as THREE from '/vu-tru/lib/three.module.min.js';
import { rng, smooth, lerp } from '/tomgionghuyhoang/js/tom3d/shared.js';
import { plGeo } from '/tomgionghuyhoang/js/tom3d/critter.js';
import { plGeoK } from './pl-geo.js';

export const T = 9;
const TAU = Math.PI * 2, WATER = 0.42;
/** lực khuấy 0,08..1: đang xoáy lúc đầu, lặng dần, khuấy lại ở cuối vòng */
const stir = (t) => 0.08 + 0.92 * Math.max(1 - smooth(1.6, 6.2, t), smooth(7.5, 8.9, t));
const STEPS = 900, turn = [0];
for (let i = 1; i <= STEPS; i++) turn.push(turn[i - 1] + stir(((i - 0.5) / STEPS) * T));
/** góc nước đã quay: đúng 2 vòng mỗi chu kỳ */
const phi = (t) => { const k = (t / T) * STEPS, i = Math.min(STEPS - 1, Math.floor(k)); return (lerp(turn[i], turn[i + 1], k - i) / turn[STEPS]) * TAU * 2; };

const NOISE = `
  float h(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
  float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
`;
const U = { uPhi: { value: 0 }, uS: { value: 1 }, uXoay: { value: 0 }, uChieu: { value: 1 }, uLoop: { value: new THREE.Vector2(1, 0) } };
const VS = 'varying vec3 vP, vN, vV; void main(){ vP = position; vN = normal; vec4 w = modelMatrix*vec4(position,1.); vV = cameraPosition - w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }';

export function bowl() {
  // [bán kính, cao]: đáy, góc bo, vách loe, vành cuộn
  const pts = [[0.001, 0], [1.42, 0], [1.6, 0.03], [1.71, 0.12], [1.9, 0.6], [2.0, 0.84], [2.06, 0.9], [2.17, 0.91], [2.23, 0.86], [2.2, 0.76], [2.04, 0.66], [1.82, 0.1], [1.6, -0.08], [0.001, -0.08]]
    .map(([x, y]) => new THREE.Vector2(x, y));
  return new THREE.Mesh(new THREE.LatheGeometry(pts, 180), new THREE.ShaderMaterial({
    uniforms: U, side: THREE.DoubleSide, vertexShader: VS,
    fragmentShader: NOISE + `uniform float uPhi, uS; uniform vec2 uLoop; varying vec3 vP, vN, vV;
      void main(){ vec3 n = normalize(vN), v = normalize(vV); if (dot(n,v) < 0.) n = -n;
        vec3 l = normalize(vec3(-.55,.78,.3));
        float r = length(vP.xz), dif = max(dot(n,l),0.);
        vec3 c = vec3(.66,.70,.74) + vec3(.22,.20,.17)*dif + vec3(.03,.04,.06)*n.y;
        c *= 1. - .13*exp(-pow((r-1.66)*7.,2.)) * step(vP.y,.3);         // tối nhẹ ở góc thau
        float wet = step(vP.y, ${WATER}) * step(r, 1.98);
        if (wet > 0.) {
          c *= vec3(.93,.975,.99);
          // vân nắng dưới đáy, xoay theo nước
          float a = -uPhi*.5, cs = cos(a), sn = sin(a);
          vec2 q = mat2(cs,-sn,sn,cs)*vP.xz*2.3;
          float ca = 1. - clamp(abs(vn(q + uLoop*1.1) - vn(q*1.37 - uLoop*.9 + 7.1))*3.4, 0., 1.);
          c += vec3(.09,.09,.07) * pow(ca, 4.);
        }
        c += vec3(1.) * pow(max(dot(n, normalize(l+v)),0.), 40.)*.22*(1.-wet*.6);
        c = mix(c, c*.86, exp(-abs(vP.y-${WATER})*60.) * step(r, 1.95));   // ngấn nước
        gl_FragColor = vec4(c, 1.); }`,
  }));
}

export function water() {
  const m = new THREE.Mesh(new THREE.CircleGeometry(1.83, 160).rotateX(-Math.PI / 2).translate(0, WATER, 0), new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, vertexShader: VS,
    fragmentShader: NOISE + `uniform float uPhi, uS, uXoay, uChieu; uniform vec2 uLoop; varying vec3 vP;
      void main(){ vec2 q = vP.xz; float r = length(q), a = atan(q.y, q.x);
        // vệt xoáy: nhiễu kéo dài theo vòng tròn, xoắn dần vào giữa (góc lấy trên vòng nên không có mối nối)
        float b = a + uChieu*uPhi + r*1.9;
        vec2 ring = vec2(cos(b), sin(b));
        float n1 = vn(ring*3.1 + vec2(r*7.5, 0.) + uLoop*.35), n2 = vn(ring*5.7 + vec2(0., r*12.) - uLoop*.5);
        float streak = smoothstep(.62,.86,n1*.62+n2*.38), shade = smoothstep(.42,.18,n1*.55+n2*.45);
        float edge = smoothstep(1.83,1.7,r), mid = smoothstep(.08,.45,r);
        vec3 c = vec3(.62,.78,.86); float al = .09;
        c = mix(c, vec3(.36,.52,.62), shade*uS*mid); al += shade*.34*uS*mid;
        c = mix(c, vec3(1.), streak*(.3+.7*uS)); al += streak*(.12+.36*uS)*mid;
        // lõm xoáy ở giữa và gợn vòng
        float dimple = exp(-r*r*5.5)*uS;
        c = mix(c, vec3(.28,.45,.56), dimple); al += dimple*.26;
        float rip = sin(r*15. - uPhi*3. + vn(ring*2.+uLoop)*3.);
        c = mix(c, vec3(1.), max(rip,0.)*.3*(1.-uS)); al += pow(max(rip,0.),6.)*.09*(1.-uS*.7);
        float glint = exp(-length((q - vec2(-.75,-.85))*vec2(1.3,2.4))*3.) * (.6 + .4*vn(q*9. + uLoop*2.));
        c = mix(c, vec3(1.), glint); al += glint*.4;
        al += exp(-abs(r-1.8)*40.)*.3; c = mix(c, vec3(1.), exp(-abs(r-1.8)*40.));
        // ba đường xoáy rõ, cuộn dần vào tâm (chỉ khi uXoay > 0); xoay đúng theo nước nên video lặp liền
        float arm = smoothstep(.55, 1., sin(3.*(a + uChieu*uPhi + r*2.7))) * smoothstep(.18,.6,r) * smoothstep(1.78,1.5,r) * uXoay * (.72 + .28*uS);
        float lom = smoothstep(.55, 1., sin(3.*(a + uChieu*uPhi + r*2.7) - 1.3)) * smoothstep(.18,.6,r) * smoothstep(1.78,1.5,r) * uXoay * (.72 + .28*uS);
        c = mix(c, vec3(.2,.45,.62), lom*.8); al += lom*.3;
        c = mix(c, vec3(1.), arm); al += arm*.55;
        gl_FragColor = vec4(c, al*edge + exp(-abs(r-1.8)*40.)*.3); }`,
  }));
  m.renderOrder = 5;
  return m;
}

// vật liệu tôm con: cùng cách cử động với phim, tần số là bội của chu kỳ
export function shrimpMat(tint, mix, alpha, shadow = false) {
  return new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uTint: { value: new THREE.Vector3(...tint) } }, side: THREE.DoubleSide, transparent: true, depthWrite: false,
    vertexShader: `attribute vec4 aCol; attribute vec3 aAnim; uniform float uT; varying vec4 vC; varying vec3 vN;
      void main(){ vec3 p = position; float id = float(gl_InstanceID), k = aAnim.x, ph = aAnim.y + id*1.7, w = aAnim.z;
        if (k > .5 && k < 1.5) { p.x += sin(uT*36. + ph)*w*.07; p.y += cos(uT*36. + ph)*w*.03; }
        else if (k > 1.5 && k < 2.5) p.z += cos(uT*7. + ph - w*2.)*w*.05;
        else if (k > 2.5) p.z += sin(uT*9. + id - w*2.)*w*w*.09;
        vec3 n = normal; p = (instanceMatrix*vec4(p,1.)).xyz; n = mat3(instanceMatrix)*n;
        vN = normalize(normalMatrix*n); vC = aCol; gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
    fragmentShader: shadow
      ? 'varying vec4 vC; varying vec3 vN; void main(){ gl_FragColor = vec4(.12,.2,.28, .14*smoothstep(.2,.6,vC.a)); }'
      : `uniform vec3 uTint; varying vec4 vC; varying vec3 vN;
      void main(){ float solid = step(.99, vC.a);
        vec3 c = mix(mix(vC.rgb, uTint, ${mix.toFixed(2)}), vC.rgb, solid) * (.8 + .3*max(normalize(vN).z, 0.));
        gl_FragColor = vec4(c, clamp(vC.a*${alpha.toFixed(2)}, 0., 1.)); }`,
  });
}

function school(to) {
  const r = rng(17), geo = plGeo(true), d = new THREE.Object3D();
  d.rotation.order = 'YXZ';
  const strong = Array.from({ length: 46 }, (_, i) => ({
    a: (i / 46) * TAU + r() * 0.12, r: i % 7 === 3 ? 0.85 + r() * 0.4 : 1.42 + r() * 0.24, y: 0.07 + r() * r() * 0.22,
    s: 0.21 + r() * 0.09, ph: r() * TAU, c: 1 + Math.floor(r() * 3), out: r() * 0.35 - 0.12,
  }));
  const weak = Array.from({ length: 5 }, (_, i) => ({ a: (i / 5) * TAU + r() * 0.7, far: 1.05 + r() * 0.35, near: 0.14 + r() * 0.34, late: r() * 0.9, y: 0.05 + r() * 0.08, s: 0.2 + r() * 0.05, ph: r() * TAU }));
  const make = (n, mat) => { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; return m; };
  const meshes = [make(46, shrimpMat([0.46, 0.27, 0.15], 0.8, 1.9)), make(5, shrimpMat([0.5, 0.45, 0.42], 0.9, 2.3)), make(46, shrimpMat([0, 0, 0], 0, 1, true)), make(5, shrimpMat([0, 0, 0], 0, 1, true))];
  meshes[2].renderOrder = 1; meshes[3].renderOrder = 1; meshes[0].renderOrder = 2; meshes[1].renderOrder = 2;
  const put = (k, i, x, y, z, yaw, roll, s) => {
    d.position.set(x, y, z); d.rotation.set(roll, yaw, 0); d.scale.setScalar(s * to); d.updateMatrix();
    meshes[k].setMatrixAt(i, d.matrix);
    d.position.set(x + 0.03 + y * 0.08, 0.006, z + 0.03 + y * 0.07); d.scale.set(s * to, s * to * 0.05, s * to); d.updateMatrix();
    meshes[k + 2].setMatrixAt(i, d.matrix);
  };
  return {
    meshes,
    update(t) {
      const s = stir(t), w = TAU / T;
      strong.forEach((it, i) => {
        // nước xoáy đẩy lùi một chút rồi bơi lên; nước lặng thì đàn tản nhẹ
        const calm = 1 - s;
        const a = it.a + 0.13 * s + Math.sin(w * it.c * t + it.ph) * (0.035 + 0.11 * calm);
        const rad = it.r - calm * (0.1 + it.out) + Math.sin(w * (it.c + 1) * t + it.ph * 2) * 0.035;
        const dart = Math.sin(w * 3 * t + it.ph * 3) * 0.3 * calm;
        // nước quay theo chiều góc tăng: đầu (+x riêng) hướng góc giảm, hơi chúi vào vách
        const yaw = Math.PI / 2 - a + 0.2 * s + dart + Math.sin(w * 14 * t + it.ph) * 0.07;
        put(0, i, Math.cos(a) * rad, it.y, Math.sin(a) * rad, -yaw + Math.PI, 0, it.s);
      });
      weak.forEach((it, i) => {
        const pull = smooth(0.5 + it.late, 4.8 + it.late, t) * (1 - smooth(7.7, 8.95, t));
        const rad = lerp(it.far, it.near, pull), a = it.a + phi(t) + Math.sin(w * t + it.ph) * 0.1;
        // trôi theo dòng, mình xoay lờ đờ, hơi nghiêng
        const head = -(a + Math.PI / 2) + Math.sin(w * 2 * t + it.ph) * 0.9 + it.ph * 0.3;
        put(1, i, Math.cos(a) * rad, it.y, Math.sin(a) * rad, head, 0.7 + Math.sin(w * t + it.ph) * 0.25, it.s);
      });
      for (const m of meshes) { m.instanceMatrix.needsUpdate = true; m.material.uniforms.uT.value = w * t; }
    },
  };
}

/** thau nhìn thẳng xuống: 26 con khoẻ dàn đều hai vòng sát vành, đầu quay ngược chiều nước; 5 con yếu bị cuốn vô giữa */
function vanh(to) {
  const r = rng(9), geo = plGeoK({ day: true, lod: 1, gon: true }), d = new THREE.Object3D();
  d.rotation.order = 'YXZ';
  const khoe = Array.from({ length: 26 }, (_, i) => ({ a: (i / 26) * TAU, r: i % 2 ? 1.62 : 1.3, ph: r() * TAU, s: 0.25 + r() * 0.03 }));
  const yeu = Array.from({ length: 5 }, (_, i) => ({ a: (i / 5) * TAU + r() * 0.5, far: 1.0 + r() * 0.2, near: 0.2 + r() * 0.35, late: r() * 0.8, ph: r() * TAU, s: 0.25 }));
  const make = (n, mat, thu) => { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.renderOrder = thu; return m; };
  const than = () => shrimpMat([0.22, 0.34, 0.33], 0.82, 2.7), bong = () => shrimpMat([0, 0, 0], 0, 1, true);
  const meshes = [make(26, than(), 2), make(5, than(), 2), make(26, bong(), 1), make(5, bong(), 1)];
  const put = (k, i, a, rad, yaw, roll, s) => {
    const x = Math.cos(a) * rad, z = Math.sin(a) * rad;
    d.position.set(x, 0.3, z); d.rotation.set(roll, yaw, 0); d.scale.setScalar(s * to); d.updateMatrix(); meshes[k].setMatrixAt(i, d.matrix);
    d.position.set(x + 0.06, 0.006, z + 0.07); d.scale.set(s * to, s * to * 0.05, s * to); d.updateMatrix(); meshes[k + 2].setMatrixAt(i, d.matrix);
  };
  return {
    meshes,
    update(t) {
      const w = TAU / T, s = stir(t);
      // đầu +x, nước chạy theo chiều góc tăng: yaw = 90 độ - a là đầu chỉ ngược dòng
      khoe.forEach((it, i) => { const a = it.a + 0.05 * s + Math.sin(w * 2 * t + it.ph) * 0.035; put(0, i, a, it.r, Math.PI / 2 - a + Math.sin(w * 9 * t + it.ph) * 0.06, 1.35, it.s); });
      yeu.forEach((it, i) => {
        const pull = smooth(0.3 + it.late, 3.8 + it.late, t) * (1 - smooth(7.7, 8.95, t)), a = it.a + phi(t);
        put(1, i, a, lerp(it.far, it.near, pull), -a + it.ph + Math.sin(w * 2 * t + it.ph) * 0.8, 1.2, it.s);
      });
      for (const m of meshes) m.instanceMatrix.needsUpdate = true;
    },
  };
}

/** opt: el góc nhìn (rad), dist, xoay (độ đậm đường xoáy), to (cỡ tôm), nang (màu nắng nhuộm) */
export function makeThau(renderer, size, opt = {}) {
  U.uXoay.value = opt.xoay || 0; U.uChieu.value = opt.tren ? -1 : 1;
  renderer.setPixelRatio(1); renderer.setSize(size, size, false);
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene(), fish = opt.tren ? vanh(opt.to || 1) : school(opt.to || 1);
  scene.add(bowl(), water(), ...fish.meshes);
  const cam = new THREE.PerspectiveCamera(22, 1, 0.1, 60), el = opt.el || 1.12, dist = opt.dist || 14.5;
  cam.position.set(0, Math.sin(el) * dist, Math.cos(el) * dist).add(new THREE.Vector3(0, 0.3, 0));
  cam.lookAt(0, 0.3, 0); cam.updateMatrixWorld(true);
  return {
    render(t) {
      U.uS.value = stir(t); U.uPhi.value = phi(t);
      U.uLoop.value.set(Math.cos((t / T) * TAU), Math.sin((t / T) * TAU));
      fish.update(t);
      renderer.render(scene, cam);
    },
    /** hình chữ nhật bao đúng mép ngoài vành thau, theo tỉ lệ 0..1 của khung vẽ (hình chiếu của đường tròn là elip) */
    vanhThau() {
      let x0 = 1, y0 = 1, x1 = 0, y1 = 0;
      const p = new THREE.Vector3();
      for (let i = 0; i < 720; i++) {
        p.set(Math.cos((i / 720) * TAU) * 2.225, 0.86, Math.sin((i / 720) * TAU) * 2.225).project(cam);
        const x = (p.x + 1) / 2, y = (1 - p.y) / 2;
        x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      }
      return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
    },
    /** toạ độ % trên khung hình */
    point(x, y, z) { const p = new THREE.Vector3(x, y, z).project(cam); return [Math.round((p.x + 1) * 500) / 10, Math.round((1 - p.y) * 500) / 10]; },
  };
}

// Cảnh đứng ở nước nông cho loài chỉ có mô hình đứng (cò trắng, cò thìa): mặt nước che chân, sậy, bờ xa mờ.
// Đơn vị H = chiều cao con chim; mực nước = đáy con chim + stand.water * H. Con chim chỉ quay ít quanh hướng đẹp (stand.yaw), máy không chui xuống nước.
import * as THREE from '../../../kham-pha/engine/lib/three.module.min.js';
import { rng } from '../env/util.js';
import { leaf, treeline, texture } from './bt-cine-leaves.js';

const BOX = new THREE.Box3(), V = new THREE.Vector3(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S3 = new THREE.Vector3(), C = new THREE.Color();

const WATER = `varying vec3 vW; uniform float uT, uH; uniform vec3 uC;
float h(vec2 p){ return fract(sin(dot(p, vec2(17.1, 31.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
void main(){
  vec3 v = normalize(cameraPosition - vW); vec2 p = (vW.xz - uC.xz) / uH;
  float d = length(p), w = n(p * vec2(1.6, 5.) + vec2(uT * .25, uT * .5)) - .5 + (n(p * vec2(4., 13.) - uT * .6) - .5) * .5;
  float fres = pow(1. - clamp(v.y + w * .12, 0., 1.), 3.);
  vec3 col = mix(vec3(.07, .15, .14), vec3(.55, .7, .78), clamp(fres + w * .18, 0., 1.));
  // bóng chim loang trắng dưới chân, kéo dài về phía máy; vòng sóng quanh chân
  vec2 to = normalize(cameraPosition.xz - uC.xz), side = vec2(-to.y, to.x);
  float along = dot(p, to), across = dot(p, side) + w * .16;
  col = mix(col, vec3(.8, .84, .84), .38 * exp(-across * across * 22.) * smoothstep(-.1, .1, along) * smoothstep(1.3, .1, along) * (.7 + w));
  col += vec3(.16) * pow(max(sin(d * 30. - uT * 2.2), 0.), 8.) * exp(-d * 4.5);
  col += vec3(1., .93, .75) * smoothstep(.33, .5, w) * smoothstep(1., 6., d) * .35;
  col = mix(col, vec3(.6, .68, .64), smoothstep(5., 24., d));
  gl_FragColor = vec4(col, 1. - smoothstep(30., 40., d));
  #include <colorspace_fragment>
}`;

function build() {
  const group = new THREE.Group(), r = rng(53);
  const mat = new THREE.ShaderMaterial({ transparent: true, uniforms: { uT: { value: 0 }, uH: { value: 1 }, uC: { value: new THREE.Vector3() } },
    vertexShader: 'varying vec3 vW; void main(){ vW = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }', fragmentShader: WATER });
  const water = new THREE.Mesh(new THREE.CircleGeometry(40, 48).rotateX(-Math.PI / 2), mat); water.renderOrder = -6; group.add(water);
  // bờ xa: hai lớp rặng cây, lớp sau nhạt trong sương
  for (const [seed, rad, h, color, opacity, order] of [[11, 30, 6, 0x8aa3a0, 0.85, -8], [5, 24, 3, 0x4f6e5c, 0.95, -7]]) {
    const map = texture(treeline(seed, 0.3, false)); map.wrapS = THREE.RepeatWrapping; map.repeat.set(3, 1);
    const bank = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, h, 48, 1, true),
      new THREE.MeshBasicMaterial({ map, color, opacity, transparent: true, depthWrite: false, side: THREE.BackSide, fog: false, toneMapped: false }));
    bank.position.y = h * 0.42; bank.renderOrder = order; group.add(bank);
  }
  // sậy, cỏ nước thành khóm, ngoài vòng máy quay
  const geo = new THREE.PlaneGeometry(0.16, 1, 1, 4).translate(0, 0.5, 0), pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setZ(i, pos.getY(i) ** 2 * 0.25);
  const tufts = 46, per = 14, reeds = new THREE.InstancedMesh(geo,
    new THREE.MeshBasicMaterial({ map: texture(leaf()), alphaTest: 0.5, side: THREE.DoubleSide, fog: false, toneMapped: false }), tufts * per);
  for (let t = 0; t < tufts; t++) {
    const a = r(0, 6.283), far = t % 3, d = far ? r(9, 20) : r(5.5, 8), size = r(0.5, 1.15);
    for (let i = 0; i < per; i++) {
      Q.setFromEuler(E.set(r(-0.3, 0.3), r(0, 6.283), r(-0.35, 0.35), 'YXZ'));
      reeds.setMatrixAt(t * per + i, M.compose(V.set(Math.cos(a) * d + r(-0.5, 0.5), -0.05, Math.sin(a) * d + r(-0.5, 0.5)), Q, S3.set(size, size * r(0.6, 1.2), size)));
      reeds.setColorAt(t * per + i, C.set(['#4d6b2e', '#6f8a39', '#8f9c45', '#b3a45a'][(r() * 4) | 0]).lerp(new THREE.Color('#9aae9c'), far ? (d - 9) / 18 : 0));
    }
  }
  reeds.frustumCulled = false; group.add(reeds);
  return { group, mat };
}

export function createWade(scene) {
  let built = null, on = false, size = null;
  return {
    show() { built ||= build(); on = true; size = null; scene.add(built.group); built.group.visible = false; },
    hide() { if (on) scene.remove(built.group); on = false; },
    frame(dt, root, camera, dist, stand, clock) {
      if (!on) return;
      root.rotation.set(0, stand.yaw + Math.sin(clock * 0.17) * 0.12, 0, 'YXZ');
      root.updateMatrixWorld(true);
      size ||= BOX.setFromObject(root, true).getSize(new THREE.Vector3()).y || 1;
      const H = size, low = BOX.setFromObject(root, true).min.y, level = low + H * stand.water;
      // máy luôn trên mặt nước, hơi nhìn xuống để thấy nước, nhìn ngang để thấy bờ
      const min = root.position.y + H * 0.28;
      if (camera.position.y < min) { camera.position.y = min; camera.lookAt(root.position); }
      camera.translateZ(dist * 0.06);
      camera.far = 1600; camera.updateProjectionMatrix();
      const { group, mat } = built;
      group.visible = true; group.position.set(root.position.x, level, root.position.z); group.scale.setScalar(H);
      mat.uniforms.uT.value += dt; mat.uniforms.uH.value = H; mat.uniforms.uC.value.copy(root.position);
    }
  };
}

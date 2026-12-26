// Địa hình ao cắt lớp: bờ đất tự nhiên, mặt đất bị cắt, khối nước và mặt nước.
import * as THREE from '/vu-tru/lib/three.module.min.js';
import { U, BG_GLSL, TONE_GLSL, patch, rng, smooth, lerp } from './shared.js';

// nửa mặt cắt theo |x|: đáy, hai bờ thoải, mép nước, đỉnh bờ
const PROF = [[0, -1.9], [0.9, -1.88], [1.7, -1.5], [2.45, -0.75], [3.1, 0], [3.65, 0.28], [4.4, 0.4], [6, 0.3], [14, 0.36]];
export const EDGE = 3.1, BOTTOM = -1.84;
// mép đất cắt lồi lõm (cùng công thức với GLSL bên dưới)
const ragged = (x) => Math.sin(x * 5.3) * 0.045 + Math.sin(x * 11.7 + 1) * 0.028 + Math.sin(x * 27.1 + 2) * 0.012;

export function profile(x) {
  const a = Math.abs(x);
  let i = 1;
  while (i < PROF.length - 1 && PROF[i][0] < a) i++;
  const [x0, y0] = PROF[i - 1], [x1, y1] = PROF[i];
  return lerp(y0, y1, Math.min(1, (a - x0) / (x1 - x0))) + ragged(x);
}
const f = (n) => n.toFixed(3);
const PROF_GLSL = `float bedY(float x){ float a = abs(x), y = ${f(PROF[0][1])};
  ${PROF.slice(1).map(([x1, y1], i) => `y = mix(y, ${f(y1)}, clamp((a - ${f(PROF[i][0])})/${f(x1 - PROF[i][0])}, 0., 1.));`).join('\n  ')}
  return y + sin(x*5.3)*.045 + sin(x*11.7+1.)*.028 + sin(x*27.1+2.)*.012; }
`;
const lump = (x, z) => Math.sin(x * 2.1 + z * 1.3) * 0.5 + Math.sin(x * 4.7 - z * 3.1) * 0.3 + Math.sin(x * 9.3 + z * 7.7) * 0.2;

export function height(x, z) {
  const k = smooth(0, 0.7, -z);
  const y = profile(x + lump(z * 1.7, x * 0.6) * 0.22 * k) + lump(x, z) * 0.07 * k;
  const back = smooth(4.0, 5.1, -z - lump(x * 0.7, 2) * 0.3);   // bờ sau
  return lerp(y, Math.max(y, 0.34 + lump(x, z) * 0.06), back);
}

/** bờ, dốc, đáy: một lưới đất liền, màu theo độ cao */
export function* terrain(fade) {
  const g = new THREE.PlaneGeometry(28, 8, 280, 80).rotateX(-Math.PI / 2).translate(0, 0, -4);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    p.setY(i, height(p.getX(i), p.getZ(i)));
    if ((i & 2047) === 2047) yield;
  }
  g.computeVertexNormals();
  yield;
  return new THREE.Mesh(g, patch(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, envMapIntensity: 0.25 }), fade, {
    key: 'terrain', rim: 0, caustic: 0,
    fsMain: `{ float n = vn(vW.xz*3.)*.6 + vn(vW.xz*11.)*.4, m = vn(vW.xz*1.1);
      float y = vW.y + (n - .5)*.14;
      vec3 mud = mix(vec3(.050,.058,.028), vec3(.105,.095,.045), n);
      mud = mix(mud, vec3(.012,.060,.052), smoothstep(.8, 4.6, -vW.z)*.8);
      vec3 wetEarth = mix(vec3(.075,.043,.018), vec3(.13,.078,.032), n);
      vec3 dry = mix(vec3(.27,.175,.075), vec3(.38,.27,.125), n);
      vec3 green = mix(vec3(.085,.125,.022), vec3(.19,.22,.045), n);
      vec3 c = mix(mud, wetEarth, smoothstep(-.28,-.06,y));
      c = mix(c, dry, smoothstep(.08,.19,y));
      c = mix(c, green, smoothstep(.25,.34,y) * smoothstep(.25,.6,m));
      float light = dot(gl_FragColor.rgb, vec3(.3,.6,.1));
      float ca = 1. - clamp(abs(vn(vW.xz*2.4 + uTime*.32) - vn(vW.xz*3.3 - uTime*.27 + 7.1))*3.2, 0., 1.);
      c *= (.5 + clamp(light,0.,1.)*.75) * (1. + pow(ca,5.) * .4 * step(y, -.3));
      gl_FragColor.rgb = c * 1.15; }`,
  }));
}

const VS = 'varying vec3 vP; void main(){ vec4 w = modelMatrix*vec4(position,1.); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }';
const VS_LOCAL = 'varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.); }';

/** mặt cắt liền một tấm: nước đục dần theo độ sâu, ngả vào bùn đáy rồi xuống các lớp đất, rễ cỏ */
export function section(fade) {
  const foot = { value: new THREE.Vector3(2.4, 4.4, 0) };   // [bắt đầu, hết] độ sâu ngả về --sau, độ tối dần của đất
  const g = new THREE.PlaneGeometry(28, 10).translate(0, -4, 0);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { ...U, uFade: fade, uFoot: foot }, transparent: true, depthWrite: false, vertexShader: VS_LOCAL,
    fragmentShader: BG_GLSL + TONE_GLSL + PROF_GLSL + `uniform float uFade; uniform vec3 uFoot; varying vec3 vP;
      void main(){ vec2 q = vP.xy;
        float bed = bedY(q.x);
        float wave = sin(q.x*7. + uTime*1.5)*.008 + sin(q.x*19. - uTime*2.3)*.004;
        float surf = wave, ground = max(bed, surf);
        if (q.y > ground) discard;
        float n = vn(q*3.)*.6 + vn(q*13.)*.4, big = vn(q*vec2(1.3,1.9));
        vec3 mud = mix(vec3(.040,.046,.022), vec3(.082,.074,.036), n);
        float h = q.y - bed + (vn(q*vec2(4.,7.))-.5)*.16;      // cao hơn đáy bao nhiêu
        if (q.y > bed) {
          float d = clamp(-q.y/1.9, 0., 1.);
          vec3 c = mix(uPondTop, uPondMid, smoothstep(0.,.65,d));
          c = mix(c, vec3(.13,.19,.11), smoothstep(.45,1.,d));
          float ray = pow(vn(vec2((q.x + q.y*.45)*3.1 + sin(uTime*.3)*.5, uTime*.18)), 3.) * (1.-d);
          c += vec3(.45,.52,.26) * ray * .55;
          float a = mix(.14, .5, smoothstep(0.,.9,d)) + ray*.1;
          // phù sa lơ lửng gần đáy
          float silt = 1. - smoothstep(0., .42 + .3*vn(q*2.2 + uTime*.05), h);
          c = mix(c, toneSRGB(mud*1.1), silt);
          a = mix(a, 1., silt*silt);
          a *= smoothstep(0., .07, surf - q.y) ;
          float line = exp(-abs(q.y - surf + .008)*140.) * (.25 + .5*vn(vec2(q.x*5. - uTime*.6, 1.)));
          c = mix(c, vec3(.80,.90,.74), line);
          gl_FragColor = vec4(c, max(a, line*.7) * uFade);
          return;
        }
        float depth = bed - q.y, wob = (big-.5)*.55 + (vn(q*5.)-.5)*.16;
        float y = q.y + wob;
        vec3 wet = mix(vec3(.060,.036,.016), vec3(.115,.070,.028), n);
        vec3 c = mix(mud, wet, smoothstep(.04, .3, depth + wob*.3));
        c = mix(c, c*.55, smoothstep(-2.15, -2.75, y));
        // bờ trên mặt nước: đất khô, lớp cỏ mỏng
        float above = smoothstep(-.12, .1, q.y + wob*.2);
        c = mix(c, mix(vec3(.17,.105,.042), vec3(.29,.20,.088), n), above * (1.-smoothstep(.12,.55,depth + wob*.3)));
        float lip = step(.06, bed) * (1. - smoothstep(.02, .09 + .07*vn(vec2(q.x*9.,0.)), depth));
        c = mix(c, mix(vec3(.05,.09,.015), vec3(.13,.16,.035), n), lip);
        // rễ cỏ thò xuống
        float col = floor(q.x*9.), len = (.12 + .5*h21(vec2(col,3.))) * smoothstep(-.02,.2,bed);
        float off = abs(fract(q.x*9.) - .5 - (vn(vec2(col*7.3, q.y*9.))-.5)*.9);
        float root = step(.45, h21(vec2(col,11.))) * step(depth, len) * (1. - smoothstep(.06, .14, off + .08*depth/max(len,.01)));
        c = mix(c, vec3(.34,.25,.12), root*.75);
        float peb = smoothstep(.78,.94, vn(q*9.+7.));
        c = c*(.72 + .56*n) + peb*c*.5;
        float sink = max(smoothstep(uFoot.x, uFoot.y, -y), uFoot.z * smoothstep(.15, 2.1, depth + wob*.5));
        gl_FragColor = vec4(mix(toneSRGB(c), uSau, sink), uFade); }`,
  }));
  m.position.z = 0.004; m.renderOrder = 9;
  m.userData.foot = foot.value;
  return m;
}

/** mặt ao: phản chiếu trời sớm, gợn sóng, vòng nước quanh bao và quạt */
export function waterTop(fade) {
  const bag = { value: new THREE.Vector2(0, -0.5) }, size = { value: 0.8 }, wheel = { value: new THREE.Vector2(1.5, -2.4) };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(EDGE * 2 + 1.4, 5.4).rotateX(-Math.PI / 2).translate(0, 0, -2.7), new THREE.ShaderMaterial({
    uniforms: { ...U, uFade: fade, uBag: bag, uBagR: size, uWheel: wheel }, transparent: true, depthWrite: false, vertexShader: VS,
    fragmentShader: BG_GLSL + `uniform float uFade, uBagR; uniform vec2 uBag, uWheel; varying vec3 vP;
      void main(){ vec2 q = vP.xz;
        float n = vn(q*vec2(2.4,6.) + vec2(uTime*.2, uTime*.5)) + .5*vn(q*vec2(5.,12.) - uTime*.7);
        float far = smoothstep(.0, 4.4, -q.y);
        vec3 c = mix(uPondNear, uPondFar, far*.8 + smoothstep(.6,1.1,n)*.35);
        c = mix(c, vec3(1.,.90,.66), smoothstep(1.02,1.3,n));
        float rb = length((q - uBag)*vec2(1.,1.1)) / uBagR;
        // vòng sóng toả ra quanh bao, sáng ở chỗ nước chạm màng
        float ring = pow(max(sin(rb*11. - uTime*3.),0.), 8.) * smoothstep(2.5,1.1,rb) * smoothstep(.9,1.08,rb);
        float touch = exp(-abs(rb - 1.04)*16.);
        c = mix(c, vec3(.90,.96,1.), clamp(ring*.75 + touch*.7, 0., 1.));
        float rw = length((q - uWheel)*vec2(.75,1.15));
        float foam = smoothstep(1.25,.2,rw) * smoothstep(.38,.8, vn(q*11. - vec2(0.,uTime*3.)));
        c = mix(c, vec3(.95,.97,.88), foam);
        float near = smoothstep(0., .9, -q.y);   // mép trước hoà vào mặt cắt
        c = mix(uPondTop, c, .35 + .65*near);
        gl_FragColor = vec4(c, clamp((.66 + far*.25 + foam) * (.28 + .72*near), 0., .96) * uFade); }`,
  }));
  m.renderOrder = 4;
  return { mesh: m, bag, size, wheel };
}

/** vài tảng đất, sỏi trên bùn đáy */
export function pebbles(fade) {
  const r = rng(19), N = 90, d = new THREE.Object3D();
  const g = new THREE.IcosahedronGeometry(1, 1);
  const mat = patch(new THREE.MeshStandardMaterial({ color: 0x4d4426, roughness: 0.9 }), fade, { key: 'peb', rim: 0.3, caustic: 0 });
  const m = new THREE.InstancedMesh(g, mat, N);
  for (let i = 0; i < N; i++) {
    const x = (r() - 0.5) * 3.6, z = -0.15 - r() * 3.6, s = 0.025 + r() * r() * 0.085;
    d.position.set(x, height(x, z) + s * 0.2, z);
    d.scale.set(s * 1.4, s * 0.7, s); d.rotation.y = r() * 6; d.updateMatrix(); m.setMatrixAt(i, d.matrix);
  }
  m.frustumCulled = false;
  return m;
}

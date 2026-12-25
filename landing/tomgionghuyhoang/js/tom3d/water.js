// Nền nước (một tam giác phủ màn), hạt lơ lửng, môi trường phản chiếu.
import * as THREE from '/vu-tru/lib/three.module.min.js';
import { U, BG_GLSL, rng } from './shared.js';

export function makeWater(scene) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const bg = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: U, depthWrite: false, depthTest: false,
    vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: BG_GLSL + 'void main(){gl_FragColor=vec4(backCol(gl_FragCoord.xy/uRes),1.);}',
  }));
  bg.frustumCulled = false; bg.renderOrder = -10;
  scene.add(bg);

  const N = 800, r = rng(7), pos = new Float32Array(N * 3), seed = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    pos.set([(r() - 0.5) * 20, (r() - 0.5) * 12, (r() - 0.5) * 16], i * 3);
    seed[i] = r();
  }
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  pg.setAttribute('seed', new THREE.BufferAttribute(seed, 1));
  const motes = new THREE.Points(pg, new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false,
    vertexShader: `attribute float seed; uniform float uTime, uLine; uniform vec2 uRes; varying float vA; varying float vY;
      void main(){ vec3 p=position;
        p.y = mod(p.y - uTime*(.02+seed*.05) + 6., 12.) - 6.;
        p.x += sin(uTime*.3+seed*40.)*.25 + uTime*.015;
        p.x = mod(p.x+10.,20.)-10.;
        vec4 mv = modelViewMatrix*vec4(p,1.);
        gl_Position = projectionMatrix*mv;
        float d = -mv.z;
        gl_PointSize = clamp((.009 + pow(seed,6.)*.13) * uRes.y / d, 1., 46.);
        float near = 1.-smoothstep(3.,6.,d);
        vA = (.18 + fract(seed*7.3)*.42) * smoothstep(1.,2.5,d) * (1.-smoothstep(13.,22.,d)) * (1.-near*.68) * (1.-pow(seed,6.)*.55);
        vY = gl_Position.y/gl_Position.w*.5+.5; }`,
    fragmentShader: `uniform float uLine; uniform vec3 uMote; varying float vA; varying float vY;
      void main(){ if (vY > uLine) discard;
        float d = length(gl_PointCoord-.5)*2.; float a = (1.-smoothstep(.45,1.,d))*vA;
        gl_FragColor = vec4(uMote,a); }`,
  }));
  motes.frustumCulled = false; motes.renderOrder = 5;

  // bọt khí nhỏ nổi lên
  const B = 34, bp = new Float32Array(B * 3), bs = new Float32Array(B);
  for (let i = 0; i < B; i++) {
    const col = Math.floor(r() * 5), cx = [-4.6, -2.2, 2.9, 4.4, 0.8][col], cz = [-3, -6, -2, -5, -8][col];
    bp.set([cx + (r() - 0.5) * 0.5, (r() - 0.5) * 10, cz + (r() - 0.5) * 0.5], i * 3);
    bs[i] = r();
  }
  const bg2 = new THREE.BufferGeometry();
  bg2.setAttribute('position', new THREE.BufferAttribute(bp, 3));
  bg2.setAttribute('seed', new THREE.BufferAttribute(bs, 1));
  const bubbles = new THREE.Points(bg2, new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false,
    vertexShader: `attribute float seed; uniform float uTime; uniform vec2 uRes; varying float vY;
      void main(){ vec3 p=position;
        p.y = mod(p.y + uTime*(.35+seed*.4) + 5., 10.) - 5.;
        p.x += sin(uTime*(2.+seed*2.) + seed*30. + p.y*3.)*.05;
        vec4 mv = modelViewMatrix*vec4(p,1.);
        gl_Position = projectionMatrix*mv;
        gl_PointSize = clamp((.02 + seed*seed*.07) * uRes.y / -mv.z, 2., 26.);
        vY = gl_Position.y/gl_Position.w*.5+.5; }`,
    fragmentShader: `uniform float uLine; uniform vec3 uGlassLo, uGlassHi; varying float vY;
      void main(){ if (vY > uLine) discard;
        vec2 q = gl_PointCoord-.5; float d = length(q)*2.; if (d > 1.) discard;
        float ring = smoothstep(.55,.92,d)*(1.-smoothstep(.92,1.,d));
        float glint = 1.-smoothstep(.0,.16,length(q-vec2(-.16,-.18)));
        gl_FragColor = vec4(mix(uGlassLo, uGlassHi, glint), ring*.55 + glint*.85 + .04); }`,
  }));
  bubbles.frustumCulled = false; bubbles.renderOrder = 6;
  scene.add(motes, bubbles);
  return { bg, motes, bubbles };
}
/** Môi trường phản chiếu cho vỏ tôm: nước rêu tối, mảng nắng phía trên trái. */
export function makeEnv(renderer) {
  const s = new THREE.Scene();
  const sph = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide,
    vertexShader: 'varying vec3 v; void main(){v=position/10.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 v; void main(){ float y=v.y*.5+.5; vec3 n=normalize(v);
      vec3 c = mix(vec3(.020,.045,.030), vec3(.055,.20,.15), smoothstep(.15,.6,y));
      c = mix(c, vec3(.75,.95,.65), smoothstep(.76,1.,y));
      c += vec3(5.,4.4,2.8) * pow(max(dot(n, normalize(vec3(-.5,.75,.35))),0.), 36.);
      c += vec3(.35,.80,.70) * pow(max(dot(n, normalize(vec3(.85,.1,-.3))),0.), 10.);
      c += vec3(1.1,1.,.75) * pow(max(dot(n, normalize(vec3(.35,.35,.85))),0.), 90.);
      gl_FragColor=vec4(c,1.); }`,
  }));
  s.add(sph);
  const pm = new THREE.PMREMGenerator(renderer);
  const rt = pm.fromScene(s, 0.02);
  pm.dispose(); sph.geometry.dispose(); sph.material.dispose();
  return rt;
}

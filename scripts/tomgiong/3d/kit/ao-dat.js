// Đất của ao cắt lớp: hình dạng (ao đất / ruộng lúa), mặt đất, mặt cắt phía trước, mặt nước.
import * as THREE from '/vu-tru/lib/three.module.min.js';
import { U, BG_GLSL, smooth, lerp } from '/tomgionghuyhoang/js/tom3d/shared.js';

export const DEPTH = 1.5, BANK = 0.42;
const lump = (x, z) => Math.sin(x * 2.1 + z * 1.3) * 0.5 + Math.sin(x * 4.7 - z * 3.1) * 0.3 + Math.sin(x * 9.3 + z * 7.7) * 0.2;

/** E: nửa rộng mặt ao; ruong: ruộng lúa có mương bao; far: z bờ sau */
export function shape({ E, ruong = false, far = -6 }) {
  const side = ruong
    ? [[0, -0.2], [0.5, -0.2], [0.6, -1.25], [0.86, -1.3], [1.03, BANK], [9, BANK]]
    : [[0, -DEPTH], [0.55, -DEPTH], [0.78, -1.05], [1.0, 0], [1.14, BANK], [9, BANK]];
  const back = ruong
    ? [[far - 9, BANK], [far, BANK], [far + 0.45, -1.3], [far + 1.3, -1.25], [far + 1.6, -0.2], [9, -0.2]]
    : [[far - 9, BANK], [far, BANK], [far + 0.45, 0], [far + 1.5, -DEPTH], [9, -DEPTH]];
  const poly = (list, v) => {
    let i = 1;
    while (i < list.length - 1 && list[i][0] < v) i++;
    const [a, ya] = list[i - 1], [b, yb] = list[i];
    return lerp(ya, yb, Math.min(1, Math.max(0, (v - a) / (b - a))));
  };
  const rag = (x) => Math.sin(x * 5.3) * 0.022 + Math.sin(x * 11.7 + 1) * 0.014 + Math.sin(x * 27.1 + 2) * 0.006;
  const hard = (x, z) => {
    const k = smooth(0, 0.7, -z);
    const a = poly(side, Math.abs(x + lump(z * 1.7, x * 0.6) * 0.14 * k) / E), b = poly(back, z + lump(x * 0.8, 2) * 0.16);
    // ao: cao hơn thì thắng (bờ); ruộng: mương bao chạy cả ba phía, nên thấp hơn mặt trảng thì lấy chỗ sâu
    return (ruong && Math.max(a, b) <= -0.2 ? Math.min(a, b) : Math.max(a, b)) + lump(x, z) * 0.035 * k + rag(x);
  };
  /** bùn phủ trên nền đất cứng, mỏng dần lên bờ */
  const mud = (x, z, m) => m * (1 - smooth(-0.75, -0.1, hard(x, z)));
  return { E, ruong, far, side, hard, mud };
}

const NOISE = `
  vec2 h22(vec2 p){ return vec2(h21(p), h21(p+17.3)); }
  // khoảng cách tới đường ranh giữa hai ô Voronoi: vết nứt
  float vor(vec2 p){ vec2 i = floor(p), f = fract(p); float a = 8., b = 8.;
    for (int y=-1;y<=1;y++) for (int x=-1;x<=1;x++){ vec2 g = vec2(x,y), o = h22(i+g)*.8+.1; float d = length(g+o-f);
      if (d<a){ b=a; a=d; } else if (d<b) b=d; }
    return b-a; }
  float fbm(vec2 p){ return vn(p)*.55 + vn(p*2.3+5.)*.3 + vn(p*5.1+9.)*.15; }
`;
const KEYS = { uMud: 'mud', uWet: 'wet', uPuddle: 'puddle', uCrack: 'crack', uLime: 'lime', uWater: 'water' };
const uniforms = (state) => Object.fromEntries(Object.entries(KEYS).map(([u, k]) => [u, { value: state[k] || 0 }]));
const STATE = 'uniform float uMud, uWet, uPuddle, uCrack, uLime, uWater;\n';

export function ground(sh, state) {
  const len = 3.2 - sh.far;   // hết đất ở chân hàng cây, không lòi mép sau
  const g = new THREE.PlaneGeometry(36, len, 900, Math.round(len * 28)).rotateX(-Math.PI / 2).translate(0, 0, -len / 2);
  const p = g.attributes.position, mud = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), m = sh.mud(x, z, state.mud || 0);
    mud[i] = 1 - smooth(-0.75, -0.1, sh.hard(x, z));
    // bùn mới ướt thì gợn, đáy nứt thì phẳng
    p.setY(i, sh.hard(x, z) + m + mud[i] * (state.wet || 0) * (lump(x * 2.3, z * 2.6) * 0.04));
  }
  g.setAttribute('aMud', new THREE.BufferAttribute(mud, 1));
  g.computeVertexNormals();
  return new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { ...U, ...uniforms(state) },
    vertexShader: 'attribute float aMud; varying vec3 vP, vN; varying float vM; void main(){ vP = position; vN = normal; vM = aMud; gl_Position = projectionMatrix*viewMatrix*vec4(position,1.); }',
    fragmentShader: BG_GLSL + NOISE + STATE + `varying vec3 vP, vN; varying float vM;
      void main(){ float y = vP.y;
        // vách dốc: trộn thêm độ cao vào toạ độ để vân không kéo dài thành sọc
        vec2 q = vP.xz + vec2(y*.6*clamp(vP.x*.8,-1.,1.), -y*.9);
        float n = fbm(q*3.2), fine = vn(q*21.), big = fbm(q*.8+3.);
        vec3 N = normalize(vN + vec3(vn(q*9.)-.5, 0., vn(q*9.+31.)-.5) * mix(.35, .42, uWet));
        vec3 grass = mix(vec3(.23,.31,.07), vec3(.46,.52,.15), fbm(q*5.));
        vec3 bank = mix(vec3(.47,.33,.18), vec3(.66,.52,.30), n);
        vec3 wall = mix(vec3(.33,.22,.12), vec3(.47,.33,.18), n);
        vec3 wetMud = mix(vec3(.105,.085,.052), vec3(.215,.165,.090), fbm(q*2.1));
        vec3 dryMud = mix(vec3(.47,.39,.27), vec3(.62,.53,.38), n);
        vec3 bed = mix(dryMud, wetMud, uWet);
        float inside = smoothstep(.15, .6, vM);
        vec3 c = mix(wall, bank, smoothstep(.0,.3,y));
        c = mix(c, bed, inside);
        c = mix(c, grass, smoothstep(.34,.41,y) * smoothstep(.3,.62,big+fine*.2));
        c *= .9 + .2*fine;
        // vết nứt chân chim: mảng lớn, rồi nhánh nhỏ
        if (uCrack > 0.) {
          vec2 w = q + vec2(vn(q*4.), vn(q*4.+9.))*.22;
          float e1 = vor(w*2.3), e2 = vor(w*6.1+4.);
          float line = 1. - smoothstep(.025, .085, e1);
          float twig = (1. - smoothstep(.02, .09, e2)) * smoothstep(.35,.65,vn(q*3.+2.));
          float area = smoothstep(.05, .35, vM) * uCrack;
          c += vec3(.12,.10,.07) * smoothstep(.2,.085,e1) * (1.-line) * area;     // mép mảng cong lên, sáng
          c = mix(c, vec3(.11,.07,.04), max(line, twig*.75) * area);
        }
        vec3 L = normalize(vec3(-.45,.72,.42));
        float dif = max(dot(N,L),0.);
        vec3 lit = c * (vec3(.62,.66,.74)*.75 + vec3(1.15,.98,.74)*dif*.85);
        vec3 V = normalize(cameraPosition - vP);
        float spec = pow(max(dot(N, normalize(L+V)),0.), 60.);
        lit += vec3(1.,.9,.7) * spec * uWet * inside * .4 * smoothstep(.9,.98,normalize(vN).y);
        // vũng nước đọng phản trời
        if (uPuddle > 0.) {
          float pd = smoothstep(.6,.66, fbm(q*1.5+11.)) * smoothstep(.93,.99,normalize(vN).y) * step(y, -.7) * uPuddle;
          vec3 sky = mix(vec3(.55,.62,.62), vec3(.93,.83,.60), vn(q*vec2(.7,2.)));
          lit = mix(lit, mix(vec3(.13,.12,.07), sky, .5 + .15*vn(q*6.)), pd);
          lit += vec3(.3,.26,.17) * pd * (1.-pd);
        }
        // vôi: lớp bột trắng loang, chỗ dày chỗ mỏng
        if (uLime > 0.) {
          float dust = fbm(q*1.9+21.) + (vn(q*26.)-.5)*.42;
          float low = 1.-smoothstep(.02,.2,y);
          float white = smoothstep(.38,.66,dust) * low * uLime;
          lit = mix(lit, vec3(.93,.93,.88) * (.72 + .3*dif), clamp(white*.95 + step(.82,vn(q*48.))*.6*low, 0., 1.));
        }
        if (uWater > 0. && y < 0.) lit = mix(lit, vec3(.12,.17,.05), clamp(-y*.75,0.,.85));
        lit = mix(lit, vec3(.76,.73,.55), smoothstep(5., 15., -vP.z)*.8);
        gl_FragColor = vec4(lit, 1.); }`,
  }));
}

const bedGLSL = (sh) => {
  const f = (n) => n.toFixed(4);
  return `float hardY(float x){ float a = abs(x)/${f(sh.E)}, y = ${f(sh.side[0][1])};
    ${sh.side.slice(1).map(([b, yb], i) => `y = mix(y, ${f(yb)}, clamp((a - ${f(sh.side[i][0])})/${f(b - sh.side[i][0])}, 0., 1.));`).join('\n    ')}
    return y + sin(x*5.3)*.022 + sin(x*11.7+1.)*.014 + sin(x*27.1+2.)*.006; }\n`;
};

/** mặt cắt phía trước (z = 0): các lớp đất, lớp bùn nhìn rõ bề dày, nước trong suốt khi ao đầy */
export function section(sh, state) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(36, 12).translate(0, -5, 0), new THREE.ShaderMaterial({
    uniforms: { ...U, ...uniforms(state) }, transparent: true, depthWrite: false,   // để tôm sau mặt cắt còn thấy
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.); }',
    fragmentShader: BG_GLSL + NOISE + STATE + bedGLSL(sh) + `varying vec3 vP;
      void main(){ vec2 q = vP.xy;
        float hard = hardY(q.x), m = uMud * (1. - smoothstep(-.75,-.1,hard)), top = hard + m;
        float n = fbm(q*3.4), fine = vn(q*24.);
        if (q.y > top) {
          if (uWater < .5 || q.y > 0.) discard;
          float d = clamp(-q.y/1.4, 0., 1.);
          vec3 c = mix(vec3(.47,.55,.22), vec3(.17,.25,.08), d);
          float ray = pow(vn(vec2((q.x + q.y*.45)*2.6, .7)), 3.) * (1.-d);
          c += vec3(.30,.34,.12) * ray;
          float line = exp(-abs(q.y)*90.);
          c = mix(c, vec3(.92,.96,.74), line*.85);
          gl_FragColor = vec4(c, mix(.34, .62, d) + line*.5);
          return;
        }
        float depth = top - q.y;
        float y = q.y + (fbm(q*vec2(1.1,1.7))-.5)*.34;
        vec3 c = mix(vec3(.40,.26,.13), vec3(.53,.36,.18), n);
        c = mix(c, vec3(.27,.17,.09) * (.85+.35*n), smoothstep(-1.85,-2.05,y));
        c = mix(c, vec3(.17,.115,.07) * (.85+.35*n), smoothstep(-2.6,-2.8,y));
        c += vec3(.1,.07,.03) * exp(-abs(y+1.95)*30.);
        c = c*(.9 + .2*fine) + smoothstep(.8,.93, vn(q*11.+7.))*vec3(.12,.09,.05);
        // lớp bùn đáy: sẫm, bóng khi ướt, ranh giới rõ với đất cứng
        if (m > .001 && q.y > hard) {
          vec3 wetC = mix(vec3(.085,.070,.045), vec3(.17,.135,.075), n);
          vec3 dryC = mix(vec3(.36,.29,.20), vec3(.47,.39,.27), n);
          c = mix(dryC, wetC, uWet) * (.88 + .24*fine);
          c += vec3(.42,.36,.22) * exp(-depth*38.) * (.35 + uWet*.65);
        }
        if (m > .02) c += vec3(.24,.17,.09) * exp(-abs(q.y-hard)*55.);
        // lớp cỏ và đất mặt trên bờ
        float lip = step(.2, top) * (1. - smoothstep(.02, .10 + .08*vn(vec2(q.x*9.,0.)), depth));
        c = mix(c, mix(vec3(.21,.30,.06), vec3(.42,.48,.13), n), lip);
        float col = floor(q.x*11.), len = (.1 + .42*h21(vec2(col,3.))) * step(.2, top);
        float off = abs(fract(q.x*11.) - .5 - (vn(vec2(col*7.3, q.y*9.))-.5)*.9);
        float root = step(.5, h21(vec2(col,11.))) * step(depth, len) * (1. - smoothstep(.05, .13, off + .08*depth/max(len,.01)));
        c = mix(c, vec3(.55,.43,.22), root*.6);
        // vết nứt ăn xuống từ mặt đáy
        if (uCrack > 0.) {
          float k = q.x*5.2, id = floor(k), cx = fract(k) - .5 - (h21(vec2(id,4.))-.5)*.5 - (vn(vec2(id*3.1, q.y*16.))-.5)*.35;
          float len2 = (.1 + .17*h21(vec2(id,8.))) * step(.02, m);
          float w = .09 * (1. - depth/max(len2,.001));
          c = mix(c, vec3(.08,.05,.03), step(depth,len2) * (1.-smoothstep(w*.6, w, abs(cx))) * uCrack);
        }
        if (uLime > 0.) c = mix(c, vec3(.93,.93,.88), (1.-smoothstep(.018,.05, depth - vn(vec2(q.x*7.,1.))*.02)) * step(top, .06) * uLime);
        c = mix(c, c*.5, smoothstep(.6, 2.6, depth));
        gl_FragColor = vec4(c, 1.); }`,
  }));
  m.position.z = 0.002; m.renderOrder = 6;
  return m;
}

/** mặt ao đầy: xanh vỏ đỗ, phản trời, gợn lăn tăn; wheel: chỗ quạt đánh bọt */
export function surface(sh, wheel = null) {
  const z0 = sh.far + 0.2;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(sh.E * 2.3, -z0).rotateX(-Math.PI / 2).translate(0, 0, z0 / 2), new THREE.ShaderMaterial({
    uniforms: { ...U, uW: { value: new THREE.Vector2(...(wheel || [99, 99])) } }, transparent: true, depthWrite: false,
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix*viewMatrix*vec4(position,1.); }',
    fragmentShader: BG_GLSL + `uniform vec2 uW; varying vec3 vP;
      void main(){ vec2 q = vP.xz;
        float n = vn(q*vec2(2.2,6.)) + .5*vn(q*vec2(5.,13.)+3.);
        float far = smoothstep(0., 5.5, -q.y);
        vec3 c = mix(vec3(.34,.44,.15), vec3(.62,.68,.42), far*.8);
        c = mix(c, vec3(.27,.36,.12), smoothstep(.6,1.,vn(q*.9)));
        c = mix(c, vec3(.95,.90,.66), smoothstep(.98,1.3,n)*.75);
        float rw = length((q-uW)*vec2(.8,1.2));
        float foam = smoothstep(1.3,.2,rw) * smoothstep(.38,.8, vn(q*11.));
        c = mix(c, vec3(.96,.98,.9), foam);
        gl_FragColor = vec4(c, clamp(.72 + far*.25 + foam, 0., .98)); }`,
  }));
  m.renderOrder = 4;
  return m;
}

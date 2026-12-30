// Máy dựng WebGL2: dò tia vào đệm HDR (tích nhiều mẫu = khử răng cưa + nhoè chuyển động), rồi quầng sáng và ghép.
let gl, P = {}, W, H, tex = {}, fbo = {};
const VS = `#version 300 es
void main(){ vec2 p=vec2((gl_VertexID<<1)&2, gl_VertexID&2); gl_Position=vec4(p*2.-1.,0,1); }`;
const HEAD = '#version 300 es\nprecision highp float;\n';

function prog(fsSrc) {
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, HEAD + fsSrc]]) {
    const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
    gl.attachShader(p, sh);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const loc = {};
  return { p, u: n => (n in loc ? loc[n] : (loc[n] = gl.getUniformLocation(p, n))) };
}
function target(w, h) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, w, h);
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
  const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
  return { t, f, w, h };
}
function bind(pr, name, unit, t, type = gl.TEXTURE_2D) {
  gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(type, t); gl.uniform1i(pr.u(name), unit);
}
function draw(pr, dst) {
  gl.bindFramebuffer(gl.FRAMEBUFFER, dst ? dst.f : null);
  gl.viewport(0, 0, dst ? dst.w : W, dst ? dst.h : H); gl.drawArrays(gl.TRIANGLES, 0, 3);
}

const tex2d = (img, unit, srgbWrap) => {
  const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, gl.RGB, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const an = gl.getExtension('EXT_texture_filter_anisotropic');
  if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 16);
  return t;
};
const load = async url => { const i = new Image(); i.src = url; await i.decode(); return i; };

window.init = async (w, h, src) => {
  W = w; H = h;
  const c = document.createElement('canvas'); c.width = W; c.height = H; document.body.appendChild(c); window.cv = c;
  gl = c.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false, powerPreference: 'high-performance' });
  gl.getExtension('EXT_color_buffer_float');
  P.bg = prog(src.noise + src.sky + src.earth + src.chamber + src.tongue + src.main);
  P.comp = prog(src.noise + src.comp);
  P.down = prog(`uniform sampler2D uS; uniform vec2 uPx; uniform float uCut; out vec4 o;
  void main(){ vec3 s=vec3(0.);
    for(int y=-2;y<=1;y++) for(int x=-2;x<=1;x++){
      vec3 c=texture(uS, gl_FragCoord.xy*uPx+(vec2(x,y)+.5)*uPx*.5).rgb; s+= uCut>0. ? c*max(max(c.r,max(c.g,c.b))-uCut,0.)/(max(c.r,max(c.g,c.b))+1e-4) : c; }
    o=vec4(s/16.,1.); }`);
  let seed = 12345; const rnd = () => (seed = (Math.imul(seed, 1103515245) + 12345) >>> 0) / 4294967296;
  const data = new Uint8Array(64 * 64 * 64); for (let i = 0; i < data.length; i++) data[i] = rnd() * 256;
  tex.noise = gl.createTexture(); gl.bindTexture(gl.TEXTURE_3D, tex.noise);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage3D(gl.TEXTURE_3D, 0, gl.R8, 64, 64, 64, 0, gl.RED, gl.UNSIGNED_BYTE, data);
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R]) gl.texParameteri(gl.TEXTURE_3D, k, gl.REPEAT);
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_3D, k, gl.LINEAR);
  tex.day = tex2d(await load('/day.jpg'), 9); tex.cloud = tex2d(await load('/cloud.jpg'), 9); tex.night = tex2d(await load('/night.jpg'), 9);
  fbo.acc = target(W, H);
  fbo.b = [2, 4, 8, 16, 32].map(d => target(Math.ceil(W / d), Math.ceil(H / d)));
  fbo.st = target(Math.ceil(W / 4), Math.ceil(H / 16));
  tex.fg = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex.fg);
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  return gl.getParameter(gl.RENDERER) + ' max ' + gl.getParameter(gl.MAX_TEXTURE_SIZE) + ' err ' + gl.getError();
};

const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k);
const nor = a => { const l = Math.hypot(...a); return a.map(v => v / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const rad = d => d * Math.PI / 180;
const dirOf = (lat, lon) => [Math.cos(rad(lat)) * Math.sin(rad(lon)), Math.sin(rad(lat)), Math.cos(rad(lat)) * Math.cos(rad(lon))];
// máy quay quỹ đạo: đứng trên (lat, lon), cao alt, nhìn theo hướng head, chúi pitch, nghiêng roll
function orbit(e) {
  const up0 = dirOf(e.lat, e.lon), pos = up0.map(v => v * (1 + e.alt));
  const east = nor(cross([0, 1, 0], up0)), north = cross(up0, east);
  const hd = add(north.map(v => v * Math.cos(rad(e.head))), east, Math.sin(rad(e.head)));
  const fwd = nor(add(hd.map(v => v * Math.cos(rad(e.pitch))), up0, -Math.sin(rad(e.pitch))));
  const r = nor(cross(fwd, up0)), u = cross(r, fwd);
  const cr = Math.cos(rad(e.roll)), sr = Math.sin(rad(e.roll));
  return { pos, fwd, right: add(r.map(v => v * cr), u, sr), up: add(u.map(v => v * cr), r, -sr) };
}

window.frame = async (F, fgUrl, anchors, q) => {
  if (fgUrl) {
    const img = await load(fgUrl);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex.fg);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, gl.RGB, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D);
  }
  const B = P.bg, n = F.mode === 5 || F.mode === 2 ? Math.min(q.samples, 4) : q.samples;
  gl.useProgram(B.p); bind(B, 'uN', 0, tex.noise, gl.TEXTURE_3D);
  bind(B, 'uDay', 9, tex.day); bind(B, 'uCloud', 10, tex.cloud); bind(B, 'uNight', 11, tex.night);
  const e = F.earth, cam = orbit(e);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo.acc.f); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  gl.enable(gl.BLEND); gl.blendColor(0, 0, 0, 1 / n); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE);
  gl.enable(gl.SCISSOR_TEST);
  const off = [[-.125, -.375], [.375, -.125], [.125, .375], [-.375, .125], [.0, .0], [.25, .25]];
  gl.uniform2f(B.u('uRes'), W, H); gl.uniform3fv(B.u('uPos'), cam.pos); gl.uniform3fv(B.u('uSun'), dirOf(e.sunLat, e.sunLon));
  gl.uniform3fv(B.u('uFwd'), cam.fwd); gl.uniform3fv(B.u('uRight'), cam.right); gl.uniform3fv(B.u('uUp'), cam.up);
  gl.uniform1f(B.u('uTan'), Math.tan(rad(e.fov) / 2)); gl.uniform1f(B.u('uTime'), F.fxT); gl.uniform1f(B.u('uMode'), F.mode);
  gl.uniform4fv(B.u('uP'), F.p); gl.uniform1f(B.u('uStarK'), F.starK);
  gl.uniform1f(B.u('uDolly'), F.mode === 5 ? F.p[0] : 0); gl.uniform1f(B.u('uBoil'), F.mode === 5 ? F.p[1] : 0);
  const tiles = q.tiles;
  for (let s = 0; s < n; s++) {
    gl.uniform2f(B.u('uJit'), ...off[s % off.length]);
    for (let i = 0; i < tiles; i++) {
      gl.scissor(0, Math.floor(H * i / tiles), W, Math.floor(H * (i + 1) / tiles) - Math.floor(H * i / tiles));
      draw(B, fbo.acc);
      if (i % 4 === 3) gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.FLOAT, new Float32Array(4));
    }
  }
  gl.disable(gl.SCISSOR_TEST); gl.disable(gl.BLEND);
  const D = P.down; gl.useProgram(D.p);
  const down = (src, dst, cut) => {
    bind(D, 'uS', 0, src.t); gl.uniform2f(D.u('uPx'), 1 / dst.w, 1 / dst.h); gl.uniform1f(D.u('uCut'), cut); draw(D, dst);
  };
  down(fbo.acc, fbo.b[0], .80); for (let i = 1; i < 5; i++) down(fbo.b[i - 1], fbo.b[i], 0);
  down(fbo.b[1], fbo.st, 1.0);
  const O = P.comp; gl.useProgram(O.p);
  bind(O, 'uN', 0, tex.noise, gl.TEXTURE_3D); bind(O, 'uFg', 1, tex.fg); bind(O, 'uBg', 2, fbo.acc.t);
  fbo.b.forEach((t, i) => bind(O, 'uB' + (i + 1), 3 + i, t.t)); bind(O, 'uStreak', 8, fbo.st.t);
  gl.uniform2f(O.u('uRes'), W, H); gl.uniform1f(O.u('uHasFg'), fgUrl ? 1 : 0);
  const at = k => anchors && anchors[k] ? [anchors[k][0], 1 - anchors[k][1]] : [.5, .6];
  gl.uniform2f(O.u('uTear'), ...at('tear')); gl.uniform2f(O.u('uMouth'), ...at('mouth'));
  gl.uniform2f(O.u('uHead'), ...at('head')); gl.uniform2f(O.u('uChest'), ...at('chest'));
  gl.uniform2f(O.u('uJetDir'), ...F.jetDir); gl.uniform2f(O.u('uDustDir'), ...F.dustDir);
  for (const [u, k] of [['uDefocus', 'defocus'], ['uExp', 'expo'], ['uTime', 'fxT'], ['uT', 'fxT'], ['uBloom', 'bloom'], ['uDust', 'dust'],
    ['uDustV', 'dustV'], ['uFade', 'fade'], ['uSeed', 'seed'], ['uStreakK', 'streak'], ['uJet', 'jet'], ['uAura', 'aura'],
    ['uBreath', 'breath'], ['uTunnel', 'tunnel'], ['uMist', 'mist'], ['uGlint', 'glint'], ['uShadowK', 'fgShadow'], ['uMode', 'mode'], ['uFgGain', 'fgGain'], ['uCurl', 'curl'], ['uRoll', 'roll']])
    gl.uniform1f(O.u(u), F[k]);
  draw(O, null); gl.finish();
  return cv.toDataURL('image/jpeg', q.jpeg);
};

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
window.init = async (w, h, src, mapUrl, cloudUrl) => {
  W = w; H = h;
  const c = document.createElement('canvas'); c.width = W; c.height = H; document.body.appendChild(c); window.cv = c;
  gl = c.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false, powerPreference: 'high-performance' });
  gl.getExtension('EXT_color_buffer_float');
  for (const k of ['hole', 'cut', 'shaft', 'heart']) P[k] = prog(src.noise + src.sky + src.common + src[k]);
  P.post = prog(src.noise + src.post);
  P.down = prog(`uniform sampler2D uS; uniform vec2 uPx; uniform float uCut; out vec4 o;
  void main(){ vec2 uv=gl_FragCoord.xy*uPx; vec3 s=vec3(0.);
    for(int y=-2;y<=1;y++) for(int x=-2;x<=1;x++){
      vec3 c=texture(uS, uv+(vec2(x,y)+.5)*uPx*.5).rgb; s+= uCut>0. ? c*max(max(c.r,max(c.g,c.b))-uCut,0.)/(max(c.r,max(c.g,c.b))+1e-4) : c; }
    o=vec4(s/16.,1.); }`);
  // nhiễu 3D cố định
  let seed = 12345; const rnd = () => (seed = (Math.imul(seed, 1103515245) + 12345) >>> 0) / 4294967296;
  const data = new Uint8Array(64 * 64 * 64); for (let i = 0; i < data.length; i++) data[i] = rnd() * 256;
  tex.noise = gl.createTexture(); gl.bindTexture(gl.TEXTURE_3D, tex.noise);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage3D(gl.TEXTURE_3D, 0, gl.R8, 64, 64, 64, 0, gl.RED, gl.UNSIGNED_BYTE, data);
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R]) gl.texParameteri(gl.TEXTURE_3D, k, gl.REPEAT);
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_3D, k, gl.LINEAR);
  fbo.acc = target(W, H);
  fbo.b = [2, 4, 8, 16, 32].map(d => target(Math.ceil(W / d), Math.ceil(H / d)));
  fbo.st = target(Math.ceil(W / 4), Math.ceil(H / 16));
  tex.fg = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex.fg);
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
  // bản đồ Trái Đất + mây (mipmap + lọc dị hướng)
  const af = gl.getExtension('EXT_texture_filter_anisotropic');
  for (const [name, url, unit] of [['map', mapUrl, 9], ['cloud', cloudUrl, 10]]) {
    const img = new Image(); img.src = url; await img.decode();
    tex[name] = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex[name]);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, gl.RGB, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    if (af) gl.texParameterf(gl.TEXTURE_2D, af.TEXTURE_MAX_ANISOTROPY_EXT, 16);
  }
  return gl.getParameter(gl.RENDERER);
};

const sub = (a, b) => a.map((v, i) => v - b[i]);
const nor = a => { const l = Math.hypot(...a); return a.map(v => v / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// cam: pos, at (điểm nhìn), roll, fov dọc (độ), cx, cy (chỗ điểm nhìn rơi trên khung, 0..1 từ trên-trái)
function basis(c) {
  const fwd = nor(sub(c.at, c.pos)), right = nor(cross(fwd, [0, 1, 0])), up = cross(right, fwd);
  const r = c.roll * Math.PI / 180, cr = Math.cos(r), sr = Math.sin(r);
  return { fwd, right: right.map((v, i) => v * cr + up[i] * sr), up: up.map((v, i) => v * cr - right[i] * sr) };
}
const mix = (a, b, k) => Array.isArray(a) ? a.map((v, i) => mix(v, b[i], k)) : a + (b - a) * k;
function setU(pr, name, v) {
  const l = pr.u(name); if (l === null) return;
  if (!Array.isArray(v)) gl.uniform1f(l, v);
  else if (v.length === 9) gl.uniformMatrix3fv(l, false, v);
  else gl['uniform' + v.length + 'fv'](l, v);
}

window.frame = async (F, fgUrl, q) => {
  if (fgUrl) {
    const img = new Image(); img.src = fgUrl; await img.decode();
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex.fg);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, gl.RGB, gl.UNSIGNED_BYTE, img);
  }
  const B = P[F.scene], n = F.ns || q.samples;
  gl.useProgram(B.p); bind(B, 'uN', 0, tex.noise, gl.TEXTURE_3D); bind(B, 'uMap', 9, tex.map); bind(B, 'uCloud', 10, tex.cloud);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo.acc.f); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  gl.enable(gl.BLEND); gl.blendColor(0, 0, 0, 1 / n); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE);
  gl.enable(gl.SCISSOR_TEST);
  const off = [[-.125, -.375], [.375, -.125], [.125, .375], [-.375, .125], [0, 0], [.25, .25], [-.25, -.25], [.25, -.25]];
  for (let s = 0; s < n; s++) {
    const k = n > 1 ? (s + .5) / n - .5 : 0, cam = {};   // màn trập: nội suy giữa khung trước và khung này
    for (const key in F.cam) cam[key] = mix(F.cam[key], mix(F.prev[key], F.cam[key], 2), k * q.shutter);
    const b = basis(cam);
    gl.uniform2f(B.u('uRes'), W, H); gl.uniform2f(B.u('uJit'), ...off[s % 8]);
    gl.uniform3fv(B.u('uPos'), cam.pos); gl.uniform3fv(B.u('uFwd'), b.fwd);
    gl.uniform3fv(B.u('uRight'), b.right); gl.uniform3fv(B.u('uUp'), b.up);
    gl.uniform2f(B.u('uShift'), cam.cx * 2 - 1, 1 - cam.cy * 2);
    gl.uniform1f(B.u('uTan'), Math.tan(cam.fov * Math.PI / 360));
    gl.uniform1f(B.u('uTime'), F.t + k * q.shutter / q.fps);
    for (const key in F.u) setU(B, key, F.u[key]);
    const tiles = q.tiles;
    for (let i = 0; i < tiles; i++) {
      gl.scissor(0, Math.floor(H * i / tiles), W, Math.floor(H * (i + 1) / tiles) - Math.floor(H * i / tiles));
      draw(B, fbo.acc);
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.FLOAT, new Float32Array(4));
    }
  }
  gl.disable(gl.SCISSOR_TEST); gl.disable(gl.BLEND);
  const D = P.down; gl.useProgram(D.p);
  const down = (src, dst, cut) => {
    bind(D, 'uS', 0, src.t); gl.uniform2f(D.u('uPx'), 1 / dst.w, 1 / dst.h); gl.uniform1f(D.u('uCut'), cut); draw(D, dst);
  };
  down(fbo.acc, fbo.b[0], .75); for (let i = 1; i < 5; i++) down(fbo.b[i - 1], fbo.b[i], 0);
  down(fbo.b[1], fbo.st, .9);
  const O = P.post; gl.useProgram(O.p);
  bind(O, 'uN', 0, tex.noise, gl.TEXTURE_3D); bind(O, 'uFg', 1, tex.fg); bind(O, 'uBg', 2, fbo.acc.t);
  fbo.b.forEach((t, i) => bind(O, 'uB' + (i + 1), 3 + i, t.t)); bind(O, 'uStreak', 8, fbo.st.t);
  gl.uniform2f(O.u('uRes'), W, H); gl.uniform1f(O.u('uHasFg'), fgUrl ? 1 : 0);
  gl.uniform3fv(O.u('uShadow'), (F.shadow || [0, 0, 0])); gl.uniform3fv(O.u('uGlint'), (F.glint || [0, 0, 0])); gl.uniform2f(O.u('uHole'), .5, .5);
  gl.uniform1f(O.u('uRush'), F.rush); gl.uniform1f(O.u('uRed'), 0);
  gl.uniform1f(O.u('uT'), F.t); gl.uniform1f(O.u('uDur'), F.dur);
  gl.uniform1f(O.u('uBurst'), F.burst); gl.uniform2f(O.u('uBurstAt'), ...F.burstAt);
  gl.uniform2f(O.u('uDustDir'), ...F.dustDir); gl.uniform3fv(O.u('uFgTint'), F.fgTint);
  gl.uniform3fv(O.u('uDustTint'), F.dustTint);
  for (const [u, k] of [['uDefocus', 'defocus'], ['uExp', 'exp'], ['uTime', 'time'], ['uBloom', 'bloom'], ['uFgGain', 'fgGain'],
    ['uDust', 'dust'], ['uDustV', 'dustV'], ['uFlash', 'flash'], ['uFade', 'fade'], ['uSeed', 'seed'], ['uStreakK', 'streak']])
    gl.uniform1f(O.u(u), F[k]);
  draw(O, null); gl.finish();
  return cv.toDataURL('image/jpeg', q.jpeg);
};

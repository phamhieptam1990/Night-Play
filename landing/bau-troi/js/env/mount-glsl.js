// Tô núi: pháp tuyến tính theo từng điểm ảnh từ địa hình thật, vân đá/rêu/tuyết chiếu ba mặt (triplanar) nên vách dốc không bị kéo vệt.
export const MOUNT = `
uniform sampler2D uRock, uRockN, uMoss, uSnowMap;
uniform float uSeaOn, uSea;
vec3 btCloudTone(){ return uBtAmb * vec3(.56, .63, .8) + uBtSun * (uBtNight > .5 ? .16 : .34) + uBtHor * .12; }
vec3 btTri(sampler2D t, vec3 p, vec3 k){ return texture2D(t, p.zy).rgb * k.x + texture2D(t, p.xz).rgb * k.y + texture2D(t, p.xy).rgb * k.z; }
vec3 btMount(vec2 w, float h, float d){
  float e = 1.3 + d * .004;
  float h0 = btDem(w), hx = btDem(w + vec2(e, 0.)), hz = btDem(w + vec2(0., e));
  vec3 n = normalize(vec3((h0 - hx) * uPeak, e, (h0 - hz) * uPeak));             // hệ thế giới
  vec3 p = vec3(w.x, h, w.y), k = pow(abs(n), vec3(4.)); k /= k.x + k.y + k.z;
  vec3 r1 = btTri(uRock, p / 19., k), r2 = btTri(uRock, p / 83. + .37, k);
  float tone = dot(r1, vec3(.3, .55, .15)) * 1.9 + dot(r2, vec3(.3, .55, .15)) * 2.2;      // ~0..1
  // bám pháp tuyến đá chi tiết
  vec2 bx = texture2D(uRockN, p.zy / 19.).xy * 2. - 1., by = texture2D(uRockN, p.xz / 19.).xy * 2. - 1., bz = texture2D(uRockN, p.xy / 19.).xy * 2. - 1.;
  float bump = .9 * (1. - smoothstep(160., 520., d));
  n = normalize(n + (vec3(0., bx.y, bx.x) * k.x + vec3(by.x, 0., by.y) * k.y + vec3(bz.x, bz.y, 0.) * k.z) * bump);
  vec3 rock = mix(btC(62., 58., 60.), btC(150., 136., 124.), clamp(tone * 1.25 - .15, 0., 1.)) * mix(vec3(1.), r2 * 4.5, .25);
  // Hoàng Liên Sơn: rừng phủ sườn thoải, đá lộ ở vách dốc và sống núi
  vec3 alb = rock;
  if (uHimal < .999) {             // vùng Everest thuần đá: khỏi lấy vân rêu
    vec3 m = btTri(uMoss, p / 34., k);
    vec3 forest = mix(m * vec3(.42, .62, .34), btC(40., 66., 36.) * (.6 + m.g * 3.), .45 * smoothstep(.3, .7, btNoise(w * .045)));
    float bare = smoothstep(.8, .58, n.y + (tone - .5) * .35);
    alb = mix(mix(forest, mix(rock, m * .9, .4), bare), rock, uHimal);
  }
  // tuyết: đọng trên chỗ thoải và trong khe, vách dựng đứng thì trơ đá
  vec3 sn = btTri(uSnowMap, p / 31., k);
  float line = smoothstep(uSnow - 9., uSnow + 9., h + (btNoise(w * .045) - .5) * 26. + (tone - .5) * 14.);
  float snow = line * smoothstep(.52, .84, n.y + (tone - .55) * .7 + (btNoise(w * .2) - .5) * .18);
  alb = mix(alb, btC(232., 238., 250.) * (.55 + sn * 1.05), snow);
  vec3 nl = vec3(n.x * uBtRot.x - n.z * uBtRot.y, n.y, n.x * uBtRot.y + n.z * uBtRot.x);   // về hệ máy để chiếu sáng
  float sun = max(dot(nl, normalize(uBtSunDir + vec3(0., .32, 0.))), 0.);
  // bóng đổ của sống núi: nhìn về phía nắng xem có chỗ cao hơn che không
  vec2 sd = vec2(uBtSunDir.x * uBtRot.x + uBtSunDir.z * uBtRot.y, -uBtSunDir.x * uBtRot.y + uBtSunDir.z * uBtRot.x);
  float over = max(btDem(w + sd * 9.) - h0 - 3.2 / uPeak, btDem(w + sd * 28.) - h0 - 10. / uPeak) * uPeak;
  float sh = 1. - .8 * smoothstep(-1., 4., over);
  vec3 amb = mix(uBtAmb, vec3(dot(uBtAmb, vec3(.3, .55, .15))), .28);      // bóng bớt xanh gắt
  vec3 col = alb * (amb * (.5 + .55 * n.y) + uBtSun * pow(sun, 1.3) * uBtKey * sh * .66);
  col += snow * sh * pow(sun, 3.) * uBtSun * .22 * (1. - uBtNight);
  // sương khe núi: tách các lớp núi trước sau
  float mist = 0.;
  if (d > 45. && h0 < .53)
    mist = (1. - smoothstep(.12, .42, h0 + (btNoise(w * .028 + uBtTime * .02) - .5) * .22)) * smoothstep(45., 230., d) * (1. - uHimal * .5);
  return mix(col, btCloudTone() * .92, mist * .62);
}
`;

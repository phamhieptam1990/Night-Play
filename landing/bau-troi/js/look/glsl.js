// Đoạn shader dùng chung: nhiễu, khí quyển (nền trời và vật xa cùng một công thức nên không lộ viền), sương theo khoảng cách.
export const NOISE = `
float btHash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float btNoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(btHash(i), btHash(i + vec2(1., 0.)), f.x), mix(btHash(i + vec2(0., 1.)), btHash(i + 1.), f.x), f.y); }
float btFbm(vec2 p){ return btNoise(p) * .55 + btNoise(p * 2.13 + 7.1) * .3 + btNoise(p * 4.7 + 3.3) * .15; }
`;
export const TIME = `
#ifndef BT_TIME
#define BT_TIME
uniform float uBtTime;
#endif
`;
export const AIR = `${TIME}
uniform vec3 uBtHor, uBtUp, uBtDown, uBtSun, uBtSunDir;
uniform float uBtGlow, uBtDens, uBtNight;
vec3 btAir(vec3 rd){
  float y = rd.y;
  vec3 c = mix(uBtHor, uBtUp, pow(smoothstep(-.02, .34, y), .6));
  c = mix(c, uBtDown, smoothstep(.0, .35, -y));
  float s = max(dot(rd, uBtSunDir), 0.), near = 1. - smoothstep(.0, .5, abs(y - uBtSunDir.y));
  c = mix(c, uBtSun, pow(s, 6.) * near * .48 * uBtGlow * (1. - uBtNight * .7));
  return c + uBtSun * (pow(s, 30.) * .2 + pow(s, 400.) * .7) * uBtGlow * (1. - uBtNight * .6);
}
// màu vật ở khoảng cách d theo tia rd: tan dần vào khí quyển, mép lưới xa tan hẳn
vec3 btFog(vec3 col, vec3 rd, float d){
  float f = 1. - exp(-max(d - 14., 0.) * uBtDens);
  f = max(f, smoothstep(820., 1180., d));
  return mix(col, btAir(rd), clamp(f, 0., 1.));
}
`;
export const OUT = `
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
`;

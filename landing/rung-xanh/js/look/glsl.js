// Đoạn shader dùng chung: nhiễu giá trị, màu sương theo hướng nhìn (nền trời và vật xa cùng một công thức nên không lộ viền), bóng lá.
export const NOISE = `
float rxHash(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
float rxNoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(rxHash(i), rxHash(i + vec2(1., 0.)), f.x), mix(rxHash(i + vec2(0., 1.)), rxHash(i + 1.), f.x), f.y); }
`;
export const AIR = `
uniform vec3 uRxHor, uRxUp, uRxDown, uRxSun, uRxRayDir;
uniform float uRxGlow, uRxTime;
vec3 rxAir(vec3 rd){
  vec3 c = mix(uRxHor, uRxUp, smoothstep(.0, .62, rd.y));
  c = mix(c, uRxDown, smoothstep(.02, .5, -rd.y));
  float s = max(dot(rd, uRxRayDir), 0.);
  return c + uRxSun * (pow(s, 5.) * .5 + pow(s, 40.) * 1.2) * uRxGlow * .6;
}
`;
export const DAPPLE = `
float rxDapple(vec3 w){
  vec2 q = w.xz - w.y * vec2(.42, .55);
  float a = rxNoise(q * 1.15 + vec2(sin(uRxTime * .5) * .35, uRxTime * .05)), b = rxNoise(q * 2.9 - vec2(uRxTime * .11, sin(uRxTime * .8) * .25));
  return smoothstep(.34, .66, a * .62 + b * .38);
}
`;

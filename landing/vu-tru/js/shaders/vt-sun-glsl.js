// Bề mặt Mặt Trời: sôi (fbm 3D dịch theo thời gian), hạt granulation, vết tối, tối viền; giá trị HDR để bloom/hậu kỳ xử lý.
export const SUN_VS = `varying vec3 vP; varying vec3 vN; varying vec3 vV; void main(){ vP = position; vN = normalize(normalMatrix * normal);
  vec4 mv = modelViewMatrix * vec4(position, 1.0); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`;
export const SUN_FS = `uniform float uTime; varying vec3 vP; varying vec3 vN; varying vec3 vV;
float h3(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float vn(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fbm(vec3 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++){ s += a * vn(p); p = p * 2.03 + 7.1; a *= 0.5; } return s; }
void main(){
  vec3 p = normalize(vP); float t = uTime * 0.06;
  float gr = fbm(p * 6.0 + vec3(0.0, t * 3.0, t)) ;                 // hạt lớn, sôi
  float fine = fbm(p * 22.0 + vec3(t * 5.0, 0.0, -t * 4.0));         // hạt mịn
  float cell = smoothstep(0.35, 0.75, gr) * 0.7 + fine * 0.45;
  float spots = smoothstep(0.62, 0.78, fbm(p * 2.6 + 3.0 + t * 0.4)) * 0.55;  // vết đen
  float ndv = clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0);
  float limb = pow(ndv, 0.55);                                     // tối viền
  vec3 deep = vec3(1.0, 0.30, 0.04), mid = vec3(1.0, 0.62, 0.14), hot = vec3(1.0, 0.97, 0.85);
  vec3 c = mix(deep, mid, smoothstep(0.15, 0.6, cell)); c = mix(c, hot, smoothstep(0.55, 1.0, cell));
  c *= (1.0 - spots * 0.8) * (0.55 + 0.9 * limb) * 4.6;
  gl_FragColor = vec4(c, 1.0);
}`;

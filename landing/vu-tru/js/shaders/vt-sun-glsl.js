// Mặt Trời: (1) bề mặt hạt sôi, lõi trắng nóng, tối dần ra rìa; (2) nhật hoa dạng sợi + tai lửa + quầng tắt mượt tới 0 trên một tấm luôn quay về máy quay.
const NOISE = `float h3(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float vn(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }`;

export const SUN_VS = `varying vec3 vP; varying vec3 vN; varying vec3 vV; void main(){ vP = position; vN = normalize(normalMatrix * normal);
  vec4 mv = modelViewMatrix * vec4(position, 1.0); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`;
export const SUN_FS = `uniform float uTime; varying vec3 vP; varying vec3 vN; varying vec3 vV;
${NOISE}
void main(){
  vec3 p = normalize(vP); float t = uTime * 0.09;
  vec3 w = vec3(vn(p * 5.0 + t), vn(p * 5.0 + 17.0 - t), vn(p * 5.0 + 31.0 + t * 0.7)) - 0.5;   // xoáy đối lưu
  float big = vn(p * 7.0 + w * 2.2 + t * 0.5) * 0.65 + vn(p * 14.0 + w * 3.0 - t) * 0.35;
  float cell = abs(vn(p * 30.0 + w * 4.0 + vec3(t * 1.6)) * 2.0 - 1.0);                          // vách ngăn giữa các hạt
  float fine = vn(p * 68.0 - vec3(t * 2.4));
  float fw = clamp(1.5 - length(fwidth(p * 68.0)), 0.0, 1.0);                                    // xa thì bỏ hạt mịn (tránh lấp lánh)
  float g = clamp((big - 0.5) * 1.7 + (cell - 0.35) * 0.9 + (fine - 0.5) * 0.7 * fw + 0.5, 0.0, 1.0);
  float spot = smoothstep(0.72, 0.9, vn(p * 2.4 + 3.0 + t * 0.15) * 0.75 + vn(p * 9.0) * 0.25);
  float mu = clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0);
  vec3 base = mix(vec3(0.82, 0.27, 0.03), vec3(1.35, 0.66, 0.13), smoothstep(0.02, 0.5, mu));                 // rìa tối dần mềm, không viền đậm
  base = mix(base, vec3(2.15, 1.75, 1.08), smoothstep(0.3, 1.0, mu));                                      // lõi trắng nóng rộng
  vec3 c = base * (0.4 + 1.2 * g * g);
  c += vec3(1.3, 0.62, 0.18) * smoothstep(0.72, 1.0, g) * (1.0 - mu) * 0.8;                       // vệt sáng gần rìa
  c *= 1.0 - spot * 0.6;
  gl_FragColor = vec4(c, 1.0);
}`;

// tấm vuông bán cạnh = uHalf lần bán kính Mặt Trời, tâm trùng Mặt Trời
// kéo tấm ra trước mặt cầu (co về phía máy nên cỡ trên màn không đổi) để quầng phủ lên rìa đĩa; vQ tính theo bán kính bóng cầu thấy trên màn
export const CORONA_VS = `uniform float uR, uHalf; varying vec2 vQ;
void main(){ vQ = position.xy * uHalf; vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); float d = max(length(mv.xyz), uR * 1.2);
  mv.xy += position.xy * uHalf * uR / sqrt(1.0 - uR * uR / (d * d)); mv.xyz *= 1.0 - 1.04 * uR / d;
  gl_Position = projectionMatrix * mv; }`;
export const CORONA_FS = `uniform float uTime, uHalf, uGain; varying vec2 vQ;
${NOISE}
void main(){
  float r = length(vQ); if (r >= uHalf) discard;
  vec2 d = vQ / max(r, 1e-4); float t = uTime * 0.03, o = max(r - 1.0, 0.0);
  float edge = 1.0 - smoothstep(uHalf * 0.2, uHalf, r); edge *= edge;                             // tắt hẳn trước mép tấm
  // quầng nền: rất sáng sát rìa rồi tắt dần, không có bậc
  vec3 c = vec3(1.45, 0.88, 0.38) * exp(-o * 6.0) + vec3(0.3, 0.19, 0.11) * exp(-o * 1.5) + vec3(0.075, 0.056, 0.046) / (1.0 + o * o * 0.55);
  // nhật hoa dạng sợi không đều: nhiễu theo góc, uốn nhẹ theo bán kính
  vec2 b = d + 0.16 * vec2(vn(vec3(d * 2.0, r * 0.7 - t)), vn(vec3(d * 2.0 + 9.0, r * 0.7 - t))) - 0.08;
  float s1 = vn(vec3(b * 6.0, o * 0.45 - t * 2.0)), s2 = vn(vec3(b * 17.0, o * 0.9 - t * 3.0)), s3 = vn(vec3(b * 46.0, o * 1.6 - t * 5.0));
  float fil = pow(clamp(s1 * 0.45 + s2 * 0.38 + s3 * 0.25, 0.0, 1.0), 4.0);
  float lobe = 0.45 + 0.75 * smoothstep(0.42, 0.82, vn(vec3(d * 1.35 + 4.0, t)));                  // vài chùm dài hẳn ra
  c += vec3(1.25, 0.86, 0.56) * fil * lobe * exp(-o * 1.15 / lobe) * smoothstep(0.0, 0.12, o);
  // tai lửa: cung đỏ cam bám rìa
  float pn = vn(vec3(d * 4.2 + 11.0, t * 1.5)), h = 0.04 + 0.3 * vn(vec3(d * 7.0, t * 2.0));
  float arc = smoothstep(0.075, 0.0, abs(o - h * (0.5 + 0.5 * vn(vec3(d * 17.0, o * 6.0))))) * smoothstep(0.58, 0.8, pn);
  float tongue = smoothstep(0.55, 0.85, vn(vec3(d * 22.0, o * 5.0 - t * 8.0))) * exp(-o * 11.0) * smoothstep(0.45, 0.7, pn);
  c += vec3(2.4, 0.55, 0.12) * (arc + tongue * 0.8) * smoothstep(0.98, 1.04, r);
  c *= r < 1.0 ? 0.38 * exp(-(1.0 - r) * 12.0) + 0.62 * exp(-(1.0 - r) * 45.0) : 1.0;                                                     // tan vào rìa đĩa: hết mép sắc
  c *= edge * uGain;
  c *= 1.0 + (h3(vec3(gl_FragCoord.xy, 1.0)) - 0.5) * 0.06;                                       // dither chống sọc màu
  gl_FragColor = vec4(c, 1.0);
}`;

// Khí quyển rút gọn: viền Fresnel + tán xạ ngược sáng + dải hoàng hôn ở ranh ngày/đêm. Mặt Trời ở gốc toạ độ.
export const ATM_VS = `varying vec3 vN; varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;
export const ATM_FS = `uniform vec3 uCol, uSet; uniform float uPow, uInt, uHmax, uMode, uAmb, uSunset; varying vec3 vN; varying vec3 vW;
void main(){
  vec3 N = normalize(vN), V = normalize(cameraPosition - vW), L = normalize(-vW);
  float ndv = dot(N, V), ndl = dot(N, L), rim;
  if (uMode < 0.5) rim = pow(1.0 - clamp(ndv, 0.0, 1.0), uPow);            // vỏ trong: viền trên đĩa hành tinh
  else rim = pow(clamp(-ndv / uHmax, 0.0, 1.0), uPow) * (0.35 + 0.65 * smoothstep(0.0, 0.5, -ndv + 0.1)); // vỏ ngoài: quầng ngoài rìa
  float day = smoothstep(-0.3, 0.6, ndl);
  float fwd = pow(clamp(dot(L, -V), 0.0, 1.0), 3.0);                         // ngược sáng: Mặt Trời sau hành tinh
  float sset = exp(-pow(ndl * 3.2, 2.0)) * uSunset;                          // hoàng hôn ở ranh sáng/tối
  vec3 col = mix(uCol, uSet, clamp(sset, 0.0, 1.0));
  float I = rim * (day * 0.9 + fwd * 0.6 * (0.4 + 0.6 * day) + uAmb + sset * 0.7) * uInt;
  gl_FragColor = vec4(col * I, 1.0);
}`;
export const RING_VS = `varying vec2 vUv; varying vec3 vW; varying vec3 vNw; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz;
  vNw = normalize(mat3(modelMatrix) * vec3(0.0, 0.0, 1.0)); gl_Position = projectionMatrix * viewMatrix * w; }`;
export const RING_FS = `uniform sampler2D uMap; uniform vec3 uC; uniform float uR; varying vec2 vUv; varying vec3 vW; varying vec3 vNw;
void main(){
  vec4 t = texture2D(uMap, vUv); vec3 Ls = normalize(-vW), V = normalize(cameraPosition - vW);
  vec3 oc = vW - uC; float b = dot(oc, Ls); float dmin = length(oc - Ls * b);
  float pen = uR * (0.03 + 0.07 * clamp(-b / (uR * 6.0), 0.0, 1.0)); float sh = (-b > 0.0) ? mix(0.14, 1.0, smoothstep(uR - pen, uR + pen * 1.6, dmin)) : 1.0; // bóng hành tinh đổ lên vành: nửa tối mở rộng theo khoảng cách, đáy 0.14 (ánh sáng tán xạ/hành tinh)
  float side = sign(dot(vNw, Ls)) * sign(dot(vNw, V));                          // cùng phía sáng => thấy mặt sáng
  float lit = side > 0.0 ? 1.0 : 0.32;                                          // mặt tối: ánh sáng xuyên qua vành
  float fwd = pow(clamp(dot(-V, Ls), 0.0, 1.0), 6.0);                          // ngược sáng: hạt băng tán xạ về phía trước
  vec3 c = t.rgb * (0.1 + 1.9 * sh * lit + 1.4 * fwd * sh);
  gl_FragColor = vec4(c, t.a * (side > 0.0 ? 1.0 : 0.85));
}`;

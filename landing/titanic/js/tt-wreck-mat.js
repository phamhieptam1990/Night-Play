// Vật liệu xác tàu: gỉ thủ tục (nhiễu 3D theo toạ độ mô hình, vệt chảy dọc), mảng sinh vật, lỗ ăn mòn, rìa xé rách, vặn xoắn đuôi. Dùng MeshStandardMaterial + onBeforeCompile.
// opts: part 'bow' | 'stern' | 'plain'; cut = vị trí x (toạ độ mô hình) của vết gãy; brass = giữ đồng thau (xanh rêu).
const NOI = `
float h3(vec3 p){ p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
float f3(vec3 p){ return 0.5 * n3(p) + 0.25 * n3(p * 2.03 + 7.1) + 0.125 * n3(p * 4.1 + 3.3) + 0.0625 * n3(p * 8.3); }
`;
export function rustMat(THREE, base, o = {}) {
  const part = o.part || 'plain', cut = o.cut ?? 0, brass = !!o.brass, holes = o.holes !== false;
  const m = new THREE.MeshStandardMaterial({ color: base?.color ? base.color.clone() : new THREE.Color('#888'), map: base?.map || null, roughness: brass ? 0.55 : 0.95,
    metalness: brass ? 0.6 : 0.06, side: THREE.DoubleSide });
  m.userData.rust = true;
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uCut = { value: cut };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vLoc;\nuniform float uCut;`).replace('#include <begin_vertex>', `#include <begin_vertex>
      vLoc = position;
      #ifdef WRECK_STERN
      { float e = smoothstep(-136.0, uCut, position.x), ky = smoothstep(4.0, 16.0, position.y);
        float y2 = 6.0 + (position.y - 6.0) * mix(1.0, 0.42, e * ky); float a = 0.62 * e * e; float dy = y2 - 6.0, dz = position.z;
        transformed.y = 6.0 + dy * cos(a) - dz * sin(a); transformed.z = dy * sin(a) + dz * cos(a);
        float w = sin(position.x * 0.83 + position.y * 1.7) * sin(position.z * 1.21 + position.y * 0.9) + 0.5 * sin(position.x * 2.3 + position.z * 1.9);
        transformed += normal * w * 2.6 * e; transformed.y -= 3.0 * e * e * ky; }
      #endif
      #ifdef WRECK_BOW
      { float e = 1.0 - smoothstep(uCut, uCut + 18.0, position.x);
        float w = sin(position.x * 1.1 + position.z * 0.7) * sin(position.y * 1.4 + position.z * 1.3);
        transformed.y += w * 3.4 * e + 2.2 * e * e * step(0.0, position.y - 8.0); transformed.z += sign(position.z) * (0.5 + 0.5 * w) * 3.0 * e; }
      #endif`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vLoc;\nuniform float uCut;\n${NOI}`).replace('#include <color_fragment>',
      `#include <color_fragment>
      {
        vec3 p = vLoc;
        #ifdef WRECK_BOW
        if (p.x < uCut + 9.0 * (f3(vec3(p.y, p.z, 0.0) * 0.18) * 2.0 - 1.0)) discard;
        #endif
        #ifdef WRECK_STERN
        if (p.x > uCut + 9.0 * (f3(vec3(p.y, p.z, 4.0) * 0.18) * 2.0 - 1.0)) discard;
        #endif
        #ifdef WRECK_BOW
        if (p.y > 30.0) discard;
        #endif
        #ifdef WRECK_HOLES
        if (f3(p * 0.45 + 9.0) > 0.78) discard;
        #endif
        float L = dot(diffuseColor.rgb, vec3(0.333));
        float big = f3(p * 0.22), fine = f3(p * 1.7), streak = f3(vec3(p.x * 0.7 + p.z * 0.7, p.y * 0.045, p.z * 0.2));
        #ifdef WRECK_BRASS
        vec3 c = mix(vec3(0.30, 0.22, 0.08), vec3(0.18, 0.40, 0.33), smoothstep(0.35, 0.7, big)) * (0.5 + 0.8 * L);
        #else
        vec3 c = mix(vec3(0.09, 0.035, 0.015), vec3(0.47, 0.21, 0.07), smoothstep(0.25, 0.8, fine * 0.5 + big * 0.7));
        c = mix(c, vec3(0.05, 0.03, 0.025), smoothstep(0.5, 0.82, streak) * 0.85);
        c = mix(c, vec3(0.78, 0.55, 0.28), smoothstep(0.72, 0.9, f3(p * 0.9 + 21.0)) * 0.55);
        c *= 0.34 + 0.7 * L;
        c = mix(c, vec3(0.62, 0.6, 0.55) * (0.4 + 0.5 * fine), smoothstep(0.80, 0.9, f3(p * 0.7 + 40.0)) * 0.35);
        #endif
        diffuseColor.rgb = c;
      }`);
  };
  m.defines = { ...(part === 'bow' ? { WRECK_BOW: 1 } : part === 'stern' ? { WRECK_STERN: 1 } : {}), ...(brass ? { WRECK_BRASS: 1 } : {}), ...(holes && !brass ? { WRECK_HOLES: 1 } : {}) };
  m.customProgramCacheKey = () => 'rust-' + part + (brass ? 'b' : '') + (holes ? 'h' : '');
  return m;
}

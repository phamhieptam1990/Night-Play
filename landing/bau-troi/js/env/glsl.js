// Địa hình dùng chung cho mọi shader môi trường: toạ độ thế giới ↔ máy (máy đứng yên, thế giới trôi và xoay theo hướng bay), độ cao đất, sông, biển.
import { TIME } from '../look/glsl.js';

export const WORLD = `${TIME}
uniform vec2 uBtPos, uBtRot;
uniform float uAmp, uPeak, uRiver, uCoast, uAlt, uBend, uArcB;
// máy → thế giới (xz) và ngược lại; uBtRot = (cos, sin) của hướng bay
vec2 btToWorld(vec2 l){ return vec2(l.x * uBtRot.x + l.y * uBtRot.y, -l.x * uBtRot.y + l.y * uBtRot.x) + uBtPos; }
vec2 btToLocal(vec2 w){ vec2 d = w - uBtPos; return vec2(d.x * uBtRot.x - d.y * uBtRot.y, d.x * uBtRot.y + d.y * uBtRot.x); }
// lặp ô: bản sao của điểm gốc b (ô cạnh L) gần tâm vùng nhìn (cách máy ahead đơn vị về trước) nhất
vec2 btTile(vec2 b, float L, float ahead){ vec2 c = btToWorld(vec2(0., -ahead)); return b + floor((c - b) / L + .5) * L; }
float btDrop(vec2 l){ return uBend * dot(l, l) + uArcB * uBend * l.x * l.x * 3.; }
`;
export const LAND = `
float btRiverDist(vec2 w){ return abs(w.x - (sin(w.y * .021) * 11. + sin(w.y * .057 + 1.) * 4. + 7.)); }
float btCoastDist(vec2 w){ return w.x + 24. + sin(w.y * .013) * 15. + sin(w.y * .049) * 5. + (btNoise(w * .08) - .5) * 7.; }
// 1 = mặt nước
float btWater(vec2 w){
  float wide = 2. + uAlt * .05 + btNoise(w * .05) * 1.6;
  float r = uRiver * (1. - smoothstep(wide, wide + .7, btRiverDist(w)));
  float s = uCoast * (1. - smoothstep(-.5, .8, btCoastDist(w)));
  return max(r, s);
}
float btLand(vec2 w){
  float h = btFbm(w * .019) * uAmp * 2. - uAmp * .42;
  h = max(h, 0.) + btNoise(w * .11) * min(uAmp, 3.) * .28;
  if (uPeak > .1) {
    float a = 1. - abs(btNoise(w * .0105) * 2. - 1.), b = 1. - abs(btNoise(w * .027 + 3.) * 2. - 1.), c = 1. - abs(btNoise(w * .071 + 9.) * 2. - 1.);
    float m = smoothstep(.12, .75, btNoise(w * .0047 + 11.));
    h += uPeak * (a * a * (.5 + .46 * b * b) + c * c * a * .16 + (btNoise(w * .17) - .5) * .07) * m;
    h = min(h, uAlt - 7. - btNoise(w * .03) * 6.);
  }
  float wide = 2. + uAlt * .05;
  h *= mix(1., smoothstep(wide, wide * 7. + 10., btRiverDist(w)), uRiver);
  h *= mix(1., smoothstep(0., 14., btCoastDist(w)), uCoast);
  return h;
}
`;
export const LIGHT = `
uniform vec3 uBtAmb;
uniform float uBtKey;
const vec3 BT_UP = vec3(0., 1., 0.);
// nắng + trời hắt cho bề mặt pháp tuyến n
vec3 btLight(vec3 alb, vec3 n, float sunK){
  float d = max(dot(n, normalize(uBtSunDir + BT_UP * .22)), 0.);
  return alb * (uBtAmb * (.62 + .38 * n.y) * 1.25 + uBtSun * d * uBtKey * sunK * .72);
}
vec3 btC(float r, float g, float b){ return pow(vec3(r, g, b) / 255., vec3(2.2)); }
`;

// Bầu trời: toạ độ theo khung 1640x924, gốc trên trái.
export const SKY = `
uniform sampler2D uDay, uNight, uCloud, uFront, uRefl;
uniform vec2 uRes; uniform float uHor;
const vec2 EC = vec2(EX, EY);
const float PI = 3.14159265;

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }

float stars(vec2 p, float cell, float rate){
  vec2 i = floor(p / cell), f = p - i * cell;
  if (hash(i + 7.1) > rate) return 0.0;
  vec2 c = vec2(hash(i + 1.3), hash(i + 2.9)) * (cell - 8.0) + 4.0;
  float r = 0.55 + 1.25 * pow(hash(i + 4.4), 3.0);
  return smoothstep(r + 0.6, r - 0.5, length(f - c)) * (0.35 + 0.65 * hash(i + 9.2));
}
vec3 geo(vec3 n){
  float la0 = radians(-17.0), lo0 = radians(LON);
  vec3 q = vec3(n.x, n.y * cos(la0) + n.z * sin(la0), -n.y * sin(la0) + n.z * cos(la0));
  float lat = asin(clamp(q.y, -1.0, 1.0)), lon = atan(q.x, q.z) + lo0;
  return vec3(lon / (2.0 * PI) + 0.5, lat / PI + 0.5, lat);
}
vec3 sky(vec2 p){
  float t = clamp(p.y / uHor, 0.0, 1.0);
  vec3 col = mix(vec3(0.012, 0.022, 0.065), vec3(0.040, 0.085, 0.200), pow(t, 1.6));
  col += vec3(0.045, 0.075, 0.150) * exp(-abs(p.y - uHor) / 46.0);
  float st = stars(p, 62.0, 0.34) + 0.6 * stars(p + 311.0, 37.0, 0.16);
  col += vec3(0.82, 0.88, 1.0) * st * (1.0 - 0.7 * smoothstep(0.55, 1.0, t));

  vec2 d = (p - EC) / ER; float r = length(d);
  vec2 sdir = normalize(vec2(0.66, -0.75));
  float side = max(dot(d / max(r, 0.001), sdir), 0.0);
  vec2 sunP = EC + sdir * (ER + 3.0);
  float sd = length(p - sunP);
  vec3 warm = vec3(1.0, 0.57, 0.14);
  float out1 = max(r - 1.0, 0.0);
  col += vec3(0.16, 0.45, 1.0) * exp(-out1 * 30.0) * step(1.0, r) * (0.30 + 0.75 * pow(side, 2.0));
  col += vec3(0.08, 0.22, 0.62) * exp(-out1 * 8.0) * step(1.0, r) * 0.30;

  if (r < 1.004) {
    vec3 n = vec3(d.x, -d.y, sqrt(max(1.0 - r * r, 0.0)));
    vec3 g = geo(n); vec2 uv = g.xy;
    vec3 day = texture2D(uDay, uv).rgb, lights = texture2D(uNight, uv).rgb;
    float cl = texture2D(uCloud, uv).r;
    vec3 L = normalize(vec3(sdir * vec2(1.0, -1.0) * 0.80, -0.56));
    float nl = dot(n, L);
    float lum = dot(day, vec3(0.3, 0.55, 0.15));
    float sea = smoothstep(0.0, 0.10, day.b - day.r);
    vec3 moon = mix(vec3(0.050, 0.092, 0.165) + lum * vec3(0.20, 0.28, 0.36), vec3(0.013, 0.033, 0.092), sea);
    moon = mix(moon, vec3(0.085, 0.125, 0.215), cl * 0.55);
    moon *= 0.72 + 0.42 * max(dot(n, normalize(vec3(-0.45, 0.55, 0.70))), 0.0);
    float city = max(lights.r - 0.10, 0.0);
    vec3 e = moon + vec3(1.0, 0.72, 0.36) * pow(city, 1.15) * 1.9 * (1.0 - cl * 0.55);
    vec3 lit = mix(day * 1.15, vec3(0.95), cl * 0.8);
    float dl = smoothstep(-0.05, 0.42, nl);
    e = mix(e, lit * vec3(1.20, 0.90, 0.58) * (0.25 + 1.0 * max(nl, 0.0)), dl);
    e += warm * exp(-pow((nl - 0.0) / 0.12, 2.0)) * 0.10;
    float fres = pow(1.0 - n.z, 2.6);
    e = mix(e, mix(vec3(0.20, 0.52, 1.0), vec3(1.0, 0.70, 0.34), pow(side, 7.0)), clamp(fres * (0.55 + 0.45 * side), 0.0, 0.9));
    e += mix(vec3(0.55, 0.80, 1.0), vec3(1.0, 0.74, 0.36), pow(side, 6.0)) * smoothstep(0.975, 1.0, r) * (0.18 + 0.55 * side);
    col = mix(col, e, smoothstep(1.0 + 1.0 / ER, 1.0 - 1.0 / ER, r));
  }
  col += warm * exp(-sd / 26.0) * 0.95;
  col += warm * exp(-sd / 130.0) * 0.34;
  col += vec3(1.0, 0.86, 0.55) * exp(-sd * sd / 70.0);
  col += warm * exp(-abs(r - 1.0) * 90.0) * pow(side, 14.0) * 0.8;
  return col;
}
`;

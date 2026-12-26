// Shader hậu kỳ.
export const QUAD_VS = 'varying vec2 vUv; void main(){ vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }';
export const DOWN_FS = `varying vec2 vUv; uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uKnee;
void main(){
  vec3 c = texture2D(tSrc, vUv + uTexel * vec2(-1., -1.)).rgb + texture2D(tSrc, vUv + uTexel * vec2(1., -1.)).rgb
    + texture2D(tSrc, vUv + uTexel * vec2(-1., 1.)).rgb + texture2D(tSrc, vUv + uTexel * vec2(1., 1.)).rgb;
  c *= .25;
  if (!(c.r + c.g + c.b < 3000.)) c = vec3(0.);
  if (uKnee > 0.) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(uKnee, uKnee * 2.2, l); c = min(c, vec3(5.)); }
  gl_FragColor = vec4(c, 1.);
}`;
export const COMP_FS = `varying vec2 vUv;
uniform sampler2D tScene, tB0, tB1, tEra; uniform vec2 uTexel;
uniform float uBloom, uExpo, uTime, uAspect;
uniform vec3 uLamp, uLampCol; uniform vec4 uEra;
float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y); }
vec3 soft(sampler2D t, vec2 px){ return (texture2D(t, vUv + px).rgb + texture2D(t, vUv - px).rgb + texture2D(t, vUv + vec2(px.x, -px.y)).rgb + texture2D(t, vUv - vec2(px.x, -px.y)).rgb) * .25; }
vec3 aces(vec3 x){ return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
void main(){
  vec3 c = texture2D(tScene, vUv).rgb;
  if (uBloom > 0.) c += (soft(tB0, uTexel) * .5 + soft(tB1, uTexel * 2.) * .7) * uBloom;
  // quầng đèn đội đầu trong không khí
  vec2 l = (vUv - uLamp.xy) * vec2(uAspect, 1.);
  c += uLampCol * exp(-dot(l, l) / (uLamp.z * uLamp.z)) * .022;
  float rim = 0.;
  if (uEra.z > 0.) {
    // thế giới thời đó mở ra quanh hoá thạch: mép răng cưa mềm, viền hổ phách
    vec2 q = (vUv - uEra.xy) * vec2(uAspect, 1.);
    float d = length(q) + (vn(q * 9. + uTime * .35) - .5) * .07 + (vn(q * 27. - uTime * .5) - .5) * .025;
    float inside = smoothstep(uEra.z + .05, uEra.z - .05, d);
    vec3 w = texture2D(tEra, vUv).rgb;
    c = mix(c, w, inside * uEra.w);
    rim = exp(-pow((d - uEra.z) / .02, 2.)) * uEra.w;
  }
  c = aces(c * uExpo * .95);
  c = mix(c, vec3(1., .62, .22), rim * .5);
  float lum = dot(c, vec3(.2126, .7152, .0722));
  c *= mix(vec3(.94, .98, 1.06), vec3(1.05, 1.0, .93), smoothstep(.04, .55, lum));
  vec2 v = vUv - .5; c *= 1. - .62 * smoothstep(.1, .52, dot(v, v * vec2(1.25, 1.))) * (1. - rim);
  c = mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c));
  c += (hash(gl_FragCoord.xy + fract(uTime) * 91.7) - .5) * (.008 + .018 * (1. - lum));
  gl_FragColor = vec4(c, 1.);
}`;

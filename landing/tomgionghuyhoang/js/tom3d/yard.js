// Bãi giao tôm sớm mai: nền đất xi măng ướt phản chiếu nhẹ và bờ kênh.
import * as THREE from '/vu-tru/lib/three.module.min.js';
import { U, BG_GLSL } from './shared.js';

const VS = 'varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }';

function mat(fade, body) {
  return new THREE.ShaderMaterial({
    uniforms: { ...U, uFade: fade }, vertexShader: VS,
    fragmentShader: BG_GLSL + `uniform float uFade; varying vec3 vW;
      void main(){ vec2 suv = gl_FragCoord.xy/uRes;
        vec3 vd = normalize(cameraPosition - vW); float dist = length(cameraPosition - vW);
        float fr = pow(1. - clamp(vd.y,0.,1.), 4.);
        vec3 horizon = skyCol(vec2(suv.x, max(uLine,uHor) + .03));
        vec3 c;
        ${body}
        gl_FragColor = vec4(mix(backCol(suv), c, uFade), 1.); }`,
  });
}

export function makeYard(fade, G) {
  const group = new THREE.Group();
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(90, 24).rotateX(-Math.PI / 2), mat(fade, `
    vec2 q = vW.xz;
    float n = vn(q*1.3)*.6 + vn(q*5.)*.25 + vn(q*23.)*.15;
    float wet = smoothstep(.44,.62, vn(q*vec2(.32,.55) + 3.)*.75 + vn(q*1.9)*.25);
    c = mix(vec3(.25,.18,.115), vec3(.44,.34,.225), n);
    c *= 1. - wet*.48;
    vec2 rq = vec2(q.x*2.6, q.y*.35);
    vec3 refl = mix(horizon, vec3(.20,.23,.12), smoothstep(.45,.75, vn(rq)) * .65);
    c = mix(c, refl, wet*clamp(.08 + fr*1.05, 0., .85));
    c += vec3(1.,.72,.38) * pow(vn(q*31.), 8.) * wet * .5;
    float turf = smoothstep(-4.6, -6.6, q.y + (vn(q*1.7)-.5)*2.4);
    c = mix(c, mix(vec3(.15,.22,.06), vec3(.34,.40,.12), vn(q*7.)), turf);
    c *= 1. - smoothstep(1.2, 6.5, q.y)*.55;
    c = mix(c, horizon*.82, smoothstep(12., 36., dist));`));
  ground.position.set(0, G, 5);
  const canal = new THREE.Mesh(new THREE.PlaneGeometry(90, 8.4).rotateX(-Math.PI / 2), mat(fade, `
    vec2 q = vW.xz;
    float w = vn(vec2(q.x*1.6 + uTime*.12, q.y*7. + uTime*.5));
    float bank = smoothstep(-10., -13.6, q.y + w*.9);
    c = mix(mix(vec3(.34,.34,.19), horizon*.72, fr*.45), vec3(.11,.16,.055), bank*.9 + smoothstep(.55,.8, vn(vec2(q.x*2.4, q.y*.5)))*.42);
    c += vec3(1.,.82,.5) * smoothstep(.72,.92,w) * (1.-bank) * .3;
    c = mix(c, vec3(.17,.20,.06), smoothstep(-7.9, -7.2, q.y + vn(vec2(q.x*2.,0.))*.4));`));
  canal.position.set(0, G, -11.2);
  group.add(ground, canal);
  return group;
}

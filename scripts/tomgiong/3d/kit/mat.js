// Vật liệu trong suốt cho tôm con và ấu trùng khi đứng một mình: đọc được trên cả nền nước đậm lẫn nền ngà.
import * as THREE from '/vu-tru/lib/three.module.min.js';

export function glassMat(boost = 0) {
  return new THREE.ShaderMaterial({
    uniforms: { uBoost: { value: boost } }, side: THREE.DoubleSide, transparent: true,
    vertexShader: `attribute vec4 aCol; varying vec4 vC; varying vec3 vN, vV;
      void main(){ vec3 p = position, n = normal;
        #ifdef USE_INSTANCING
          p = (instanceMatrix*vec4(p,1.)).xyz; n = mat3(instanceMatrix)*n;
        #endif
        vec4 mv = modelViewMatrix*vec4(p,1.); vN = normalize(normalMatrix*n); vV = -mv.xyz; vC = aCol; gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform float uBoost; varying vec4 vC; varying vec3 vN, vV;
      void main(){ vec3 n = normalize(vN), v = normalize(vV); if (dot(n,v) < 0.) n = -n;
        float fr = pow(1. - clamp(dot(n,v),0.,1.), 1.9);
        vec3 l = normalize(vec3(-.5,.8,.35));
        float dif = max(dot(n,l),0.);
        float solid = smoothstep(.8, .99, vC.a);
        float glass = 1. - smoothstep(.3, .75, vC.a);
        vec3 c = vC.rgb*(.46 + .66*dif);
        c = mix(c, c*vec3(.82,.90,.84), glass*(1.-fr));
        vec3 edge = mix(vec3(.36,.62,.50), vec3(.90,.90,.62), clamp(n.y*.6+.45,0.,1.));
        c = mix(c, edge, fr*mix(.82,.2,solid));
        float sp = pow(max(dot(n, normalize(l+v)),0.), 56.);
        c += vec3(1.,.96,.76)*sp*.8;
        float a = clamp(vC.a*(1.+uBoost) + fr*.5 + sp*.5, 0., 1.);
        gl_FragColor = vec4(c, a); }`,
  });
}

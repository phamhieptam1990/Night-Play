// Vẽ vào bộ đệm rồi ghép: nét/mờ theo chiều sâu, tối góc, hạt phim.
import * as THREE from '/vu-tru/lib/three.module.min.js';
import { U } from './shared.js';

export function makePost(renderer) {
  const depth = new THREE.DepthTexture(4, 4);
  const rt = new THREE.WebGLRenderTarget(4, 4, { samples: 2, depthTexture: depth });
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      tC: { value: rt.texture }, tD: { value: depth }, uRes: U.uRes, uTime: U.uTime,
      uNear: { value: 0.1 }, uFar: { value: 80 }, uFocus: { value: 6 }, uBlur: { value: 1 }, uGrain: { value: 0.011 },
    },
    depthTest: false, depthWrite: false,
    vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `uniform sampler2D tC, tD; uniform vec2 uRes; uniform float uTime, uNear, uFar, uFocus, uBlur, uGrain;
      float dist(vec2 uv){ float z = texture2D(tD, uv).x*2.-1.; return 2.*uNear*uFar/(uFar+uNear - z*(uFar-uNear)); }
      float coc(float d){ float far = smoothstep(uFocus+1.3, uFocus+7., d); float near = smoothstep(uFocus-2.3, uFocus-4.6, d)*.0 + (1.-smoothstep(uFocus-4.4, uFocus-2.4, d));
        return max(far, near); }
      void main(){
        vec2 uv = gl_FragCoord.xy/uRes;
        float c0 = coc(dist(uv));
        vec3 col = texture2D(tC, uv).rgb;
        float R = uRes.y*.011*uBlur;
        if (uBlur > 0.) {
          vec3 acc = col; float w = 1.;
          for (int i = 1; i < 17; i++) {
            float fi = float(i), r = sqrt(fi/16.), a = fi*2.39996;
            vec2 o = uv + vec2(cos(a), sin(a))*r*R/uRes;
            float c = coc(dist(o));
            float k = max(min(c, c0 + .15), 0.) >= r*.55 ? 1. : .0;
            acc += texture2D(tC, o).rgb*k; w += k;
          }
          col = acc/w;
        }
        vec2 q = uv - vec2(.56,.54);
        col *= 1. - smoothstep(.28, .95, length(q*vec2(1.05,1.)))*.52;
        float n = fract(52.9829189*fract(dot(gl_FragCoord.xy + 5.588238*mod(floor(uTime*24.),64.), vec2(.06711056,.00583715))));
        col += (n-.5)*uGrain;
        gl_FragColor = vec4(col, 1.);
      }`,
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const quad = new THREE.Mesh(geo, mat);
  quad.frustumCulled = false;
  const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  scene.add(quad);
  const nhap = new THREE.WebGLRenderTarget(4, 4, { samples: 2, depthTexture: new THREE.DepthTexture(4, 4) });
  return {
    u: mat.uniforms,
    nhap,   // bộ đệm nhỏ cùng kiểu, để nạp sẵn (nap.js)
    quad: [scene, cam],
    resize(w, h) { rt.setSize(w, h); U.uRes.value.set(w, h); },
    render(world, camera) {
      mat.uniforms.uNear.value = camera.near; mat.uniforms.uFar.value = camera.far;
      renderer.setRenderTarget(rt); renderer.render(world, camera);
      renderer.setRenderTarget(null); renderer.render(scene, cam);
    },
    dispose() { rt.dispose(); depth.dispose(); nhap.depthTexture.dispose(); nhap.dispose(); geo.dispose(); mat.dispose(); },
  };
}

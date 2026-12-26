// Bụi lơ lửng quanh máy quay: chỉ sáng khi nằm trong chùm đèn đội đầu (tính theo góc tới trục đèn).
export function createDust(THREE, scene, quality) {
  const N = quality.mobile ? 260 : 600, pos = new Float32Array(N * 3), seed = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    pos.set([Math.random() * 16 - 8, Math.random() * 14 - 7, Math.random() * 11 - 4], i * 3);
    seed[i] = Math.random();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  const U = { uT: { value: 0 }, uY: { value: 0 }, uDir: { value: new THREE.Vector3(0, 0, -1) }, uCol: { value: new THREE.Color() }, uPx: { value: 1 }, uAng: { value: 0.99 } };
  const m = new THREE.ShaderMaterial({
    uniforms: U,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: `attribute float aSeed; uniform float uT, uY, uPx, uAng; uniform vec3 uDir; varying float vA;
      void main(){
        vec3 p = position;
        p.x += sin(uT * .11 + aSeed * 40.) * .7;
        p.y = mod(p.y + uT * (.05 + aSeed * .08) - uY, 14.) - 7. + uY;
        p.z += sin(uT * .09 + aSeed * 90.) * .5;
        vec3 r = normalize(p - cameraPosition);
        vA = smoothstep(uAng - .03, uAng + .012, dot(r, uDir)) * (.25 + .75 * aSeed);
        vec4 v = viewMatrix * vec4(p, 1.);
        gl_Position = projectionMatrix * v;
        gl_PointSize = uPx * (2. + aSeed * aSeed * 4.) * 9. / -v.z;
      }`,
    fragmentShader: `uniform vec3 uCol; varying float vA;
      void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(uCol * smoothstep(.5, .05, d) * vA * .55, 1.); }`
  });
  const pts = new THREE.Points(g, m);
  pts.frustumCulled = false;
  scene.add(pts);
  return { points: pts, uniforms: U };
}

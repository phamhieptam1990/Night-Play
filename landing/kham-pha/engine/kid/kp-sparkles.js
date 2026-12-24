// Đốm sáng lung linh quanh máy quay cho chế độ bé ở vùng tối: MỘT lệnh vẽ (Points), nhấp nháy trong shader.
export function createSparkles(THREE, scene, { count = 90, color = 0xbdefff } = {}) {
  const pos = new Float32Array(count * 3), ph = new Float32Array(count);
  for (let i = 0; i < count; i++) { pos.set([Math.random() - 0.5, Math.random() - 0.5, Math.random()], i * 3); ph[i] = Math.random(); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('ph', new THREE.BufferAttribute(ph, 1));
  const uni = { uT: { value: 0 }, uA: { value: 0 }, uPx: { value: 1 }, uColor: { value: new THREE.Color(color) } };
  const mat = new THREE.ShaderMaterial({ uniforms: uni, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float ph; uniform float uT, uPx; varying float vA;
      void main() { vec3 p = position; p.y = fract(p.y + uT * 0.008 * (0.5 + ph)) - 0.5; p.x += sin(uT * 0.3 + ph * 30.0) * 0.012;
        float d = 2.0 + p.z * 9.0; vec4 mv = vec4(p.x * d * 1.5, p.y * d * 1.1, -d, 1.0); gl_Position = projectionMatrix * mv;
        vA = 0.25 + 0.75 * pow(0.5 + 0.5 * sin(uT * (0.9 + ph) + ph * 60.0), 3.0); gl_PointSize = uPx * (3.0 + 7.0 * fract(ph * 7.0)) * (0.7 + 0.5 * vA); }`,
    fragmentShader: `uniform float uA; uniform vec3 uColor; varying float vA;
      void main() { vec2 q = gl_PointCoord - 0.5; float r = length(q) * 2.0; if (r > 1.0) discard;
        float g = pow(1.0 - r, 2.2) + 0.35 * max(0.0, 1.0 - abs(q.x) * 18.0) * (1.0 - r) + 0.35 * max(0.0, 1.0 - abs(q.y) * 18.0) * (1.0 - r);
        gl_FragColor = vec4(uColor, g * vA * uA); }` });
  const obj = new THREE.Points(geo, mat); obj.frustumCulled = false; obj.renderOrder = 8; obj.visible = false; scene.add(obj);
  return {
    obj,
    update(dt, camera, amount, still = false) {
      uni.uA.value += (amount - uni.uA.value) * Math.min(1, dt * 2);
      obj.visible = uni.uA.value > 0.01; if (!obj.visible) return;
      uni.uT.value += dt * (still ? 0.15 : 1); uni.uPx.value = Math.min(2, window.devicePixelRatio || 1);
      obj.position.copy(camera.position); obj.quaternion.copy(camera.quaternion);
    }
  };
}

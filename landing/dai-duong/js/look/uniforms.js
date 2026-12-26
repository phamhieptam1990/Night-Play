// Một bộ uniform chung cho nền nước, vật liệu đã vá, hạt và hậu kỳ (đổi một chỗ, mọi shader thấy).
export function makeUniforms(THREE) {
  const v = () => ({ value: new THREE.Vector3() }), c = () => ({ value: new THREE.Color() }), f = (x = 0) => ({ value: x });
  return {
    uDdTime: f(), uDdUp: c(), uDdHor: c(), uDdDown: c(), uDdSun: c(), uDdAbs: { value: new THREE.Vector3(0.05, 0.016, 0.008) },
    uDdSunDir: { value: new THREE.Vector3(0.28, 1, -0.45).normalize() }, uDdDens: f(0.03), uDdNear: f(11), uDdGlow: f(0.35),
    uDdCaus: f(), uDdEmis: f(1), uDdRim: c(), uDdHalo: f(0.07), uDdSurf: f(), uDdSurfY: f(8), uDdRays: f(),
    uDdLampPos: v(), uDdLampDir: v(), uDdLampCol: { value: new THREE.Color(0.8, 0.93, 1.0).multiplyScalar(7.4) }, uDdLamp: f(), uDdFill: f(), uDdIce: f()
  };
}

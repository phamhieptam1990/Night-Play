// Io núi lửa phun (cột phun hình ô cao ~400 km: Pele, Loki) và Enceladus phun băng từ cực Nam (vòi cao hàng trăm km nuôi vành E của Sao Thổ). Hiện tượng thật; hình dựng minh hoạ, số liệu theo NASA.
import { fx } from './vt-fx.js';
import { THREE, createStage, litSphere, plume, glowSprite, llv, loadTex } from './vt-fx-planet-kit.js';

const IO_X = `float n = f3(vL * 5.0), n2 = f3(vL * 9.0 + 3.0), n3 = f3(vL * 3.4 + 9.0); col = mix(vec3(0.93, 0.8, 0.36), vec3(0.82, 0.58, 0.2), n);
  col = mix(col, vec3(0.96, 0.94, 0.82), smoothstep(0.6, 0.76, n2)); col = mix(col, vec3(0.72, 0.26, 0.1), smoothstep(0.62, 0.82, n3) * 0.8);
  float dp = acos(clamp(dot(vL, uPele), -1.0, 1.0)), dl = acos(clamp(dot(vL, uLoki), -1.0, 1.0));
  col = mix(col, vec3(0.62, 0.09, 0.04), (1.0 - smoothstep(0.05, 0.16, dp)) * 0.85); col = mix(col, vec3(0.02, 0.015, 0.01), 1.0 - smoothstep(0.015, 0.05, dp));
  col = mix(col, vec3(0.04, 0.03, 0.02), (1.0 - smoothstep(0.05, 0.11, dl)) * 0.9); col += vec3(1.0, 0.35, 0.05) * (1.0 - smoothstep(0.0, 0.03, dl)) * 0.8 * lam * 0.0;`;
const ICE_X = `float st = 1.0 - smoothstep(-0.95, -0.62, vL.y); float cr = f3(vL * 14.0), cr2 = f3(vL * 40.0); col = mix(vec3(0.93, 0.96, 1.0), vec3(0.82, 0.87, 0.95), cr * 0.8);
  col *= 0.92 + 0.12 * cr2; float lines = pow(abs(sin(vL.x * 22.0 + f3(vL * 6.0) * 5.0)), 18.0); col = mix(col, vec3(0.42, 0.72, 0.9), lines * st * 0.85);`;

let S = null;
fx.register('io-nui-lua', {
  group: 'planet', real: true, title: { vi: 'Io: núi lửa phun cao 400 km', en: 'Io: volcano plume 400 km high' },
  blurb: { vi: 'Io là nơi có núi lửa hoạt động mạnh nhất Hệ Mặt Trời (hơn 400 miệng). Cột phun Pele/Loki bắn lưu huỳnh lên ~300–400 km rồi rơi xuống thành hình chiếc ô, vì Io gần như không có khí quyển. Phía sau là Sao Mộc. Hình dựng minh hoạ theo số liệu NASA.', en: 'Io is the most volcanic world in the Solar System (400+ vents). Plumes from Pele and Loki throw sulphur 300–400 km high, then fall back in an umbrella shape because Io has almost no atmosphere. Jupiter looms behind. Illustration based on NASA data.' },
  async enter(ctx) {
    const pele = llv(-18.7, 105), loki = llv(12.8, 52), cdir = new THREE.Vector3(0.966, 0, -0.259), jt = await loadTex('img/jupiter.webp');
    const stage = createStage(ctx, { fov: 42, dist: 2.5, minD: 0.7, maxD: 14, yaw: 1.83, pitch: 0.16, sun: [0.966, 0.12, -0.259], center: pele.clone().multiplyScalar(1.1).add(new THREE.Vector3(0, 0.1, 0)) });
    const io = litSphere(1, null, { rim: [1, 0.8, 0.4], rimK: 0.3, amb: 0.012, base: 'vec3(0.9)', decl: 'uniform vec3 uPele, uLoki;', uniforms: { uPele: { value: pele }, uLoki: { value: loki } }, extra: IO_X }); io.U.uSun.value.copy(stage.sun);
    const jup = litSphere(38.4, jt, { rim: [0.9, 0.75, 0.55], rimK: 0.3, amb: 0.02, seg: 64 }); jup.U.uSun.value.copy(stage.sun); jup.mesh.position.copy(cdir).multiplyScalar(-231).add(new THREE.Vector3(0, 30, 0)); jup.mesh.rotation.y = 2.2;
    const p1 = plume({ vent: pele, height: 0.22, spread: 0.36, ring: 0.85, n: 2600, life: 5, color: 0xffe2b4, size: 9 }), p2 = plume({ vent: pele, height: 0.2, spread: 0.08, ring: 0, n: 900, life: 5, color: 0xffd9a0, size: 10 }),
      p3 = plume({ vent: loki, height: 0.12, spread: 0.3, ring: 0.6, n: 1100, life: 4, color: 0xffb890, size: 8 });
    const glow = glowSprite(0xff7a30, 0.16, 0.9); glow.position.copy(pele).multiplyScalar(1.003); io.mesh.add(glow);
    stage.scene.add(io.mesh, jup.mesh); io.mesh.add(p1.points, p2.points, p3.points); S = { stage, io, jup, pl: [p1, p2, p3], glow };
  },
  update(dt, t) { if (!S) return; S.pl.forEach((p) => p.update(t)); S.glow.material.opacity = 0.7 + 0.3 * Math.sin(t * 3); S.stage.place(dt, t); },
  render() { return S ? S.stage.render() : false; },
  status() { return document.documentElement.lang === 'en' ? 'Pele plume ~400 km (real) · Jupiter behind · drag to look around' : 'Cột phun Pele ~400 km (thật) · Sao Mộc phía sau · kéo để nhìn quanh'; },
  exit() { if (!S) return; S.pl.forEach((p) => p.dispose()); S.io.dispose(); S.jup.dispose(); S.stage.dispose(); S = null; }
});

let E = null;
fx.register('sao-tho-enceladus', {
  group: 'planet', real: true, title: { vi: 'Enceladus phun băng', en: 'Enceladus ice geysers' },
  blurb: { vi: 'Cassini phát hiện vệ tinh nhỏ Enceladus (bán kính ~252 km) phun hơi nước và hạt băng từ các "vết nứt hổ" ở cực Nam, bay cao hàng trăm km và nuôi vành E của Sao Thổ. Dưới lớp băng có đại dương nước lỏng. Hình dựng minh hoạ.', en: 'Cassini found tiny Enceladus (radius ~252 km) venting water vapour and ice grains from "tiger stripe" fractures at its south pole, hundreds of km high, feeding Saturn\'s E ring. A liquid ocean lies under the ice. Illustration.' },
  async enter(ctx) {
    const cdir = new THREE.Vector3(Math.sin(0.9), 0, Math.cos(0.9)), st = await loadTex('img/saturn.webp');
    const stage = createStage(ctx, { fov: 40, dist: 7.5, minD: 2.2, maxD: 24, yaw: 0.9, pitch: -0.05, sun: [cdir.x, 0.2, cdir.z], center: [0, -1.0, 0] });
    const en = litSphere(1, null, { rim: [0.7, 0.85, 1], rimK: 0.5, amb: 0.015, base: 'vec3(0.9)', extra: ICE_X }); en.U.uSun.value.copy(stage.sun);
    const sat = litSphere(239, st, { rim: [1, 0.9, 0.7], rimK: 0.3, amb: 0.02, seg: 64 }); sat.U.uSun.value.copy(stage.sun); sat.mesh.position.copy(cdir).multiplyScalar(-944).applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.55).add(new THREE.Vector3(0, 40, 0));
    const pl = [-84, -81, -86, -79, -83].map((la, i) => plume({ vent: llv(la, i * 72 + 10), height: 1.9 + (i % 3) * 0.35, spread: 0.2 + (i % 2) * 0.08, ring: 0, n: 700, life: 6, color: 0xcfe6ff, size: 5.5 }));
    stage.scene.add(en.mesh, sat.mesh); pl.forEach((p) => en.mesh.add(p.points)); E = { stage, en, sat, pl };
  },
  update(dt, t) { if (!E) return; E.pl.forEach((p) => p.update(t)); E.stage.place(dt, t); },
  render() { return E ? E.stage.render() : false; },
  status() { return document.documentElement.lang === 'en' ? 'Vents at the south pole (real, Cassini) · Saturn behind · drag to rotate' : 'Vòi phun ở cực Nam (thật, Cassini) · Sao Thổ phía sau · kéo để xoay'; },
  exit() { if (!E) return; E.pl.forEach((p) => p.dispose()); E.en.dispose(); E.sat.dispose(); E.stage.dispose(); E = null; }
});

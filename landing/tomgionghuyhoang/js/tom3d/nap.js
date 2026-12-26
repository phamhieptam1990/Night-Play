// Chia việc nặng thành lát nhỏ để không chặn khung hình: nhường luồng, nạp sẵn mã vẽ / ảnh / lưới lên GPU từng món một.

/** nhường một nhịp (MessageChannel: không bị trình duyệt bóp như setTimeout) */
export const nhuong = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); r(); }; c.port2.postMessage(0); });

/** trả về hàm: đã chạy quá `ms` kể từ lần nhường trước thì nhường */
export function chiaNho(ms = 8) {
  let t = performance.now();
  return async () => {
    if (performance.now() - t < ms) return;
    await nhuong();
    t = performance.now();
  };
}

/** chạy một việc dạng generator; giá trị yield là Promise thì chờ nó, còn lại là điểm có thể nghỉ */
export async function chay(viec, dead, nhip = chiaNho()) {
  for (let r = viec.next(); !r.done; r = viec.next()) {
    if (r.value) await r.value; else await nhip();
    if (dead()) return;
  }
}

// chờ trình duyệt liên kết xong mã vẽ (KHR_parallel_shader_compile; máy không có thì isReady trả true ngay).
// Tự chờ thay vì compileAsync: huỷ cảnh giữa chừng không sinh lỗi.
function choMaVe(renderer, mats, dead) {
  return new Promise((r) => {
    const han = performance.now() + 4000;
    const xem = () => {
      if (dead() || performance.now() > han) return r();
      for (const m of mats) {
        const p = renderer.properties.get(m).currentProgram;
        if (p && !p.isReady()) return setTimeout(xem, 10);
      }
      r();
    };
    xem();
  });
}

// chờ qua một khung hình (tab ẩn thì không có khung: 50 ms)
const quaKhung = () => new Promise((r) => { requestAnimationFrame(() => setTimeout(r, 0)); setTimeout(r, 50); });

const LOP = 3;   // lớp máy quay riêng cho lượt vẽ nháp (lớp 1 đã dùng để dò chạm)

/** nạp sẵn mọi thứ dưới `goc` (đã nằm trong `scene`): ảnh, mã vẽ, lưới. `dich` là bộ đệm nháp cùng kiểu bộ đệm vẽ thật. */
export function* napLen(renderer, scene, camera, goc, dich, dead) {
  const ve = [], anh = new Set();
  goc.traverse((o) => {
    if (!o.geometry || !o.material) return;
    ve.push(o);
    for (const m of [].concat(o.material)) {
      for (const k in m) if (m[k]?.isTexture) anh.add(m[k]);
      for (const k in m.uniforms) if (m.uniforms[k].value?.isTexture) anh.add(m.uniforms[k].value);
    }
  });
  // không có KHR_parallel_shader_compile (Safari cũ): dịch mã vẽ sẽ chặn luồng, nên mỗi khung chỉ một món
  const songSong = renderer.extensions.has('KHR_parallel_shader_compile');
  const motMon = (tu) => (!songSong && performance.now() - tu > 6 ? quaKhung() : undefined);   // chỉ món nặng mới đợi một khung
  for (const t of anh) {
    if (t.image?.decode) yield t.image.decode().catch(() => {});   // Safari cũ nạp ảnh bằng thẻ img: giải mã trước
    if (t.image) renderer.initTexture(t);
    yield;
  }
  const mats = new Set();
  for (const o of ve) {
    const tu = performance.now();
    renderer.setRenderTarget(dich);
    renderer.compile(o, camera, scene).forEach((m) => mats.add(m));
    renderer.setRenderTarget(null);
    yield motMon(tu);
  }
  yield choMaVe(renderer, mats, dead);
  // vẽ nháp từng món: đưa lưới lên GPU và tạo sẵn trạng thái vẽ
  const cam = camera.clone();
  cam.layers.set(LOP);
  scene.traverse((o) => { if (o.isLight) o.layers.enable(LOP); });
  for (const o of ve) {
    const an = [];
    for (let a = o; a; a = a.parent) if (!a.visible) { an.push(a); a.visible = true; }
    const cull = o.frustumCulled;
    o.frustumCulled = false;
    o.layers.enable(LOP);
    const tu = performance.now();
    renderer.setRenderTarget(dich);
    renderer.render(scene, cam);
    renderer.setRenderTarget(null);
    o.layers.disable(LOP);
    o.frustumCulled = cull;
    for (const a of an) a.visible = false;
    yield motMon(tu);
  }
}

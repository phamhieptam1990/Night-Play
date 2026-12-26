// Các cảnh tự dựng (chặng 2–5): dựng từng lát lúc rảnh (hoặc gấp khi sắp cuộn tới), hiện/ẩn theo p.
// Không bao giờ dựng ngay trong lúc vẽ khung: cảnh chưa xong thì để trống, xong thì hiện dần.
import { makeLarvae } from './st-larvae.js';
import { makePL } from './st-pl.js';
import { makeTransport } from './st-transport.js';
import { makePond } from './st-pond.js';
import { presence } from './poses.js';

const MAKERS = { 2: makeLarvae, 3: makePL, 4: makeTransport, 5: makePond };
const LAT = 6;   // ms mỗi lát

/** nap(group): generator nạp sẵn lên GPU; chayDuoc(): cảnh đang chạy (không ẩn, không tạm dừng) */
export function makeStages(scene, nap, chayDuoc) {
  const built = {}, ra = {}, viec = {}, cho = new Set();
  let bat = false, timer = 0, idle = 0, raf = 0, toi = 0;

  function* dung(k) {
    const fade = { value: 1 }, s = yield* MAKERS[k](fade);
    s.fade = fade;
    s.group.visible = false;
    scene.add(s.group);
    yield;
    yield* nap(s.group);
    built[k] = s;
  }
  // cảnh sắp tới trước, cảnh đã qua sau
  const chon = () => {
    let best = 0, diem = Infinity;
    for (const k of [2, 3, 4, 5]) {
      if (built[k] || cho.has(k)) continue;
      const d = k >= toi - 0.5 ? Math.abs(k - toi) : 10 + toi - k;
      if (d < diem) { diem = d; best = k; }
    }
    return best;
  };
  /** làm tiếp cảnh k tới hết hạn (han = 0: làm một mạch) */
  function lam(k, han) {
    viec[k] ||= dung(k);
    for (;;) {
      const r = viec[k].next();
      if (r.done) return;
      if (r.value && han) { cho.add(k); r.value.then(() => cho.delete(k)); return; }
      if (han && performance.now() >= han) return;
    }
  }
  function nghi() { clearTimeout(timer); cancelAnimationFrame(raf); window.cancelIdleCallback?.(idle); timer = raf = idle = 0; }
  function hen() {
    if (!bat || timer || raf || idle || [2, 3, 4, 5].every((k) => built[k])) return;
    // sắp cuộn tới cảnh chưa xong: làm mỗi khung một lát; còn lại chờ lúc rảnh (Safari không có requestIdleCallback)
    if ([2, 3, 4, 5].some((k) => !built[k] && Math.abs(k - toi) < 1.2)) raf = requestAnimationFrame(buoc);
    else if (window.requestIdleCallback) idle = requestIdleCallback(buoc, { timeout: 400 });
    else timer = setTimeout(buoc, 40);
  }
  function buoc() {
    timer = raf = idle = 0;
    if (!chayDuoc()) { timer = setTimeout(buoc, 300); return; }
    const k = chon();
    if (k) lam(k, performance.now() + LAT);
    hen();
  }
  return {
    /** bắt đầu dựng trước (gọi sau khi tôm bơi vào xong, hoặc người xem đã cuộn đi) */
    prebuild() { if (!bat) { bat = true; hen(); } },
    /** chặng đang cuộn tới, để chọn cảnh cần dựng trước */
    huong(p) { if (p === toi) return; toi = p; if (bat && !raf) { nghi(); hen(); } },
    xong: () => [2, 3, 4, 5].every((k) => built[k]),
    /** dựng hết ngay (bộ chụp ảnh) */
    now() { nghi(); for (const k of [2, 3, 4, 5]) { if (!built[k]) lam(k, 0); ra[k] = 1; } },
    /** phần đã hiện của cảnh k (0 khi chưa dựng xong) */
    hien: (k) => (built[k] ? ra[k] ?? 0 : 0),
    update(dt, p, portrait) {
      for (const k of [2, 3, 4, 5]) {
        const s = built[k], co = presence(p, k);
        if (!s) continue;
        if (co <= 0.004) { s.group.visible = false; ra[k] = 1; continue; }
        ra[k] = Math.min(1, (ra[k] ?? 0) + dt / 0.4);
        const show = co * ra[k];
        s.group.visible = true;
        s.fade.value = show;
        // vào/ra từ phía xa để hai cảnh không chồng lên nhau
        // cảnh đã qua trôi sang trái, cảnh sắp tới vào từ phải
        s.group.position.set((p > k ? -1 : 1) * (1 - co) * 3.5, 0, -(1 - co) * (k >= 4 ? 2.5 : 5));
        s.update(dt, p, show, portrait);
      }
    },
    dispose() { bat = false; nghi(); },
  };
}

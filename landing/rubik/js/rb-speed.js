/* Chế độ Tốc độ + đo TPS. Bật: ~70 ms/nước không spring (anim.move {dur}), góc nhìn CỐ ĐỊNH chéo trên (khoá orbit), băng ký hiệu giữ nguyên.
 * Đo TPS luôn chạy (kể cả không bật Tốc độ): phiên mới sau 2,5 s không nhập; hiện "giờ · TPS" ở chip #rb-kp-stat (chỉ khi mở bàn phím
 * hoặc bật Tốc độ). TPS = (số nước - 1) / (nước cuối - nước đầu). Nguồn nước: sự kiện window 'rb:user-move' (mọi cách nhập tay).
 * API: RB.speed = { isOn(), set(v), toggle(), opts() -> tuỳ chọn cho anim.move, stats() -> {n,t,tps}, onChange(fn) }.
 * Không lưu giữa các lần mở (khoá góc nhìn dễ gây khó hiểu). */

const GAP = 2500, DUR = 70;
export function createSpeed({ scene, input }) {
  const chip = document.createElement('div'), subs = [];
  chip.id = 'rb-kp-stat'; chip.setAttribute('aria-live', 'off'); chip.innerHTML = '<b>0.00s</b><span>0.0 TPS</span>';
  (document.getElementById('rb-top-tools') || document.body).appendChild(chip);
  let on = false, ses = null, timer = 0;

  function stats() {
    if (!ses) return { n: 0, t: 0, tps: 0 };
    const end = performance.now() - ses.tl > GAP ? ses.tl : performance.now(), t = (end - ses.t0) / 1000;
    return { n: ses.n, t, tps: ses.n > 1 && ses.tl > ses.t0 ? (ses.n - 1) / ((ses.tl - ses.t0) / 1000) : 0 };
  }
  function paint() {
    const s = stats(); chip.firstChild.textContent = s.t.toFixed(2) + 's'; chip.lastChild.textContent = s.tps.toFixed(1) + ' TPS';
    if (ses && performance.now() - ses.tl > GAP) { clearInterval(timer); timer = 0; }
  }
  addEventListener('rb:user-move', (e) => {
    const t = e.detail.t; chip.classList.add('has');
    if (!ses || t - ses.tl > GAP) ses = { t0: t, tl: t, n: 0 };
    ses.n++; ses.tl = t; if (!timer) timer = setInterval(paint, 100); paint();
  });
  function setOn(v) {
    v = !!v; if (v === on) return; on = v;
    document.body.classList.toggle('rb-speed-on', on); input.setViewLock(on);
    if (on) { scene.setSpin(false); scene.setView({ yaw: -0.6, pitch: 0, zoom: 1 }); }
    subs.forEach((f) => f(on));
  }
  const api = {
    isOn: () => on, set: setOn, toggle() { setOn(!on); }, stats, onChange(f) { subs.push(f); },
    opts: () => (on ? { dur: DUR } : { speed: 2.6 })
  };
  window.RB.speed = api;
  return api;
}

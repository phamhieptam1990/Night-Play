// Chạm và kéo trên canvas: kéo ngang để xoay (vẫn cuộn dọc được nhờ pan-y), chạm để hỏi bộ phận.
export function bindTouch(canvas, { onDrag, onTap }) {
  const prev = canvas.style.touchAction;
  canvas.style.touchAction = 'pan-y';
  let down = null;
  const start = (e) => {
    if (!e.isPrimary || e.button > 0) return;
    down = { id: e.pointerId, x: e.clientX, y: e.clientY, last: e.clientX, drag: false, t: e.timeStamp };
  };
  const move = (e) => {
    if (!down || e.pointerId !== down.id) return;
    const dx = e.clientX - down.x, dy = e.clientY - down.y;
    if (!down.drag && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
      down.drag = true; down.last = e.clientX;
      try { canvas.setPointerCapture(e.pointerId); } catch { /* con trỏ đã nhả */ }
    }
    if (down.drag) { onDrag((e.clientX - down.last) / canvas.clientWidth); down.last = e.clientX; }
  };
  const up = (e) => {
    if (!down || e.pointerId !== down.id) return;
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
    if (!down.drag && moved < 10 && e.timeStamp - down.t < 600) {
      const r = canvas.getBoundingClientRect();
      onTap(e.clientX - r.left, e.clientY - r.top);
    }
    down = null;
  };
  const cancel = () => (down = null);
  const list = [['pointerdown', start], ['pointermove', move], ['pointerup', up], ['pointercancel', cancel]];
  for (const [n, f] of list) canvas.addEventListener(n, f, { passive: true });
  return () => { for (const [n, f] of list) canvas.removeEventListener(n, f); canvas.style.touchAction = prev; };
}

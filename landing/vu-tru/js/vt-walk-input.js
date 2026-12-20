// Điều khiển đi bộ dùng chung: cần ảo (sự kiện vt:walk-axis từ lớp UI), nút nhảy (vt:walk-jump), bàn phím WASD/mũi tên/Space, kéo để nhìn
// (cảm ứng: chỉ nửa phải màn hình; chuột: kéo bất kỳ đâu). Trả về trạng thái đọc mỗi khung.
export function createInput(canvas) {
  const st = { jx: 0, jy: 0, jump: false, look: { x: 0, y: 0 }, keys: new Set(), on: false }; const looks = new Map();
  const onAxis = (e) => { const d = e.detail || {}; st.jx = d.x || 0; st.jy = d.y || 0; }, onJump = () => { st.jump = true; };
  const key = (down) => (e) => { if (!st.on || e.target.closest && e.target.closest('input,textarea')) return; const k = e.code;
    if (/^(KeyW|KeyA|KeyS|KeyD|ArrowUp|ArrowDown|ArrowLeft|ArrowRight|Space)$/.test(k)) { e.preventDefault(); if (down) { st.keys.add(k); if (k === 'Space') st.jump = true; } else st.keys.delete(k); } };
  const kd = key(true), ku = key(false);
  function down(e) { if (!st.on) return; if (e.pointerType === 'touch' && e.clientX < innerWidth * 0.42) return; looks.set(e.pointerId, { x: e.clientX, y: e.clientY }); canvas.setPointerCapture?.(e.pointerId); }
  function move(e) { const p = looks.get(e.pointerId); if (!p) return; st.look.x += e.clientX - p.x; st.look.y += e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; }
  const up = (e) => { looks.delete(e.pointerId); };
  addEventListener('vt:walk-axis', onAxis); addEventListener('vt:walk-jump', onJump); addEventListener('keydown', kd); addEventListener('keyup', ku);
  canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  const has = (...c) => c.some((k) => st.keys.has(k));
  return {
    set on(v) { st.on = v; if (!v) { st.keys.clear(); looks.clear(); st.jx = st.jy = 0; st.jump = false; } }, get on() { return st.on; },
    // trục: x phải +, y tiến +; gộp cần ảo và bàn phím, độ dài tối đa 1
    axis() { let x = st.jx + (has('KeyD', 'ArrowRight') ? 1 : 0) - (has('KeyA', 'ArrowLeft') ? 1 : 0), y = st.jy + (has('KeyW', 'ArrowUp') ? 1 : 0) - (has('KeyS', 'ArrowDown') ? 1 : 0); const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } return { x, y }; },
    takeJump() { const j = st.jump; st.jump = false; return j; },
    takeLook() { const l = { x: st.look.x, y: st.look.y }; st.look.x = st.look.y = 0; return l; },
    dispose() { removeEventListener('vt:walk-axis', onAxis); removeEventListener('vt:walk-jump', onJump); removeEventListener('keydown', kd); removeEventListener('keyup', ku);
      canvas.removeEventListener('pointerdown', down); canvas.removeEventListener('pointermove', move); canvas.removeEventListener('pointerup', up); canvas.removeEventListener('pointercancel', up); },
  };
}

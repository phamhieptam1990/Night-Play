// Phim tràn màn (dùng chung Titanic + Vũ Trụ): đang kể thì nút điều khiển tự mờ sau IDLE ms, phụ đề hạ sát mép;
// chạm chỗ trống / rê chuột / bấm phím thì hiện lại.
// taoTranMan({ goc, nut, phuDe, dangKe, chan }) — goc: khung UI (đặt dải tối);
// nut: selector phần tử được mờ; phuDe(): phụ đề đang hiện?; dangKe(): đang kể; chan(): cấm mờ (đi bộ, sheet…).
// Trạng thái ở <html>: .pd-an (đang mờ) · .pd-cap (có phụ đề → dải tối) · .pd-chuot (mờ do chuột: ẩn con trỏ). Nút vẫn nằm trong cây trợ năng
// (chỉ opacity 0) nên focus/đọc màn hình vẫn tới được.
export const IDLE = 2500;
export function taoTranMan({ goc, nut, phuDe, dangKe, chan, chamCanh }) {
  const de = document.documentElement, dai = document.createElement('div'); dai.className = 'pd-dai'; dai.setAttribute('aria-hidden', 'true'); goc.prepend(dai);
  let last = performance.now(), ke = false, giu = false, tren = false, chuot = false, x = -1, y = -1, down = null;
  const trongNut = (el) => !!el?.closest?.('[data-pd-nut]');
  const phim = () => { const a = document.activeElement; return trongNut(a) && a.matches(':focus-visible'); };
  const dat = (an) => { de.classList.toggle('pd-an', an); de.classList.toggle('pd-chuot', an && chuot); };
  const hien = () => { last = performance.now(); dat(false); };
  function tick() {
    for (const e of document.querySelectorAll(nut)) if (!e.hasAttribute('data-pd-nut')) e.setAttribute('data-pd-nut', '');
    de.classList.toggle('pd-cap', !!phuDe());
    const moi = !!dangKe() && !chan();
    if (moi !== ke) { ke = moi; hien(); }
    else if (giu) last = de.classList.contains('pd-an') ? last : performance.now(); // đang giữ/kéo: giữ nguyên trạng thái
    else if (!ke || tren || phim()) { last = performance.now(); dat(false); } else if (performance.now() - last >= IDLE) dat(true);
  }
  addEventListener('pointerdown', (e) => {
    giu = true; chuot = e.pointerType === 'mouse'; down = { x: e.clientX, y: e.clientY, cho: !trongNut(e.target), canh: e.target.tagName === 'CANVAS' };
    if (!down.cho) hien(); if (down.canh) chamCanh?.();
  }, true);
  const nha = (e, tap) => {
    giu = false; const d = down; down = null; if (!d) return;
    if (tap && d.cho && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 10) hien(); else if (!de.classList.contains('pd-an')) last = performance.now();   // xoay/kéo cảnh: không hiện nút
  };
  addEventListener('pointerup', (e) => nha(e, true), true); addEventListener('pointercancel', (e) => nha(e, false), true);
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || (e.clientX === x && e.clientY === y)) return;
    x = e.clientX; y = e.clientY; chuot = true; tren = trongNut(e.target); if (!giu) hien();
  }, true);
  addEventListener('wheel', (e) => { if (trongNut(e.target)) hien(); }, { capture: true, passive: true });
  addEventListener('keydown', () => { chuot = false; hien(); }, true); addEventListener('focusin', (e) => { if (trongNut(e.target)) hien(); }, true);
  document.addEventListener('mouseleave', () => { tren = false; });
  setInterval(tick, 200); tick();
  return { hien, an: () => de.classList.contains('pd-an') };
}

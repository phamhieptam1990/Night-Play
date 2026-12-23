// Nối tab Xác tàu với chế độ lặn/so sánh: nạp lười tt-wreck*.js khi bấm nút (sự kiện 'tt-wreck'). ?wreck=dive|dive-skip|cmp[-bow|-props|-bridge] để vào thẳng (kiểm/chụp ảnh).
import './tt-log-store.js';                                   // ghi dấu khu đã đến (tt:zone) cho Sổ hành trình ngay từ đầu
export function bindWreck(ctx) {
  const run = async (mode) => {
    const [m, c] = mode.startsWith('cmp') ? [await import('./tt-wreck-cmp.js'), 'cmp'] : [await import('./tt-wreck.js'), 'dive'];
    const near = ctx.scene(); if (!near) return;
    const c0 = { ...ctx, scene: near };
    if (c === 'dive') m.startDive(c0, { skip: mode === 'dive-skip' }); else m.startCompare(c0, { place: mode.split('-')[1] || 'stair' });
  };
  document.addEventListener('tt-wreck', (e) => { const m = e.detail?.mode || 'dive'; run(m === 'rov' ? 'dive-skip' : m); });
  document.addEventListener('tt-act', (e) => { ctx.closeSheet?.(); import('./tt-act-ui.js').then((m) => m.open(e.detail?.page || 'hub', e.detail?.arg)); });   // lớp Máy móc/Thí nghiệm/Sổ (nút ở hub)
  const ap = new URLSearchParams(location.search).get('act'); if (ap) setTimeout(() => document.dispatchEvent(new CustomEvent('tt-act', { detail: { page: ap } })), 700);
  const q = new URLSearchParams(location.search).get('wreck'); if (q) setTimeout(() => run(q), 600);
}

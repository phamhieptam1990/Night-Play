// Nối tab Xác tàu với chế độ lặn/so sánh: nạp lười tt-wreck*.js khi bấm nút (sự kiện 'tt-wreck'). ?wreck=dive|dive-skip|cmp[-bow|-props|-bridge] để vào thẳng (kiểm/chụp ảnh).
export function bindWreck(ctx) {
  const run = async (mode) => {
    const [m, c] = mode.startsWith('cmp') ? [await import('./tt-wreck-cmp.js'), 'cmp'] : [await import('./tt-wreck.js'), 'dive'];
    const near = ctx.scene(); if (!near) return;
    const c0 = { ...ctx, scene: near };
    if (c === 'dive') m.startDive(c0, { skip: mode === 'dive-skip' }); else m.startCompare(c0, { place: mode.split('-')[1] || 'stair' });
  };
  document.addEventListener('tt-wreck', (e) => run(e.detail?.mode || 'dive'));
  const q = new URLSearchParams(location.search).get('wreck'); if (q) setTimeout(() => run(q), 600);
}

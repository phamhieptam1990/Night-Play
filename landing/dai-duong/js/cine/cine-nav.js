// Lịch sử trình duyệt (#id, nút Back thoát phim mà không kẹt) và phím tắt: ← → đổi loài, Space dừng/kể, Esc về đại dương.
export function bindHistory(onBack) {
  let ignore = 0;
  const bare = () => location.pathname + location.search;
  addEventListener('popstate', () => { if (ignore) { ignore--; return; } if (!history.state?.ddCine) onBack(); });
  return {
    enter(id) {
      const url = bare() + '#' + id;
      if (history.state?.ddCine) history.replaceState({ ddCine: 1 }, '', url);
      else { if (location.hash) history.replaceState(null, '', bare()); history.pushState({ ddCine: 1 }, '', url); }
    },
    leave() { if (history.state?.ddCine) { ignore++; history.back(); } }
  };
}
export function bindKeys(cine, card) {
  addEventListener('keydown', (e) => {
    if (!cine.active || document.querySelector('.kp-scrim') || !card.el.hidden || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'Escape') { e.preventDefault(); cine.close(); }
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); cine.step(e.key === 'ArrowLeft' ? -1 : 1); }
    else if (e.key === ' ' && !e.target.closest?.('button, a, input')) { e.preventDefault(); cine.toggleSay(); }
  }, true);
}

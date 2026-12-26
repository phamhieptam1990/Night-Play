// Lịch sử trình duyệt (#id, nút Back thoát phim mà không kẹt) và phím tắt: ← → đổi loài (mark: khoá trong history.state), Space dừng/kể, Esc thoát phim.
export function bindHistory(onBack, mark) {
  let ignore = 0;
  const bare = () => location.pathname + location.search;
  addEventListener('popstate', () => { if (ignore) { ignore--; return; } if (!history.state?.[mark]) onBack(); });
  return {
    enter(id) {
      const url = bare() + '#' + id;
      if (history.state?.[mark]) history.replaceState({ [mark]: 1 }, '', url);
      else { if (location.hash) history.replaceState(null, '', bare()); history.pushState({ [mark]: 1 }, '', url); }
    },
    leave() { if (history.state?.[mark]) { ignore++; history.back(); } }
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

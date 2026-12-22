/* rb-phase.js - thanh "pha" khi phát lời giải của khối 2×2 / 4×4 / 5×5: tên pha đang chạy (Tâm, Cạnh, Parity, 3×3, Tối ưu), tiến độ trong pha và các đoạn của mọi pha.
 * API: createPhase(player) -> { set(phases) }  (phases = [{ id, from, to }] chỉ số nước; rỗng/null = tắt). Tự cập nhật theo player.onChange, ẩn khi player đóng.
 * Khối bị thu lại một chút (class rb-phase-on + --phase-h) để chip không che khối. */
const lang = () => (window.RB.i18n && window.RB.i18n.lang) || document.documentElement.lang || 'vi';
const NAME = { centers: ['Tâm', 'Centers'], edges: ['Cạnh', 'Edges'], parity: ['Parity', 'Parity'], cube3: ['3×3', '3×3'], opt: ['Tối ưu', 'Optimal'] };
const label = (id) => (NAME[id] || [id, id])[lang() === 'en' ? 1 : 0];

export function createPhase(player) {
  const el = document.createElement('div'); el.id = 'rb-phase'; el.hidden = true; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite');
  el.innerHTML = '<div class="rbp-seg"></div><div class="rbp-row"><b class="rbp-name"></b><span class="rbp-n"></span></div>';
  document.body.appendChild(el);
  const seg = el.querySelector('.rbp-seg'), nameEl = el.querySelector('.rbp-name'), nEl = el.querySelector('.rbp-n');
  let phases = null, last = '';
  function fit(on) {
    document.body.classList.toggle('rb-phase-on', on);
    document.body.style.setProperty('--phase-h', on ? el.offsetHeight + 'px' : '0px');
    if (window.RB.scene) requestAnimationFrame(() => window.RB.scene.resize());
  }
  function render(st) {
    if (!phases || !st.active) { if (!el.hidden) { el.hidden = true; fit(false); } if (!st.active) phases = null; return; }
    const pos = st.pos, idx = Math.max(0, phases.findIndex((p) => pos <= p.to && (pos < p.to || p === phases[phases.length - 1]) ));
    const cur = phases[pos >= st.n ? phases.length - 1 : idx < 0 ? 0 : idx];
    const key = phases.map((p) => p.id).join() + '|' + pos + '|' + lang();
    if (key === last && !el.hidden) return; last = key;
    const done = pos >= st.n, k = phases.indexOf(cur);
    seg.innerHTML = phases.map((p, i) => '<i class="' + (done || i < k ? 'done' : i === k ? 'now' : '') + '"></i>').join('');
    nameEl.textContent = (phases.length > 1 ? (k + 1) + '/' + phases.length + ' · ' : '') + label(cur.id);
    nEl.textContent = done ? '✓' : Math.min(cur.to, Math.max(pos, cur.from)) - cur.from + '/' + (cur.to - cur.from);
    el.setAttribute('aria-label', label(cur.id) + ' ' + nEl.textContent);
    if (el.hidden) { el.hidden = false; fit(true); }
  }
  player.onChange(render);
  return { set(p) { phases = p && p.length ? p : null; last = ''; if (!phases) { el.hidden = true; fit(false); } } };
}

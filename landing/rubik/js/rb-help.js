/* Tờ "Giải giúp": nổi trên dải điều khiển, 2 kiểu (phân đoạn trên cùng, nhớ lựa chọn): "Kiểu người học" (rb-help-lbl.js, bộ giải từng lớp RB.lbl:
 * thanh 7 bước + lời giải thích + chạy từng bước) và "Tối ưu": lần đầu có thanh tiến trình khởi tạo bộ giải (~1.3 s); sau đó 2 lựa chọn:
 * "Gợi ý 1 nước" và "Giải cả khối" (Kociemba). Lỗi từ bộ giải (err.message tiếng Việt) hiện ngay trong tờ. Toast ngắn: toast(text).
 * Cỡ khối khác 3×3 (V21c): bỏ phân đoạn, chỉ còn ngăn "Tối ưu" nhưng giải bằng RB.nxnSolver (2×2 tối ưu; 4×4/5×5 rút gọn Tâm → Cạnh → Parity → 3×3); onSolve nhận thêm phases.
 * API: createHelp({ isSolved, onHint(move), onSolve(moves, phases) }) -> { open, close, toast, isOpen } */
import { createLearner } from './rb-help-lbl.js';
const lang = () => (window.RB.i18n && window.RB.i18n.lang) || document.documentElement.lang || 'vi';
const tr = (vi, en) => (lang() === 'en' ? en : vi);
const X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

export function createHelp({ isSolved, onHint, onSolve }) {
  const sh = document.createElement('div'); sh.id = 'rb-help'; sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-label', 'Giải giúp');
  sh.innerHTML = '<div class="rbh-card"><div class="rbh-head"><b class="rbh-ttl"></b><div class="rbh-seg" role="tablist" aria-label="Kiểu gợi ý">' +
    '<button type="button" role="tab" data-m="lbl"></button><button type="button" role="tab" data-m="opt"></button></div>' +
    '<button class="rbh-x" type="button" aria-label="Đóng">' + X + '</button></div>' +
    '<div class="rbh-pane" data-p="lbl" role="tabpanel"></div><div class="rbh-pane" data-p="opt" role="tabpanel">' +
    '<p class="rbh-msg" role="status" aria-live="polite"></p>' +
    '<div class="rbh-prog" role="progressbar" aria-label="Đang chuẩn bị bộ giải" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div>' +
    '<div class="rbh-row"><button class="rbh-btn" type="button" data-a="hint" aria-label="Gợi ý một nước">Gợi ý 1 nước</button>' +
    '<button class="rbh-btn fill" type="button" data-a="solve" aria-label="Giải cả khối">Giải cả khối</button></div></div></div>';
  document.body.appendChild(sh);
  const toastEl = document.createElement('div'); toastEl.id = 'rb-toast'; toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl);
  const msg = sh.querySelector('.rbh-msg'), prog = sh.querySelector('.rbh-prog'), bar = prog.querySelector('i'), btns = sh.querySelectorAll('[data-a="hint"],[data-a="solve"]');
  const tabs = sh.querySelectorAll('.rbh-seg button'), panes = sh.querySelectorAll('.rbh-pane');
  const learner = createLearner({ el: sh.querySelector('[data-p="lbl"]'), isSolved, onRun: onSolve });
  let open = false, busy = false, tt = 0, mode = 'lbl';
  try { if (localStorage.getItem('rb:help-mode') === 'opt') mode = 'opt'; } catch (e) { /* bỏ qua */ }
  function setMode(m, focus) {
    if (!big()) { mode = m; try { localStorage.setItem('rb:help-mode', m); } catch (e) { /* bỏ qua */ } }
    const eff = big() ? 'opt' : mode; sh.classList.toggle('rbh-n', big());
    tabs.forEach((t) => { const on = t.dataset.m === eff; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus({ preventScroll: true }); });
    panes.forEach((p) => { p.hidden = p.dataset.p !== eff; });
    if (eff === 'lbl') { if (open) learner.show(); } else { learner.hide(); if (open) prepare(); }
  }
  const labels = () => { tabs[0].textContent = tr('Kiểu người học', 'Learner style'); tabs[1].textContent = tr('Tối ưu', 'Optimal'); };
  const say = (t, err) => { msg.textContent = t; msg.classList.toggle('err', !!err); };
  const lock = (v) => { busy = v; btns.forEach((b) => { b.disabled = v; }); };
  function setProg(p) { const v = Math.round(Math.max(0, Math.min(1, p)) * 100); bar.style.width = v + '%'; prog.setAttribute('aria-valuenow', String(v)); }
  function toast(t) { toastEl.textContent = t; toastEl.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('on'), 2200); }
  const card = sh.querySelector('.rbh-card'), fit = () => {
    document.body.style.setProperty('--help-h', open ? card.offsetHeight + 'px' : '0px');
    if (window.RB.scene) requestAnimationFrame(() => window.RB.scene.resize());   // khối co lại vào vùng còn trống phía trên tờ
  };
  if (window.ResizeObserver) new ResizeObserver(fit).observe(card);
  const flag = (v) => { document.body.classList.toggle('rb-help-on', v); fit(); };
  function close() { open = false; sh.classList.remove('on'); flag(false); learner.hide(); }
  const dim = () => window.RB.dim.get(), big = () => dim() !== 3;
  const svReady = () => (big() ? window.RB.nxnSolver.isReady(dim()) : window.RB.solver.isReady());
  async function ready() {
    if (svReady()) return;
    prog.hidden = false; setProg(0); say('Đang chuẩn bị bộ giải, chỉ lần đầu thôi…');
    if (big()) await window.RB.nxnSolver.init(dim(), (p) => setProg(p)); else await window.RB.solver.init((p) => setProg(p));
    setProg(1);
  }
  async function run(kind) {
    if (busy) return; const sv = window.RB.solver, n = dim();
    if (isSolved()) { close(); toast('Khối đã xong rồi'); return; }
    lock(true);
    try {
      await ready(); prog.hidden = true; say('Đang tính lời giải…');
      const st = window.RB.anim.getState();
      if (n !== 3) {
        const r = await window.RB.nxnSolver.solve(n, st); close();
        if (!r.moves.length) toast('Khối đã xong rồi'); else if (kind === 'hint') onHint(r.moves[0]); else onSolve(r.moves, r.phases);
      } else if (kind === 'hint') { const m = await sv.hint(st); close(); if (m) onHint(m); else toast('Khối đã xong rồi'); }
      else { const mv = await sv.solve(st); close(); if (mv.length) onSolve(mv); else toast('Khối đã xong rồi'); }
    } catch (e) { prog.hidden = true; say(e && e.message ? e.message : 'Không giải được khối này', true); } finally { lock(false); }
  }
  btns.forEach((b) => b.addEventListener('click', () => run(b.dataset.a)));
  sh.querySelector('.rbh-x').addEventListener('click', close);
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) close(); });
  document.addEventListener('pointerdown', (e) => { if (open && !busy && !sh.contains(e.target) && !e.target.closest('#rb-b-solve')) close(); }, true);
  function prepare() {
    prog.hidden = true; say('Chọn cách bạn muốn được giúp.');
    if (svReady()) return;
    lock(true);
    ready().then(() => { prog.hidden = true; say('Chọn cách bạn muốn được giúp.'); })
      .catch((e) => { prog.hidden = true; say(e && e.message ? e.message : 'Không tải được bộ giải', true); })
      .finally(() => lock(false));
  }
  tabs.forEach((t) => t.addEventListener('click', () => setMode(t.dataset.m)));
  addEventListener('rb:dim', () => { if (open) close(); });
  sh.querySelector('.rbh-seg').addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); setMode(mode === 'lbl' ? 'opt' : 'lbl', true); }
  });
  labels(); addEventListener('rb:lang', labels); setMode(mode);
  return {
    open() {
      if (isSolved()) { toast('Khối đã xong rồi'); return; }
      open = true; sh.classList.add('on'); sh.querySelector('.rbh-ttl').textContent = tr('Giải giúp ', 'Solve for me ') + window.RB.dim.label(); flag(true); setMode(mode);
      (mode === 'lbl' && !big() ? sh.querySelector('[data-a="run"]') : btns[0]).focus({ preventScroll: true });
    },
    close, toast, isOpen: () => open
  };
}

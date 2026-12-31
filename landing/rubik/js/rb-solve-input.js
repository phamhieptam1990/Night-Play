/* rb-solve-input.js - tab "Giải": màn vào = thẻ hero "Quét bằng camera" (lối chính) + "Nhập tay"; nhập tay = tiêu đề mặt, 6 chip mặt (chấm màu tâm + vòng tiến độ),
 * lưới N×N nhãn dán bóng trên thân nhựa đen (chạm/kéo để tô, tâm khoá khi N lẻ), 6 chấm màu (vòng tiến độ n/N²) và MỘT nút "Giải"; Hoa văn / Xoá hết / Xem 3D nằm trong menu ⋯.
 * Cỡ N theo RB.dim (bộ chọn chung đầu tab, rb-size-seg.js): 3×3 = RB.validate + RB.solver (Kociemba); quét camera mọi cỡ (3×3 theo ô tâm, N khác: rb-scan-nxn.js); 2×2/4×4/5×5 = đủ N² ô mỗi màu rồi RB.nxnSolver (worker), phát bằng RB.playSolution.
 * Thứ tự ô = Kociemba / RB.nxn (U R F D L B x N² ô hàng-trước). Lưu 'rb-solve-cells' (3×3) / 'rb-solve-cells-N', 'rb-cb' (hoa văn).
 * API: RB.solveInput = { get()->chuỗi 6N² ('-' = chưa tô), set(chuỗi 6N²), reset(), say(text,kind), focus(mặt) }. Sự kiện 'rb:state-set' bắn khi khối 3D bị thay thế. */
import { COLORS as BASE } from './rb-materials.js';
import { tick } from './rb-haptic.js';
const COLORS = new Proxy({}, { get: (_, f) => ((window.RB.themes && window.RB.themes.colors()) || BASE)[f] });   // bộ màu đang chọn (RB.themes)

const host = document.getElementById('rb-screen-giai');
if (host && window.RB) {
  const RB = window.RB, FACES = 'URFDLB', NAME = { U: 'trắng', D: 'vàng', F: 'xanh lá', B: 'xanh dương', R: 'đỏ', L: 'cam' };
  const FACE_VI = { U: 'trên', R: 'phải', F: 'trước', D: 'dưới', L: 'trái', B: 'sau' };
  const GLYPH = { U: '●', D: '▲', F: '■', B: '◆', R: '✚', L: '★' };
  const N = () => RB.dim.get(), NN = () => N() * N(), isC = (k) => N() % 2 === 1 && k === (NN() - 1) / 2;   // ô tâm khoá (chỉ N lẻ)
  const key = () => (N() === 3 ? 'rb-solve-cells' : 'rb-solve-cells-' + N()), cbKey = 'rb-cb', hintKey = 'rb-solve-hint';
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } } };
  const blank = () => FACES.split('').map((f) => { const a = new Array(NN()).fill('-'); if (N() % 2) a[(NN() - 1) / 2] = f; return a.join(''); }).join('');
  let cells = [], cur = 'U', paint = null, busy = false, cb = store.get(cbKey) === '1', face = 'U', advance = false;
  function load() {   // nạp ô đã nhập của cỡ hiện tại (mỗi cỡ một khoá)
    cells = blank().split(''); const saved = store.get(key());
    if (saved && saved.length === 6 * NN() && /^[URFDLB-]+$/.test(saved)) { cells = saved.split(''); if (N() % 2) FACES.split('').forEach((f, i) => { cells[i * NN() + (NN() - 1) / 2] = f; }); }
  }
  load();
  const painted = () => cells.some((c, i) => c !== '-' && !isC(i % NN()));

  const svg = (p) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>';
  const poly = (o, a, b, i, j, c) => {   // nhãn dán (i,j) của một mặt khối đẳng cự: gốc o, hai hướng a,b
    const P = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([x, y]) => (o[0] + a[0] * x + b[0] * y).toFixed(1) + ',' + (o[1] + a[1] * x + b[1] * y).toFixed(1));
    return '<polygon points="' + P.join(' ') + '" style="fill:' + c + '"/>';
  };
  function art() {   // hình minh hoạ: khối đẳng cự + khung ngắm camera
    const A = [26, 15], B = [-26, 15], Cc = [0, 26], mix = 'UFRDLBRUFDLBUFRLDB';
    let s = '<polygon points="100,14 182,61 182,147 100,196 18,147 18,61" class="rbs-body"/>', n = 0;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      s += poly([100, 22], A, B, i, j, COLORS[mix[n % 18]]) + poly([22, 67], A, Cc, i, j, COLORS[mix[(n + 5) % 18]]) + poly([100, 112], [26, -15], Cc, i, j, COLORS[mix[(n + 11) % 18]]); n++;
    }
    return '<svg class="rbs-art" viewBox="0 0 200 212" aria-hidden="true"><g class="rbs-cube">' + s + '</g><path class="rbs-vf" d="M8 34V8h26M166 8h26v26M192 178v26h-26M34 204H8v-26"/></svg>';
  }
  let chips = '', sw = '';
  FACES.split('').forEach((f) => {
    chips += '<button type="button" class="rbs-mini" data-f="' + f + '" aria-pressed="false"><span class="rbs-mf" aria-hidden="true"></span><em>' +
      FACE_VI[f].replace(/^./, (c) => c.toUpperCase()) + '</em><b aria-hidden="true">✓</b></button>';
  });
  FACES.split('').forEach((f) => { sw += '<button type="button" class="rbs-sw" data-c="' + f + '" role="radio" aria-checked="false"><i aria-hidden="true">' + GLYPH[f] + '</i></button>'; });
  const camSvg = svg('<path d="M4 8h3l1.5-2h7L17 8h3v11H4z"/><circle cx="12" cy="13.5" r="3"/>');
  host.innerHTML =
    '<div class="rbs" id="rbs" data-v="hero"><div class="rbs-hero">' + art() +
    '<h2>Quét khối bằng camera</h2><p>Đưa từng mặt vào khung, máy tự chụp và nhận màu. Nhanh hơn chấm từng ô.</p><p class="rbs-real" data-k="scan"></p>' +
    '<button type="button" class="rbs-cta" id="rbs-scan" aria-label="Quét khối bằng camera">' + camSvg + '<span>Mở camera</span></button>' +
    '<button type="button" class="rbs-link" id="rbs-manual">Nhập tay</button></div>' +
    '<div class="rbs-edit"><div class="rbs-head"><h2 class="rbs-fn" id="rbs-fn"></h2><div class="rbs-hb">' +
    '<button type="button" class="rbs-ib" id="rbs-cam" aria-label="Quét khối bằng camera">' + camSvg + '</button>' +
    '<button type="button" class="rbs-ib" id="rbs-more" aria-haspopup="menu" aria-expanded="false" aria-label="Thêm tuỳ chọn">' + svg('<circle cx="5" cy="12" r="1.6"/><circle cx="12" ' +
      'cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>') + '</button></div>' +
    '<div class="rbs-menu" id="rbs-menu" role="menu" hidden>' +
    '<button type="button" role="menuitemcheckbox" id="rbs-cb" aria-checked="false" aria-label="Hoa văn cho người khó phân biệt màu">' + svg('<circle cx="12" cy="12" r="8"/><path ' +
      'd="M12 4v16M4 12h16"/>') + '<span>Hoa văn</span></button>' +
    '<button type="button" role="menuitem" id="rbs-view" aria-label="Xem khối đã nhập trên khối 3D">' + svg('<path d="M12 3l8 4.2v9.6L12 21l-8-4.2V7.2L12 3z"/><path d="M4 7.2l8 4.3 ' +
      '8-4.3M12 11.5V21"/>') + '<span>Xem 3D</span></button>' +
    '<button type="button" role="menuitem" id="rbs-clear" class="warn" aria-label="Xoá hết màu đã tô">' + svg('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>')
      + '<span>Xoá hết</span></button></div></div>' +
    '<div class="rbs-map" id="rbs-map" role="group" aria-label="Chọn mặt để nhập">' + chips + '</div>' +
    '<div class="rbs-gwrap"><div class="rbs-grid" id="rbs-grid" role="group"></div></div>' +
    '<p class="rbs-msg" id="rbs-msg" role="status" aria-live="polite"></p>' +
    '<div class="rbs-pal" id="rbs-pal" role="radiogroup" aria-label="Bảng màu để tô">' + sw + '</div>' +
    '<button type="button" class="rbs-go" id="rbs-go" aria-label="Giải khối này">' + svg('<path d="M12 3l1.8 4.6L18.5 9l-4.7 1.4L12 15l-1.8-4.6L5.5 9l4.7-1.4L12 3z"/>')
      + '<span>Giải</span><small class="rbs-real" data-k="real"></small></button></div></div>';
  const realNote = () => host.querySelectorAll('.rbs-real').forEach((p) => { p.textContent = RB.home.note(p.dataset.k); });
  realNote(); addEventListener('rb:lang', realNote);
  const root = host.querySelector('#rbs'), msg = host.querySelector('#rbs-msg'), grid = host.querySelector('#rbs-grid'), fn = host.querySelector('#rbs-fn'),
    menu = host.querySelector('#rbs-menu'), more = host.querySelector('#rbs-more');
  const sws = host.querySelectorAll('.rbs-sw'), minis = host.querySelectorAll('.rbs-mini'), goBtn = host.querySelector('#rbs-go');
  let btns = [];
  function layout() {   // dựng lại lưới nhập và hình thu nhỏ từng mặt theo cỡ N
    root.style.setProperty('--n', N()); root.dataset.n = N(); let h = '', u = '';
    for (let k = 0; k < NN(); k++) { h += '<button type="button" class="rbs-cell" data-k="' + k + '" data-c="-"></button>'; u += '<u></u>'; }
    grid.innerHTML = h; btns = grid.querySelectorAll('.rbs-cell'); minis.forEach((m) => { m.firstChild.innerHTML = u; });
  }

  function say(text, kind) { msg.textContent = text; msg.className = 'rbs-msg' + (kind ? ' ' + kind : ''); if (text) view('edit'); }
  const hello = () => { if (N() !== 3) say(''); else if (store.get(hintKey)) say(''); else say('Chạm hoặc kéo để tô màu. Ô giữa đã khoá.'); };
  function view(v) { root.dataset.v = v; if (v === 'edit') render(); }
  const counts = () => { const n = {}; FACES.split('').forEach((f) => { n[f] = 0; }); cells.forEach((c) => { if (n[c] !== undefined) n[c]++; }); return n; };
  const have = (f) => { let h = 0; const o = FACES.indexOf(f) * NN(); for (let k = 0; k < NN(); k++) if (cells[o + k] !== '-') h++; return h; };
  const faceDone = (f) => have(f) === NN();
  function render() {
    const n = counts(), o = FACES.indexOf(face) * NN(), nd = FACES.split('').filter(faceDone).length;
    btns.forEach((b, k) => {
      const c = cells[o + k];
      b.dataset.c = c; b.dataset.i = o + k; b.style.setProperty('--c', c === '-' ? 'transparent' : COLORS[c]);
      b.disabled = isC(k); b.setAttribute('aria-label', 'Hàng ' + (Math.floor(k / N()) + 1) + ', cột ' + (k % N() + 1) + ': ' + (c === '-' ? 'chưa tô' : NAME[c]) + (isC(k) ? ' (tâm, đã khoá)' : ''));
    });
    grid.setAttribute('aria-label', 'Mặt ' + FACE_VI[face] + (N() % 2 ? ', tâm ' + NAME[face] : ''));
    fn.textContent = 'Mặt ' + FACE_VI[face] + ' · ' + (FACES.indexOf(face) + 1) + '/6';
    minis.forEach((m) => {
      const f = m.dataset.f, done = faceDone(f), us = m.firstChild.children, mo = FACES.indexOf(f) * NN();
      for (let k = 0; k < NN(); k++) { const c = cells[mo + k]; us[k].style.background = c === '-' ? 'transparent' : COLORS[c]; us[k].dataset.e = c === '-' ? '1' : ''; }
      m.classList.toggle('done', done); m.setAttribute('aria-pressed', String(f === face));
      m.setAttribute('aria-label', 'Mặt ' + FACE_VI[f] + (done ? ', đã đủ ' + NN() + ' ô' : '') + (f === face ? ', đang chọn' : ''));
    });
    sws.forEach((s) => {
      const c = s.dataset.c; s.style.setProperty('--c', COLORS[c]); s.style.setProperty('--p', Math.min(n[c], NN()) / NN() * 100); s.setAttribute('aria-checked', String(c === cur));
        s.classList.toggle('over', n[c] > NN()); s.classList.toggle('full', n[c] === NN());
      s.setAttribute('aria-label', 'Màu ' + NAME[c] + ', đã tô ' + n[c] + ' trên ' + NN() + ' ô');
    });
    goBtn.dataset.ready = nd === 6 ? '1' : '';
    root.classList.toggle('cb', cb); host.querySelector('#rbs-cb').setAttribute('aria-checked', String(cb));
    store.set(key(), cells.join(''));
  }
  addEventListener('rb:set', (e) => { if (e.detail && e.detail.key === 'color') { render(); host.querySelector('.rbs-art').outerHTML = art(); } });   // đổi bộ màu: tô lại
  function nextFace() {
    const fi = FACES.indexOf(face);
    for (let d = 1; d < 6; d++) { const f = FACES[(fi + d) % 6]; if (!faceDone(f)) return f; }
    return null;
  }
  function setCell(i, c) {
    if (isC(i % NN()) || cells[i] === c) return;
    const was = faceDone(face); cells[i] = c; tick(6); if (!was && faceDone(face)) advance = true; render(); if (msg.classList.contains('err')) say('');
  }
  const cellAt = (x, y) => { const e = document.elementFromPoint(x, y); return e && e.classList && e.classList.contains('rbs-cell') ? e : null; };
  host.querySelector('#rbs-map').addEventListener('click', (ev) => { const m = ev.target.closest('.rbs-mini'); if (m) { face = m.dataset.f; render(); } });
  grid.addEventListener('pointerdown', (ev) => {
    const b = ev.target.closest('.rbs-cell'); if (!b || b.disabled) return;
    ev.preventDefault(); paint = true; if (!store.get(hintKey)) { store.set(hintKey, '1'); say(''); } try { grid.setPointerCapture(ev.pointerId); } catch (e) { /* bỏ qua */ }
    setCell(+b.dataset.i, cur);
  });
  grid.addEventListener('pointermove', (ev) => { if (!paint) return; const b = cellAt(ev.clientX, ev.clientY); if (b && !b.disabled) setCell(+b.dataset.i, cur); });
  const end = () => { paint = null; if (advance) { advance = false; const f = nextFace(); if (f) { face = f; render(); } } };
  grid.addEventListener('pointerup', end); grid.addEventListener('pointercancel', end);
  host.querySelector('#rbs-pal').addEventListener('click', (ev) => { const s = ev.target.closest('.rbs-sw'); if (s) { cur = s.dataset.c; render(); } });
  const scan = () => { if (RB.scan) RB.scan.open(); else say('Quét camera chưa sẵn sàng, hãy nhập tay.', 'err'); };
  host.querySelector('#rbs-scan').addEventListener('click', scan); host.querySelector('#rbs-cam').addEventListener('click', scan);
  host.querySelector('#rbs-manual').addEventListener('click', () => { view('edit'); hello(); });
  function onDim() { load(); face = 'U'; layout(); if (N() !== 3) { view('edit'); hello(); } else { say(''); view(painted() ? 'edit' : 'hero'); } render(); }
  addEventListener('rb:dim', onDim);
  const closeMenu = () => { menu.hidden = true; more.setAttribute('aria-expanded', 'false'); };
  more.addEventListener('click', (ev) => { ev.stopPropagation(); menu.hidden = !menu.hidden; more.setAttribute('aria-expanded',
    String(!menu.hidden)); if (!menu.hidden) menu.querySelector('button').focus(); });
  document.addEventListener('click', (ev) => { if (!menu.hidden && !menu.contains(ev.target)) closeMenu(); });
  host.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && !menu.hidden) { closeMenu(); more.focus(); } });
  host.querySelector('#rbs-cb').addEventListener('click', () => { cb = !cb; store.set(cbKey, cb ? '1' : '0'); render(); closeMenu(); });
  addEventListener('rb:reset', () => { cb = false; render(); });
  host.querySelector('#rbs-clear').addEventListener('click', () => { closeMenu(); reset(); say(''); });
  function reset() { cells = blank().split(''); face = 'U'; render(); }
  RB.sizeSeg.mount(host, { before: host.firstChild }).classList.add('top');   // bộ chọn cỡ chung (hàng đầu, cạnh nút ←)

  function check() {
    const blanks = cells.filter((c) => c === '-').length;
    if (blanks) { say('Còn ' + blanks + ' ô chưa tô màu. Tô hết ' + 6 * NN() + ' ô rồi bấm lại.', 'err'); return null; }
    return cells.join('');
  }
  function put(state) {
    if (RB.player && RB.player.isActive()) RB.player.close();
    RB.anim.setState(state, RB.home.WHITE); window.dispatchEvent(new CustomEvent('rb:state-set', { detail: { state } }));
    RB.ui.select('choi');
  }
  host.querySelector('#rbs-view').addEventListener('click', () => {
    closeMenu(); const s = check(); if (!s || !RB.anim) return;
    put(s); say('Đã đặt khối vào tab Chơi.', 'ok');
  });
  async function solveN(s) {   // 2×2 / 4×4 / 5×5: đủ N² ô mỗi màu, rồi bộ giải trong worker (2×2 tối ưu, 4×4/5×5 rút gọn); khối sai -> bộ giải báo lỗi
    const n = N(), cnt = counts(), bad = FACES.split('').filter((f) => cnt[f] !== NN());
    if (bad.length) { say('Mỗi màu phải có đúng ' + NN() + ' ô: ' + bad.map((f) => NAME[f] + ' có ' + cnt[f]).join(', ') + '.', 'err'); return; }
    if (RB.nxn.make(n).isSolved(s)) { say('Khối này đã được giải xong rồi.', 'ok'); return; }
    busy = true; goBtn.setAttribute('aria-busy', 'true'); goBtn.disabled = true; say(RB.nxnSolver.isReady(n) ? 'Đang tính lời giải…' : 'Đang chuẩn bị bộ giải, vài giây thôi…', 'busy');
    try {
      const sol = await RB.nxnSolver.solve(n, s, RB.nxnSolver.isReady(n) ? null : (p) => say('Đang chuẩn bị bộ giải ' + Math.round(p * 100) + '%…', 'busy'));
      const r = RB.home.keep(RB.nxn.make(n), s, sol, RB.home.WHITE);
      put(s); hello(); if (r.moves.length && RB.playSolution) RB.playSolution(r.moves, r.phases);
    } catch (e) { say(e && e.message ? e.message : 'Không giải được khối này, kiểm tra lại màu đã nhập.', 'err'); }
    finally { busy = false; goBtn.removeAttribute('aria-busy'); goBtn.disabled = false; }
  }
  let pending = null;   // "Làm cùng khối thật" mượn lưới nhập tay: nút Giải đổi thành Làm cùng, trả màu cho bên gọi
  const goText = goBtn.querySelector('span');
  function forReal(fn) {
    pending = fn; view('edit'); goText.textContent = fn ? (RB.i18n && RB.i18n.lang === 'en' ? 'Guide me with this' : 'Làm cùng khối này') : 'Giải';
  }
  new MutationObserver(() => { if (pending && document.body.dataset.tab !== 'giai') { pending = null; goText.textContent = 'Giải'; } })
    .observe(document.body, { attributes: true, attributeFilter: ['data-tab'] });
  goBtn.addEventListener('click', async () => {
    if (busy) return; const s = check(); if (!s) return;
    if (pending && N() === 3) {
      const r = RB.validate(s); if (!r.ok) { say(r.message, 'err'); return; }
      const f = pending; pending = null; goText.textContent = 'Giải'; say(''); f(s); return;
    }
    if (N() !== 3) { solveN(s); return; }
    const v = RB.validate ? RB.validate(s) : { ok: true };
    if (!v.ok) { say(v.message + (v.errors && v.errors.length > 1 ? ' (và ' + (v.errors.length - 1) + ' lỗi khác)' : ''), 'err'); return; }
    if (RB.state.isSolved(s)) { say('Khối này đã được giải xong rồi.', 'ok'); return; }
    if (!RB.solver || !RB.anim) { say('Bộ giải chưa sẵn sàng, thử lại sau.', 'err'); return; }
    busy = true; goBtn.setAttribute('aria-busy', 'true'); goBtn.disabled = true; say(RB.solver.isReady() ? 'Đang tính lời giải…' : 'Đang chuẩn bị bộ giải, vài giây thôi…', 'busy');
    try {
      let r = await RB.solver.solve(s); if (r && r.moves) r = r.moves;
      put(s); hello();
      if (RB.player && r && r.length) RB.player.load(r, { autoplay: true });
    } catch (e) { say(e && e.message ? e.message : 'Không giải được khối này.', 'err'); }
    finally { busy = false; goBtn.removeAttribute('aria-busy'); goBtn.disabled = false; }
  });

  RB.solveInput = { forReal, say, focus(f) { if (FACES.includes(f)) { face = f; render(); } }, get: () => cells.join(''), set(s) { if (s && s.length === 6 * NN()) { cells = s.split(''); view('edit'); } },
    reset };
  layout(); view(N() !== 3 || painted() ? 'edit' : 'hero'); render(); if (N() !== 3 || painted()) hello();
}

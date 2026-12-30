/* rb-share.js - chia sẻ lời giải bằng link (V12). Hash URL nén gọn: #s=<công thức xáo>&m=<lời giải>&w=<nhịp>&t=<tổng ms>, mỗi nước = 1 ký tự (54 nước -> bảng 64 ký tự URL-an-toàn),
 * mỗi nhịp giữa hai nước = 1 ký tự (0-1,5 s bước 50 ms; trên đó bước 0,5 s). Mở link: sang tab Chơi, đặt khối theo công thức xáo và tự phát lại lời giải (RB.rec.replay) + dải thông tin.
 * API: RB.share = { encode(r) -> 's=..&m=..', decode(hash) -> r|null (r = {scr,m,w,total,valid}), url(r), share(r) (Web Share, lùi về chép link + toast), open(r) }.
 * r = { scr (chuỗi nước), m (chuỗi nước, có thể rỗng), w:[ms mốc từng nước], total }. valid = công thức + lời giải đưa khối về xong. UMD (lõi chạy được trong Node). */
(function (root, factory) {
  var node = typeof module === 'object' && module.exports, api = factory(node ? require('./rb-notation.js') : root.RB.notation, node ? require('./rb-state.js') : root.RB.state);
  if (node) module.exports = api; else { root.RB = root.RB || {}; root.RB.share = api; if (api.boot) api.boot(root); }
})(typeof self !== 'undefined' ? self : this, function (N, S) {
  var ALPH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', TOK = [], IDX = {};
  'URFDLB'.split('').concat('urfdlb'.split(''), 'MES'.split(''), 'xyz'.split('')).forEach(function (f) { ['', "'", '2'].forEach(function (s) { TOK.push(f + s); }); });
  TOK.forEach(function (m, i) { IDX[m] = ALPH.charAt(i); });
  function canon(m) { var p = N.split(m); return /^[URFDLB]w$/.test(p.face) ? N.join(p.face.charAt(0).toLowerCase(), p.turns) : m; }
  function enc(seq) { return N.parse(seq).map(function (m) { return IDX[canon(m)] || ''; }).join(''); }
  function dec(str) {
    var out = [], i, k;
    for (i = 0; i < str.length; i++) { k = ALPH.indexOf(str.charAt(i)); if (k < 0 || k >= TOK.length) return null; out.push(TOK[k]); }
    return out;
  }
  function q(ms) { return ms <= 1500 ? Math.round(ms / 50) : Math.min(63, 31 + Math.round((ms - 1500) / 500)); }
  function uq(c) { return c <= 30 ? c * 50 : 1500 + (c - 31) * 500; }
  function encode(r) {
    var w = '', ts = r.w || [], i;
    for (i = 0; i < ts.length; i++) w += ALPH.charAt(q(ts[i] - (i ? ts[i - 1] : ts[0])));
    return 's=' + enc(r.scr) + '&m=' + enc(r.m || '') + (w ? '&w=' + w : '') + '&t=' + Math.round(r.total || 0);
  }
  function decode(hash) {
    var h = String(hash || '').replace(/^#/, ''), kv = {}, scr, m, ts = [], acc = 0, i, st, total;
    h.split('&').forEach(function (p) { var e = p.indexOf('='); if (e > 0) kv[p.slice(0, e)] = p.slice(e + 1); });
    if (kv.s === undefined || kv.s.length > 60 || (kv.m || '').length > 500) return null;
    scr = dec(kv.s); m = dec(kv.m || ''); if (!scr || !m) return null;
    for (i = 0; i < m.length; i++) { acc += i ? uq(Math.max(0, ALPH.indexOf((kv.w || '').charAt(i)))) : 0; ts.push(acc); }
    total = Math.max(0, parseInt(kv.t, 10) || 0); if (ts.length && total < ts[ts.length - 1]) total = ts[ts.length - 1];
    st = S.applySeq(S.applySeq(S.SOLVED, scr), m);
    return { scr: scr.join(' '), m: m.join(' '), w: ts, total: total, valid: S.isSolved(st) || m.length === 0 };
  }
  function url(r, loc) { loc = loc || (typeof location !== 'undefined' ? location : { origin: '', pathname: '' }); return loc.origin + loc.pathname + '#' + encode(r); }
  return { encode: encode, decode: decode, url: url, TOK: TOK, boot: typeof document === 'undefined' ? null : boot };

  function boot(win) {
    var RB = win.RB, api = RB.share, ban = null, t = function (a, b) { return RB.tt(a, b); };
    api.share = function (r) {
      var u = api.url(r), txt = t('Lời giải Rubik ' + RB.panel.fmt(r.total) + 's trên Rubik 3D', 'Rubik solve ' + RB.panel.fmt(r.total) + 's on Rubik 3D');
      function copy() {
        var done = function () { RB.panel.toast('Đã chép link', 'Link copied'); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(done, legacy); else legacy();
        function legacy() {
          var a = document.createElement('textarea'); a.value = u; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;left:-999px;top:0'; document.body.appendChild(a);
            a.select();
          try { document.execCommand('copy'); done(); } catch (e) { RB.panel.toast('Không chép được link', 'Could not copy the link'); } a.remove();
        }
      }
      if (navigator.share) navigator.share({ title: 'Rubik 3D', text: txt, url: u }).catch(function (e) { if (!e || e.name !== 'AbortError') copy(); }); else copy();
    };
    function closeBan() { if (ban) { ban.remove(); ban = null; } try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* bỏ qua */ } }
    api.open = function (r) {
      RB.ui.select('choi'); closeBan();
      ban = document.createElement('div'); ban.className = 'rba-hud rba-ban'; ban.setAttribute('role', 'status');
      var mv = r.m ? RB.analyze.metric(r.m) : 0, dare = !r.m;   // không kèm lời giải = lời thách giải cùng khối xáo
      ban.innerHTML = '<span class="rba-hk">' + RB.panel.esc(dare ? t('Bạn được thách', 'You are challenged') : t('Lời giải chia sẻ', 'Shared solve')) + '</span><b class="rba-ht">' +
        (dare ? RB.panel.esc(t('Giải khối này', 'Solve this cube')) + (r.total ? ' · ' + RB.panel.fmt(r.total) + (r.total < 60000 ? 's' : '') : '')
          : RB.panel.fmt(r.total) + 's' + (mv ? ' · ' + mv + ' ' + t('nước', 'moves') : '')) + '</b>' +
        (r.m ? '<button type="button" class="rba-hb" data-a="an">' + RB.panel.esc(t('Phân tích', 'Analyze')) + '</button>' : '') + '<button type="button" class="rba-hx" data-a="x" aria-label="' +
        RB.panel.esc(t('Đóng', 'Close')) + '">' + RB.panel.icon('x') + '</button>';
      ban.addEventListener('click', function (e) { var b = e.target.closest('[data-a]'); if (!b) return; if (b.dataset.a === 'x') closeBan(); else RB.analyzeUI.open(r); });
      document.body.appendChild(ban);
      if (r.m) RB.rec.replay(r); else RB.rec.setCube(r.scr);
    };
    function go() {
      var r = /^#s=/.test(location.hash) ? api.decode(location.hash) : null;
      if (!r) return;
      if (!r.valid) { RB.panel.toast('Link lời giải không hợp lệ', 'This solve link is not valid'); return; }
      api.open(r);
    }
    (function wait(n) { if (RB.rec && RB.anim && RB.ui && RB.analyzeUI && RB.player) setTimeout(go, 400); else if (n < 100) setTimeout(function () { wait(n + 1); }, 100); })(0);
    win.addEventListener('hashchange', go);
  }
});

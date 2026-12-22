/* rb-analyze-ui.js - màn "Phân tích lời giải" (V7) và thẻ kết quả sau khi giải. Dữ liệu từ RB.analyze.phases (lời giải r của RB.rec).
 * API: RB.analyzeUI = { open(r), result(r), rowsHtml(ph) }. Màn: 3 ô số (thời gian / số nước / TPS), so với lời giải máy (RB.solver, gần tối ưu),
 * biểu đồ thanh ngang 7 pha (chữ thập, 4 cặp F2L, OLL, PLL: thời gian · số nước · TPS), nút Xem lại 3D (băng ký hiệu chia nhóm theo pha) và Chia sẻ. */
(function () {
  var RB = window.RB = window.RB || {}, P = RB.panel, t = function (a, b) { return RB.tt(a, b); }, esc = function (s) { return P.esc(s); };
  var LAB = { cross: ['Chữ thập', 'Cross'], f2l1: ['F2L cặp 1', 'F2L pair 1'], f2l2: ['F2L cặp 2', 'F2L pair 2'], f2l3: ['F2L cặp 3', 'F2L pair 3'], f2l4: ['F2L cặp 4', 'F2L pair 4'],
    oll: ['OLL (làm mặt trên cùng màu)', 'OLL (orient last layer)'], pll: ['PLL (xếp lại lớp cuối)', 'PLL (permute last layer)'] };
  var GRP = { cross: 1, f2l1: 2, f2l2: 2, f2l3: 2, f2l4: 2, oll: 3, pll: 4 };
  function tps(v) { return v > 0 ? v.toFixed(1).replace('.', RB.i18n && RB.i18n.lang === 'en' ? '.' : ',') : '-'; }
  function tile(l, v) { return '<div><span>' + esc(l) + '</span><b>' + esc(v) + '</b></div>'; }
  function rowsHtml(ph) {
    return '<ol class="rba-ph">' + ph.rows.map(function (x) {
      var w = ph.ms > 0 ? Math.max(x.ms > 0 ? 2 : 0, Math.round(x.ms / ph.ms * 100)) : 0, skip = x.raw === 0;
      return '<li class="g' + GRP[x.id] + '"><div class="rba-r1"><span>' + esc(t(LAB[x.id][0], LAB[x.id][1])) + '</span><b>' + (skip ? '-' : P.fmt(x.ms) + 's') + '</b></div>' +
        '<div class="rba-bar" aria-hidden="true"><i style="width:' + w + '%"></i></div>' +
        '<div class="rba-r3">' + (skip ? esc(t('Bỏ qua (đã xong sẵn)', 'Skipped (already done)')) : esc(x.moves + ' ' + t('nước', 'moves') + ' · ' + tps(x.tps) + ' TPS')) + '</div></li>';
    }).join('') + '</ol>';
  }
  function acts(r, close) {
    var b = document.createElement('div'); b.className = 'rba-acts';
    b.innerHTML = '<button type="button" class="rba-btn pri" data-a="play">' + P.icon('play') + '<span>' + esc(t('Xem lại 3D', 'Watch in 3D')) + '</span></button>' +
      '<button type="button" class="rba-btn" data-a="share">' + P.icon('share') + '<span>' + esc(t('Chia sẻ', 'Share')) + '</span></button>';
    b.addEventListener('click', function (e) {
      var a = e.target.closest('[data-a]'); if (!a) return;
      if (a.dataset.a === 'play') RB.rec.replay(r); else if (RB.share) RB.share.share(r);
    });
    return b;
  }
  function compare(el, r, mine) {
    el.textContent = t('Đang so với lời giải máy…', 'Comparing with the solver…');
    var st = RB.state.applySeq(RB.state.SOLVED, r.scr);
    RB.solver.solve(st).then(function (mv) {
      var d = mine - mv.length;
      el.textContent = t('Bạn đi ' + mine + ' nước, máy giải trong ' + mv.length + ' nước (gần tối ưu)' + (d > 0 ? ': dài hơn ' + d + ' nước.' : '.'),
        'You used ' + mine + ' moves; the solver needs ' + mv.length + ' (near-optimal)' + (d > 0 ? ': ' + d + ' more.' : '.'));
    }).catch(function () { el.hidden = true; });
  }
  function open(r) {
    var ph = RB.analyze.phases(r.scr, r.m, r.w || [], r.total);
    P.open({ mode: 'page', cls: 'rba-an', title: function () { return t('Phân tích lời giải', 'Solve analysis'); }, render: function (body, api) {
      body.innerHTML = '<div class="rba-sum">' + tile(t('Thời gian', 'Time'), P.fmt(ph.ms) + 's') + tile(t('Số nước', 'Moves'), String(ph.moves)) + tile('TPS', tps(ph.tps)) + '</div>' +
        '<p class="rba-cmp" role="status"></p><h3 class="rba-h">' + esc(t('Theo từng pha', 'By phase')) + '</h3>' +
        (ph.found ? rowsHtml(ph) : '<p class="rba-note">' + esc(t('Không nhận ra các pha CFOP trong lời giải này.', 'No CFOP phases were found in this solution.')) + '</p>') +
        '<p class="rba-note">' + esc(t('Pha tách tự động: nghỉ trước mỗi pha tính cho pha đó. Xoay cả khối (x y z) không tính nước.',
          'Phases are split automatically; a pause before a phase counts for that phase. Whole-cube rotations (x y z) are not counted.')) + '</p>';
      body.appendChild(acts(r, api.close)); compare(body.querySelector('.rba-cmp'), r, ph.moves);
    } });
  }
  function result(r) {
    var ph = RB.analyze.phases(r.scr, r.m, r.w || [], r.total);
    P.open({ mode: 'card', cls: 'rba-res', title: function () { return t('Giải xong!', 'Solved!'); }, render: function (body, api) {
      body.innerHTML = '<div class="rba-big">' + P.fmt(ph.ms) + '<small>s</small></div><div class="rba-sum">' + tile(t('Số nước', 'Moves'), String(ph.moves)) + tile('TPS', tps(ph.tps)) + '</div>';
      var a = acts(r), an = document.createElement('button'); an.type = 'button'; an.className = 'rba-btn';
        an.innerHTML = P.icon('chart') + '<span>' + esc(t('Phân tích', 'Analyze')) + '</span>';
      an.addEventListener('click', function () { open(r); }); a.appendChild(an); body.appendChild(a);
    } });
  }
  RB.analyzeUI = { open: open, result: result, rowsHtml: rowsHtml };
})();

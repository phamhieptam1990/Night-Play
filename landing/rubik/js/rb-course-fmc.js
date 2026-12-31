/* rb-course-fmc.js - thử thách FMC (Fewest Moves Challenge): khối xáo theo scramble của bài, người chơi giải với ÍT NƯỚC nhất (không tính giờ), rồi so với lời giải
 * tối ưu của RB.solver (Kociemba, gần tối ưu). Đếm mỗi nước người dùng đi (kể cả bàn phím chạm), hoàn tác trừ 1.
 * API: createFmc({ stages, anim, tape }) -> { run(unit) -> Promise<'done'|'exit'> }. Xong (khối giải được) = bài đạt, ghi store.setUnit(id, 2). */
import { store } from './rb-course-store.js';
import { tr } from './rb-lesson-run.js';

const INTERNAL = ['player', 'scramble', 'lesson', 'drill', 'setup', 'solve'];

export function createFmc({ stages, anim, tape }) {
  const RB = window.RB, S = RB.state;
  async function run(unit) {
    const start = RB.home.apply(unit.fmc.setup, null, RB.home.LESSON), nScr = unit.fmc.setup.split(' ').length;
    for (;;) {
      const r = await attempt(unit, start, nScr); if (r !== 'retry') return r;
    }
  }
  function attempt(unit, start, nScr) {
    return new Promise(async (resolve) => {
      const c = stages.begin(resolve); let n = 0, opt = 0, over = false;
      await stages.setCube(start); tape.setPlaceholder(tr('Giải bằng ít nước nhất', 'Solve in the fewest moves'));
      const hud = stages.hud, show = () => {
        hud.innerHTML = '<span class="rb-hd-t">' + tr('Số nước', 'Moves') + '</span><span class="rb-hd-nx" aria-live="polite">' + n
          + '</span><button class="rb-hd-x" data-a="reset" type="button">' +
          tr('Làm lại', 'Reset') + '</button><span class="rb-hd-hand">' + tr('Mục tiêu: càng ít càng tốt. Hoàn tác không tính.', 'Goal: as few as possible. Undos are not counted.')
            + '</span>';
      };
      hud.className = 'rb-cr-hud'; show(); stages.mode('play');
      if (RB.solver && RB.solver.solve) RB.solver.init().then(() => RB.solver.solve(start)).then((m) => { opt = m.length; }).catch(() => { opt = 0; });
      stages.watch((cm) => {
        if (over) return;
        if (cm.source === 'undo') n = Math.max(0, n - 1); else if (cm.source === 'redo') n += 1; else if (INTERNAL.indexOf(cm.source) < 0) n += 1;
        show(); if (n > 0 && S.isSolved(cm.state) && cm.source !== 'undo') finish();
      });
      hud.onclick = (e) => { if (e.target.closest('[data-a="reset"]')) c.end('retry'); };
      async function finish() {
        over = true; store.setUnit(unit.id, 2); const best = opt || nScr, d = n - best;
        const msg = d <= 0 ? tr('Bằng hoặc tốt hơn tối ưu của bộ giải!', 'Equal to or better than the solver!') : d <= 3 ? tr('Rất sát tối ưu!', 'Very close to optimal!')
          : d <= 8 ? tr('Tốt. Thử tìm khối 2×2×3 sớm hơn để bớt nước.', 'Good. Try finding a 2×2×3 block earlier to save moves.') : tr('Còn nhiều nước thừa, thử lại nhé.',
            'Plenty of spare moves, try again.');
        stages.mode('panel'); const p = stages.panel; p.setAttribute('aria-label', tr('Kết quả FMC', 'FMC result'));
        p.innerHTML = '<div class="rb-ad-res"><div class="rb-ad-big">' + n + '</div><div class="rb-ad-st"><b>' + tr('nước của bạn', 'your moves') + '</b><span>' + tr('Tối ưu: ',
          'Optimal: ') + best + (opt ? '' : tr(' (ước lượng)', ' (estimate)')) + '</span><span>' + msg +
          '</span></div></div><div class="rb-ad-acts"><button type="button" class="rb-cr-skip" data-a="retry">' + tr('Thử lại', 'Retry')
            + '</button></div><button class="rb-ad-go" data-a="end" type="button"><span>' + tr('Xong', 'Done') + '</span></button>';
        stages.publish(); p.onclick = (e) => { const a = e.target.closest('[data-a]'); if (a) c.end(a.dataset.a === 'retry' ? 'retry' : 'done'); };
      }
    });
  }
  return { run };
}

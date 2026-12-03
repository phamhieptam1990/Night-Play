"use strict";
/* Đấu Từ Đánh Quái — chống ĐỨNG MÀN (bảng câu hỏi biến mất, không bấm được): nếu một bước đánh/phản công lỗi hoặc kẹt quá lâu thì tự gỡ trạng thái phóng to/ẩn và đi tiếp sang câu kế. */
function recover(g) {
  if (!alive(g)) return; stopTimer(); const st = $("stage"); st.classList.remove("cine");
  ["heroW", "monW"].forEach(id => { const el = $(id); if (el) ["--tx", "--ty", "--ts"].forEach(k => el.style.removeProperty(k)); });
  ["hero", "mon"].forEach(id => { const el = $(id); if (el) el.classList.remove("hit", "atk", "lunge", "evo"); });
  if (g.hp <= 0) return lose(g);
  if (g.mhp <= 0) { g.kills++; g.pts += 40; g.mi++; if (g.mi >= g.L.m) return win(g); spawnMon(g, false); }
  g.qi = Math.min(g.qi + 1, g.qs.length - 1); try { showQ(g); } catch (e) { g.busy = false; }
}
const _answer = answer;
answer = function (i) {
  const g = Q_API.G; if (!g || g.over || g.busy || paused) return;
  try { _answer(i); } catch (e) { if (window.console) console.warn("duel answer", e); recover(g); }
};
const _correct = correct, _miss = miss;
correct = function (g) { return _correct(g).catch(e => { if (window.console) console.warn("duel correct", e); recover(g); }); };
miss = function (g, t) { return _miss(g, t).catch(e => { if (window.console) console.warn("duel miss", e); recover(g); }); };
let busySince = 0, busyG = null;
setInterval(() => {
  const g = Q_API.G; if (!g || g.over || paused || !g.busy) { busySince = 0; busyG = null; return; }
  if (busyG !== g || !busySince) { busyG = g; busySince = Date.now(); return; }
  if (Date.now() - busySince > 9000) { busySince = 0; recover(g); }
}, 1500);

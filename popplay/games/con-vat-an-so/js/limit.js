"use strict";
/* Con Vật Ăn Số — level cuối (level 10 = up 7, BẤT KHẢ): mỗi câu chỉ có 1,1 giây; hết giờ câu đó tính là trượt (🟨) và sang câu kế. Thắng level cần ăn đúng cả 10 câu ngay lần đầu. */
const ROUND_MS = 1100;
function roundLimit() {
  if (!G || G.up < 7 || G.daily || G.ch) return;
  clearTimeout(G.lmT); const id = G.id, r = G.r;
  G.lmT = setTimeout(() => {
    if (!G || G.id !== id || G.r !== r || G.over || G.busy) return;
    G.combo = 0; G.hist.push("y"); G.r++; G.tries = 0; upd(); $("cmb").hidden = true; sfx.pop();
    if (G.r >= ROUNDS) finish(); else nextRound();
  }, ROUND_MS);
}

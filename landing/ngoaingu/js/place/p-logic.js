/* Logic chấm Kiểm tra trình độ (thuần, không chạm DOM; test: scripts/ngoaingu/practice/test-placement.js). Dữ liệu: data/practice/en/placement.json (36 câu, 9/cấp).
   QUY TẮC (ghi rõ để chỉnh được):
   1) Thứ tự: dễ → khó (A1, A2, B1, B2), trong cấp giữ thứ tự tệp.
   2) DỪNG SỚM: sai LIÊN TIẾP >= STOP_RUN (4) câu trong CÙNG một cấp → dừng. (Chọn "Tôi không biết" tính là sai.)
   3) Cấp ĐẠT = trả lời đúng >= PASS (6) câu của 9 câu cấp đó. Cấp chưa được hỏi (do dừng sớm) = chưa đạt.
   4) Cấp ước lượng = cấp CAO NHẤT mà mọi cấp từ A1 tới nó đều đạt (liền mạch, tránh đoán may ở cấp cao). Không đạt A1 → vẫn là A1 (belowA1 = true).
   5) Điểm từng kỹ năng = đúng/đã trả lời của kỹ năng đó (chỉ tính câu đã làm). */
export const LEVELS = ["A1", "A2", "B1", "B2"];
export const SKILLS = ["vocab", "grammar", "read", "listen"];
export const PASS = 6;
export const STOP_RUN = 4;
export function order(items) {
  const rank = (x) => LEVELS.indexOf(x.level);
  return items.map((x, i) => [x, i]).sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1]).map((p) => p[0]);
}
export function createRun(items) { return { items: order(items), ans: [], stopped: false }; }
export const current = (run) => (isDone(run) ? null : run.items[run.ans.length]);
export const isDone = (run) => run.stopped || run.ans.length >= run.items.length;
export const isRight = (it, choice) => choice === it.a;
/* ghi một câu trả lời (choice = chỉ số lựa chọn, -1 = không biết); trả về run */
export function record(run, choice) {
  const it = current(run);
  if (!it) return run;
  run.ans.push({ id: it.id, choice, right: isRight(it, choice) });
  let streak = 0;
  for (let k = run.ans.length - 1; k >= 0 && !run.ans[k].right && run.items[k].level === it.level; k--) streak++;
  if (streak >= STOP_RUN) run.stopped = true;
  return run;
}
export function summarize(run) {
  const per = {}, sk = {};
  LEVELS.forEach((l) => (per[l] = { asked: 0, right: 0 }));
  SKILLS.forEach((s) => (sk[s] = { asked: 0, right: 0 }));
  run.ans.forEach((a, k) => {
    const it = run.items[k], p = per[it.level], s = sk[it.skill];
    p.asked++; if (a.right) p.right++;
    if (s) { s.asked++; if (a.right) s.right++; }
  });
  let level = null;
  for (const l of LEVELS) { if (per[l].right >= PASS) level = l; else break; }
  return { level: level || "A1", belowA1: !level, perLevel: per, skills: sk, stopped: run.stopped, answered: run.ans.length, total: run.items.length };
}
export const pct = (s) => (s.asked ? Math.round((100 * s.right) / s.asked) : null);

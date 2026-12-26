/* Cảnh 1: hỏi cô (khảo sát) rồi ghi tài liệu yêu cầu (phân tích). Cảnh 2: xếp nút trên bản giấy cho cô bấm thử (thiết kế). */
import { QUESTIONS, BUTTONS, NEEDS, known, missing, palette, screenIssues } from "./rules.js";

const LIMIT = 3;

export const needAct = (world) => ({
  title: "Hỏi cô căng tin",
  reset(S) { S.asked = []; S.spec = false; },
  render(api) {
    const S = api.S, n = S.asked.length, q = QUESTIONS.find((x) => x.id === S.asked[n - 1]);
    api.view(world.box(false), world.view);
    const back = { k: "back", label: "Tua lại, hỏi khác", tone: "back", wide: true, fn: api.rewind };
    if (S.spec) {
      const got = known(S).length, all = got === NEEDS.length;
      world.show({ screen: "spec", data: S, co: all ? "happy" : "think", em: all ? "happy" : "think" });
      api.say(all ? "Phân tích: ghi đủ việc app phải làm." : "Phân tích: còn ô trống vì em chưa hỏi.");
      api.bar(`Tài liệu yêu cầu: ${got}/3 việc cô cần.`, [{ ...back, wide: false }, { k: "next", label: "Sang thiết kế", tone: "main", fn: () => api.go(1) }]);
      return api.finish();
    }
    world.show({ screen: "ask", data: S, co: q ? (q.need ? "happy" : "wow") : "happy", em: q ? (q.need ? "think" : "happy") : "wow" });
    api.say(q ? q.a : "Cô căng tin: “Con làm cho cô cái app nha!”");
    const list = QUESTIONS.map((x) => ({ k: "q-" + x.id, label: x.q, on: S.asked.includes(x.id), off: n >= LIMIT || S.asked.includes(x.id),
      fn: () => { S.asked.push(x.id); api.render(); } }));
    if (n) {
      list.push({ k: "spec", label: "Ghi yêu cầu", tone: "main", fn: () => { S.spec = true; api.good(); api.render(); } });
      list.push({ k: "back", label: "Hỏi lại từ đầu", tone: "back", fn: api.rewind });
    }
    api.bar(n >= LIMIT ? "Cô vào giờ bán rồi. Ghi lại thôi." : n ? `Còn hỏi được ${LIMIT - n} câu.` : "Cô bận, chỉ hỏi được 3 câu.", list);
  },
});

export const designAct = (world) => ({
  title: "Vẽ màn hình trên giấy",
  reset(S) { S.screen = []; S.tried = false; },
  render(api) {
    const S = api.S, pal = palette(S);
    S.screen = S.screen.filter((x) => pal.includes(x));
    api.view(world.box(false), world.view);
    const issues = screenIssues(S), ok = !issues.length;
    if (S.tried) {
      world.show({ screen: "paper", data: { screen: S.screen, bad: !ok }, co: ok ? "happy" : "sad", em: ok ? "happy" : "think" });
      api.say(ok ? "Cô bấm thử giấy: “Ưng! Nhìn là biết.”" : issues[0]);
      const list = [{ k: "back", label: "Vẽ lại", tone: "back", fn: api.rewind },
        { k: "next", label: "Chia việc", tone: "main", fn: () => api.go(2) }];
      api.bar(ok ? "Sửa trên giấy rẻ hơn sửa trong mã." : issues.length > 1 ? `Còn ${issues.length} chỗ vướng.` : "Vẽ lại được, chưa tốn gì.", list);
      return api.finish();
    }
    world.show({ screen: "paper", data: { screen: S.screen }, co: "happy", em: "think" });
    api.say(S.screen.length ? "Thêm nữa, hay đưa cô bấm thử?" : "Thiết kế: xếp nút lên bản vẽ giấy.");
    const list = pal.map((id) => ({ k: "b-" + id, label: BUTTONS[id], on: S.screen.includes(id), off: !S.screen.includes(id) && S.screen.length >= 4,
      fn: () => { S.screen = S.screen.includes(id) ? S.screen.filter((x) => x !== id) : [...S.screen, id]; api.render(); } }));
    if (S.screen.length) list.push({ k: "try", label: "Đưa cô bấm thử", tone: "main", wide: true, fn: () => { S.tried = true; screenIssues(S).length ? api.bad() : api.good(); api.render(); } });
    const lost = missing(S).length;
    api.bar(lost === 3 ? "Chưa hỏi được gì, chỉ đoán thôi." : "Chạm theo thứ tự từ trên xuống.", list);
  },
});

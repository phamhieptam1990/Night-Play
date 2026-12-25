/* Cảnh 5: giao app cho cô (chuyển giao), ngày đầu dùng, rồi một tháng sau (bảo trì, vòng mới). */
import { problems } from "./rules.js";

export const shipAct = (world) => ({
  title: "Giao app cho cô",
  reset(S) { S.ship = ""; S.later = false; S.month = ""; },
  render(api) {
    const S = api.S, set = (k, v) => { S[k] = v; api.render(); };
    api.view(world.box(false), world.view);
    if (!S.ship) {
      world.show({ screen: "app", data: { screen: S.screen }, co: "think", em: "happy" });
      api.say("Chuyển giao: cô chưa dùng app bao giờ.");
      const go = (v) => () => { S.ship = v; if (problems(S).length) api.bad(); else api.good(); api.render(); };
      return api.bar("Em giao thế nào?", [
        { k: "guide", label: "Cài, nhập món, chỉ cô dùng", wide: true, fn: go("guide") },
        { k: "link", label: "Gửi link rồi về học", wide: true, fn: go("link") },
      ]);
    }
    if (!S.later) {
      const bad = problems(S), first = bad[0];
      world.show({ screen: "report", data: { list: bad }, co: first ? "sad" : "happy", em: first ? "sad" : "happy",
        crowd: first ? 4 : 1, crowdMood: first ? "sad" : "happy" });
      api.say(first ? first.t : "Ngày đầu: hàng ngắn hẳn, cô cười tít!");
      const list = [];
      if (first) list.push({ k: "fix", label: "Tua về sửa chỗ đó", tone: "back", fn: () => api.jump(first.scene) });
      list.push({ k: "later", label: "Một tháng sau", tone: "main", wide: !first, fn: () => set("later", true) });
      return api.bar(first ? "Chọn lúc trước giờ hiện ra ở đây." : "Khảo sát kĩ, thử kĩ, chỉ cô tận tay.", list);
    }
    if (!S.month) {
      world.show({ screen: "news", co: "wow", em: "think" });
      api.say("Cô bán thêm chè. Trên app chưa có!");
      return api.bar("App giao rồi. Giờ tính sao?", [
        { k: "maintain", label: "Thêm món, sửa lỗi", wide: true, fn: () => { api.good(); set("month", "fix"); } },
        { k: "drop", label: "Thôi, app xong rồi", wide: true, fn: () => { api.bad(); set("month", "drop"); } },
      ]);
    }
    const fix = S.month === "fix";
    world.show(fix ? { screen: "app", data: { screen: S.screen, extra: true }, co: "happy", em: "happy", crowd: 1 }
      : { screen: "stale", co: "sad", em: "sad" });
    api.say(fix ? "Bảo trì xong, cô góp ý thêm: vòng mới!" : "Món mới không có trên app, cô bỏ xó.");
    api.bar(fix ? "Bảo trì có thể mở một vòng phát triển mới." : "Không bảo trì thì phần mềm cũ dần.", [
      { k: "back", label: "Tua lại lúc giao", tone: "back", fn: api.rewind },
      { k: "next", label: "Xem đường đã đi", tone: "main", fn: () => api.go(5) },
    ]);
    api.finish();
  },
});

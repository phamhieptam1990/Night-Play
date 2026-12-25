/* Cảnh 6: dây bảy công đoạn, chạm đốt nào tua về đó. Cảnh 7: thẻ vai gợi ý theo lựa chọn (không chấm điểm). */
import { el } from "../core/ui.js";
import { chain } from "../core/career-chain.js";
import { shareCard } from "../core/career-card.js";
import { steps, suggest } from "./rules.js";

export const chainAct = (world) => {
  let picked = null;
  return {
    title: "Đường đã đi",
    render(api) {
      const S = api.S, list = steps(S), warn = list.findIndex((s) => s.state !== "ok");
      const at = picked ?? Math.max(0, warn), s = list[at];
      api.view(world.box(false), world.view);
      world.show({ screen: "chain", data: { states: list }, co: warn < 0 ? "happy" : "think", em: warn < 0 ? "happy" : "think" });
      api.say(warn < 0 ? "Bảy công đoạn nối nhau, trơn tru!" : "Chạm một đốt để xem và tua về.");
      const box = el("div", { class: "chainbox" }, [
        chain(list, at, (i) => { picked = i; api.render(); }),
        el("p", { class: "note", text: `${at + 1}. ${s.name}: ${s.t}` }),
      ]);
      api.bar(box, [
        { k: "rewind", label: "Tua về đây", tone: "back", fn: () => { picked = null; api.jump(s.scene); } },
        { k: "next", label: "Nhận thẻ vai", tone: "main", fn: () => api.go(6) },
      ]);
      api.finish();
    },
  };
};

export const cardAct = (world, { openBook, dare, restart }) => ({
  title: "Thẻ vai của em",
  render(api) {
    const S = api.S, me = suggest(S);
    const card = { kicker: "Thẻ vai gợi ý", role: me.name, name: me.name, why: me.why, traits: me.traits, color: me.color,
      marks: steps(S).map((x) => x.state),
      note: "Gợi ý vui theo lựa chọn trong truyện, không phải kết quả hướng nghiệp." };
    api.view(world.box(false), world.view);
    world.show({ screen: "card", data: { card }, co: "happy", em: "happy", crowd: 2 });
    api.say(me.id ? `Hợp vai: ${me.name}!` : "Em là tân binh của đội!");
    const share = (kind) => () => shareCard(kind, card, {
      footer: "Cái app của cô căng tin · Tin học 10", file: "the-vai", dareTitle: "Lập đội làm app không?",
      dareText: "Gửi link rủ bạn. Link chỉ mang tên vai, không có tên hay thông tin của em.",
      link: `${location.origin}${location.pathname}#t=${me.id || "new"}`,
    });
    api.bar("Gợi ý vui theo lựa chọn, không phải kết quả hướng nghiệp.", [
      { k: "photo", label: "Ảnh thẻ 9:16", fn: share("photo") },
      { k: "dare", label: "Rủ lập đội", fn: share("dare") },
      { k: "jobs", label: "Cơ hội nghề", tone: "main", fn: () => openBook("jobs") },
      { k: "again", label: "Chơi lại", tone: "back", fn: restart },
    ]);
    api.finish();
  },
});

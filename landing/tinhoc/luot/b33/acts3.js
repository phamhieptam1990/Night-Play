/* Cảnh 5: khách đổi ý (tố chất). Cảnh 6: bản đồ lối vào nghề, thẻ vai cho vui. */
import { el } from "../core/ui.js";
import { createBoard } from "../core/draw-board.js";
import { picture } from "../core/draw-render.js";
import { hitObj } from "../core/draw-geo.js";
import { obj } from "../core/draw-model.js";
import { guest, art } from "../core/draw-ui.js";
import { sketch, mapDoc, PLACES } from "./docs.js";
import { sharePoster, dare, roleOf } from "./share.js";

export const changeAct = {
  title: "Khách đổi ý",
  reset(S) { S.way = ""; S.asked2 = false; S.pick = -1; },
  render(api) {
    const S = api.S, back = { k: "back", label: "Tua lại", tone: "back", fn: api.rewind };
    if (S.way === "fight") {
      api.world.append(guest("sad", "“Thôi, cô đặt chỗ khác vậy.”"), art(sketch(0), "Bản cũ bị bỏ lại", "bad"));
      api.say("Cãi thắng mà mất đơn hàng.");
      api.bar("Nghề này cần kiên nhẫn nghe khách.", [back]);
      return api.finish(false);
    }
    if (S.way === "three") {
      const row = el("div", { class: "three", role: "group", "aria-label": "Ba bản phác" }, [0, 1, 2].map((n) => {
        const b = el("button", { type: "button", class: "sk", "data-k": "sk" + n, "aria-label": "Chọn bản " + (n + 1), "aria-pressed": String(S.pick === n),
          on: { click: () => { S.pick = n; api.good(); api.render(); } } }, [picture(sketch(n))]);
        return b;
      }));
      api.world.append(guest(S.pick < 0 ? "wow" : "happy", S.pick < 0 ? "“Ba bản lận hả? Để cô ngắm.”" : `“Bản ${S.pick + 1} nha. Ưng!”`), row);
      api.say(S.pick < 0 ? "Chạm bản khách nên lấy." : "Kiên nhẫn, sáng tạo, biết nhìn cái đẹp.");
      api.bar(S.pick < 0 ? "Mỗi bản một màu, một cách xếp." : "Ba tố chất người làm thiết kế cần.", [back]);
      if (S.pick >= 0) api.finish();
      return;
    }
    const asked = S.asked2;
    api.world.append(guest(asked ? "think" : "sad", asked ? "“Ấm hơn chút, mà cô chưa hình dung ra.”" : "“Thôi, cô không thích màu này nữa!”"),
      art(sketch(0), "Bản đang làm"));
    api.say(asked ? "Hỏi xong rõ hơn. Giờ làm gì?" : "Khách đổi ý phút chót. Em làm gì?");
    const set = (way) => () => { S.way = way; way === "fight" ? api.bad() : api.good(); api.render(); };
    const list = [{ k: "fight", label: "Cãi: “Cô chốt rồi mà!”", fn: set("fight") }];
    if (!asked) list.push({ k: "ask", label: "Hỏi: “Cô muốn sao ạ?”", fn: () => { S.asked2 = true; api.render(); } });
    list.push({ k: "three", label: "Phác ba bản", tone: "main", fn: set("three") });
    api.bar(null, list);
  },
};

export const mapAct = (hooks) => ({
  title: "Lối vào nghề",
  reset(S) { S.seen = []; S.place = ""; S.card = false; },
  render(api) {
    const S = api.S;
    if (S.card) {
      const r = roleOf(S);
      api.world.append(el("div", { class: "rolecard" }, [el("p", { class: "kicker", text: "Thẻ vai cho vui" }), el("h2", { text: r.name }),
        el("p", { text: r.why })]));
      api.say("Hồ sơ đầu tiên của em đó!");
      api.bar("Gợi ý vui, không phải kết quả hướng nghiệp.", [{ k: "photo", label: "Áp phích của em", tone: "main", fn: () => sharePoster(S) },
        { k: "dare", label: "Rủ bạn", fn: dare }, { k: "so", label: "Sổ tay", fn: hooks.openBook }, { k: "back", label: "Xem lại bản đồ", tone: "back", fn: () => { S.card = false; api.render(); } }]);
      return api.finish();
    }
    const host = el("div", {});
    api.world.append(host);
    const go = (id) => { S.place = id; if (!S.seen.includes(id)) S.seen.push(id); api.good(); api.render(); };
    createBoard(host, { doc: mapDoc(S.seen, S.place), label: "Bản đồ lối vào nghề: chạm một ngôi nhà", select: false,
      onTap: (p) => { const hit = PLACES.find((x) => hitObj(obj("rect", { x: x.x, y: x.y + 3, w: 34, h: 38 }), p[0], p[1])); if (hit) go(hit.id); } });
    const cur = PLACES.find((p) => p.id === S.place);
    api.say(cur ? cur.text : "Muốn theo nghề này thì đi lối nào?");
    const list = PLACES.map((p) => ({ k: "p-" + p.id, label: p.short, aria: p.name, on: S.place === p.id, fn: () => go(p.id) }));
    if (S.seen.length >= 2) list.push({ k: "card", label: "Nhận thẻ vai", tone: "main", wide: true, fn: () => { S.card = true; api.good(); api.render(); } });
    api.bar(cur ? "Tuyển sinh, việc làm đổi theo năm: nhớ xem lại." : "Chạm một ngôi nhà. Không chỉ có một lối.", list);
  },
});

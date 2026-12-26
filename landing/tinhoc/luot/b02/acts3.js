/* Cảnh 5: tách điện thoại lên cân, rồi bốn bậc cách mạng công nghiệp. Cảnh 6: tự đặt hai luật "nếu... thì..." cho nhà. */
import { PARTS, SCALE_BOX, STAIR_BOX } from "../core/home-era.js";
import { AT, ROOM_BOX } from "../core/home-room.js";
import { sfx } from "../core/sound.js";
import { shareClip, sharePhoto } from "./share.js";

export const valueAct = ({ home, scale, stairs }) => ({
  title: "Giá trị nằm ở đâu",
  reset(S) { S.parts = []; S.stairs = false; },
  render(api) {
    const S = api.S, all = S.parts.length === PARTS.length;
    home.pins([]);
    if (S.stairs) {
      home.show("stairs", STAIR_BOX, { yaw: 0.06, pitch: 0.16 });
      api.say("Qua bốn cuộc cách mạng công nghiệp, tri thức càng đáng giá.");
      api.bar("Phần mềm, tri thức dần chiếm nhiều giá trị hơn vật liệu.", [{ k: "scaleback", label: "Về cái cân", tone: "back", fn: () => { S.stairs = false; api.render(); } }]);
      return api.finish();
    }
    home.show("scale", SCALE_BOX, { yaw: 0.05, pitch: 0.16, bleed: 0 });
    scale.set(S.parts);
    api.say(all ? "✓ Cân nghiêng hẳn về tri thức!" : S.parts.length ? "Gỡ tiếp. Cân nghiêng về đâu?" : "Tách chiếc điện thoại ra mà cân.");
    api.bar(all ? "Cân giá trị tiền: vật liệu, công sức chưa tới một nửa." : "Chạm một phần để đặt lên cân.", [
      ...PARTS.map((p) => ({ k: "c-" + p.id, label: p.name, on: S.parts.includes(p.id), fn: () => {
        const i = S.parts.indexOf(p.id);
        i >= 0 ? S.parts.splice(i, 1) : S.parts.push(p.id);
        sfx.clack();
        api.render();
      } })),
      ...(all ? [{ k: "stairs", label: "Bốn cuộc cách mạng", tone: "main", wide: true, fn: () => { S.stairs = true; stairs.rise(); api.render(); } }] : []),
    ]);
  },
});

export const WHEN = [["door", "về tới cửa"], ["dark", "trời tối"], ["ring", "có người gọi"]];
export const DO = [["fan", "bật quạt"], ["lamp", "bật đèn"], ["speaker", "loa chào"]];
export const buildAct = ({ home, room }, { openBook }) => {
  let now = "";
  /* cho một sự việc xảy ra: nhà chỉ làm đúng những gì luật bảo */
  function play(S, event) {
    const acts = [...new Set(S.rules.filter(([w]) => WHEN[w]?.[0] === event).map(([, d]) => DO[d][0]))];
    room.home(event === "door");
    room.night(event === "dark");
    room.fan(acts.includes("fan"));
    room.lamp(acts.includes("lamp"));
    room.speak(acts.includes("speaker"));
    return acts;
  }
  return {
    title: "Nhà thông minh của em",
    reset(S) { S.rules = [[0, 0], [1, 1]]; S.ran = []; now = ""; },
    render(api) {
      const S = api.S, stage = home.stage;
      home.show("room", ROOM_BOX);
      ["camera", "speaker", "fan", "lamp"].forEach((id) => room.wire(id, true, true));
      room.look(false);
      const acts = play(S, now);
      home.pins(DO.map(([id, what], i) => ({ k: "a-" + id, at: AT[id], state: acts.includes(id) ? "on" : "",
        text: acts.includes(id) ? ["Quạt quay ✓", "Đèn sáng ✓", "Loa chào ✓"][i] : ["Quạt", "Đèn", "Loa"][i] })));
      const event = WHEN.find((w) => w[0] === now);
      api.say(!now ? "Đặt hai luật, rồi cho chuyện xảy ra."
        : acts.length ? `✓ ${cap1(event[1])}: nhà ${acts.map((a) => DO.find((d) => d[0] === a)[1]).join(", ")}.` : `✕ ${cap1(event[1])}: không luật nào, nhà im.`);
      const ruleRow = (i) => {
        const row = document.createElement("div");
        row.className = "rule";
        const [w, d] = S.rules[i];
        const make = (k, text, aria, at) => {
          const b = document.createElement("button");
          b.type = "button"; b.className = "ch"; b.dataset.k = k; b.textContent = text; b.setAttribute("aria-label", aria);
          b.onclick = () => { sfx.tick(); S.rules[i][at] = (S.rules[i][at] + 1) % 3; now = ""; api.render(); };
          return b;
        };
        const s = (t) => { const e = document.createElement("span"); e.textContent = t; return e; };
        row.append(s("Nếu"), make("w" + i, WHEN[w][1], `Luật ${i + 1}, nếu ${WHEN[w][1]}. Chạm để đổi`, 0), s("thì"),
          make("d" + i, DO[d][1], `Luật ${i + 1}, thì ${DO[d][1]}. Chạm để đổi`, 1));
        return row;
      };
      const rules = document.createElement("div");
      rules.style.cssText = "display:flex;flex-direction:column;gap:6px";
      rules.append(ruleRow(0), ruleRow(1));
      const done = S.ran.length >= 2;
      api.bar(rules, [
        ...WHEN.map(([id, text]) => ({ k: "e-" + id, label: cap1(text), on: now === id, fn: () => {
          now = id;
          if (play(S, id).length) { api.good(); if (!S.ran.includes(id)) S.ran.push(id); } else api.bad();
          api.render();
        } })),
        ...(done && stage ? [{ k: "clip", label: "Clip nhà em", tone: "main", fn: () => shareClip(stage, home, S, play) },
          { k: "photo", label: "Ảnh 9:16", fn: () => sharePhoto(stage, home, S) }] : []),
        ...(done ? [{ k: "so", label: "Sổ tay", fn: openBook }] : []),
      ]);
      if (done) api.finish();
    },
  };
};
export const cap1 = (s) => s[0].toUpperCase() + s.slice(1);

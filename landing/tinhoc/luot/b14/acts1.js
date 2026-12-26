/* Cảnh 1: kéo điểm neo, khói đổi dáng. Cảnh 2: tay cầm Bézier, trơn và góc. Cảnh 3: thêm điểm neo mà hình chưa đổi. */
import { el, announce } from "../core/ui.js";
import { createBoard } from "../core/draw-board.js";
import { guest } from "../core/draw-ui.js";
import { sfx } from "../core/sound.js";
import { pathObj, split, nearest, setKind, segments } from "../core/draw-bezier.js";
import { paper, cup, smokeStart, archStart, addStart, stick, num, SMOKE } from "./docs.js";
import { anchorGrips } from "./grips.js";

/* khung chung: khách, bàn vẽ, nhãn; layers() vẽ lại khi kéo, không dựng lại cảnh */
export function stage(api, { label, layers, mood, note }) {
  const host = el("div", {}), tag = el("p", { class: "tag" });
  let who = guest(...mood());
  api.world.append(who, host, tag);
  const board = createBoard(host, { doc: paper(layers()), label, select: false, onTap: (p) => board.tapped?.(p) });
  const live = () => { board.doc.layers = layers(); tag.textContent = note(); };
  const refresh = () => {
    live();
    board.render();
    const next = guest(...mood());
    who.replaceWith(next);
    who = next;
  };
  refresh();
  return { board, live, refresh };
}

export const smokeAct = {
  title: "Điểm neo trên làn khói",
  reset(S) { S.smoke = smokeStart(); S.smoked = false; },
  render(api) {
    const S = api.S;
    S.smoke ||= smokeStart();
    const s = stage(api, {
      label: "Làn khói trà: kéo các điểm neo để đổi dáng",
      layers: () => [...cup(), pathObj(S.smoke, { id: "smoke", stroke: "#cfc4ff", sw: 7 }), pathObj(S.smoke, { id: "smoke2", stroke: SMOKE, sw: 1.8 })],
      mood: () => (S.smoked ? ["happy", "“Khói uốn éo, thơm quá!”"] : ["think", "“Khói thẳng đơ, uốn giúp cô.”"]),
      note: () => `${S.smoke.length} điểm neo dựng nên đường này`,
    });
    s.board.setOverlay(() => anchorGrips({ nodes: () => S.smoke, live: s.live, moved: () => {
      S.smoked = true; s.refresh(); api.say("Đường được dựng từ các điểm neo."); api.save(); api.finish();
    } }));
    api.say(S.smoked ? "Đường được dựng từ các điểm neo." : "Kéo một ô vuông trên làn khói.");
    api.bar(null, [{ k: "again", label: "Thổi tắt khói, làm lại", wide: true, fn: () => { this.reset(S); api.render(); } }]);
    if (S.smoked) api.finish();
  },
};

export const handleAct = {
  title: "Tay cầm Bézier",
  reset(S) { S.curve = archStart(); S.sel = 1; S.four = false; S.bent = false; S.kinked = false; },
  render(api) {
    const S = api.S;
    S.curve ||= archStart();
    S.sel = Math.min(S.sel ?? 1, S.curve.length - 1);
    const layers = () => {
      const n = S.curve[S.sel], out = [pathObj(S.curve, { id: "c", stroke: "#1c5fc4", sw: 3 })];
      if (S.sel > 0) out.push(stick("si", n.x, n.y, n.ix, n.iy));
      if (S.sel < S.curve.length - 1) out.push(stick("so", n.x, n.y, n.ox, n.oy));
      if (S.four) {
        const a = S.curve[0], b = S.curve[1];
        out.push(pathObj(S.curve.slice(0, 2), { id: "seg", stroke: "#ff9f1c", sw: 3 }), stick("f1", a.x, a.y, a.ox, a.oy), stick("f2", b.x, b.y, b.ix, b.iy));
        [[a.x, a.y + 9], [a.ox - 7, a.oy], [b.ix, b.iy - 9], [b.x + 3, b.y + 9]].forEach(([x, y], i) => out.push(...num(i + 1, x, y)));
      }
      return out;
    };
    const s = stage(api, {
      label: "Đường cong: kéo tay cầm, chạm hai lần điểm neo để đổi trơn hay góc", layers,
      mood: () => (S.kinked ? ["wow", "“Gãy góc ngay đó, như mái quán!”"]
        : S.bent ? ["happy", "“Phồng lên rồi, mái tròn đẹp!”"] : ["think", "“Mái hiên cho phồng lên nhé.”"]),
      note: () => (S.four ? "Một đoạn: 2 điểm mút (1, 4) + 2 tay cầm (2, 3)" : `Điểm ${S.sel + 1}: ${S.curve[S.sel].kind === "corner" ? "góc (hình thoi)" : "trơn (ô vuông)"}`),
    });
    const kind = (k) => {
      setKind(S.curve[S.sel], k);
      sfx.clack(1);
      api.say(k === "corner" ? "Điểm góc: hai tay cầm rời nhau. Kéo một tay xem." : "Điểm trơn: hai tay cầm thẳng hàng.");
      api.save();
      api.render();
    };
    s.board.setOverlay(() => anchorGrips({ nodes: () => S.curve, sel: () => S.sel, handles: true, live: s.live,
      pick: (i) => { S.sel = i; s.refresh(); },
      twice: (i) => kind(S.curve[i].kind === "corner" ? "smooth" : "corner"),
      moved: (i, what) => {
        if (what === "handle") { S.bent = true; if (S.curve[i].kind === "corner") S.kinked = true; api.finish(); }
        s.refresh();
        api.say(S.kinked ? "Mỗi tay cầm một hướng nên đường gấp góc." : "Tay cầm dài ra thì đường phồng theo.");
        api.save();
      } }));
    api.say(S.bent ? "Tay cầm quyết định độ cong của đoạn kề bên." : "Kéo chấm tròn đỏ. Đó là tay cầm.");
    const cur = S.curve[S.sel].kind;
    api.bar(null, [{ k: "smooth", label: "Trơn", tone: "third", on: cur === "smooth", fn: () => kind("smooth") },
      { k: "corner", label: "Góc", tone: "third", on: cur === "corner", fn: () => kind("corner") },
      { k: "four", label: "4 điểm", tone: "third", on: !!S.four, fn: () => { S.four = !S.four; api.render(); } }]);
    if (S.bent) api.finish();
  },
};

export const addAct = {
  title: "Thêm điểm neo",
  reset(S) { S.add = addStart(); S.added = false; },
  render(api) {
    const S = api.S;
    S.add ||= addStart();
    const s = stage(api, {
      label: "Đường viền: chạm thân đường để thêm điểm neo",
      layers: () => [pathObj(S.add, { id: "w", stroke: "#0b7a55", sw: 3 })],
      mood: () => (S.added ? ["happy", "“Hình y nguyên, thêm chỗ để nắn!”"] : ["think", "“Đoạn này cô muốn nắn kỹ hơn.”"]),
      note: () => `${S.add.length} điểm neo`,
    });
    const addAt = (seg, t) => {
      if (S.add.length >= 6) return api.say("Đủ điểm rồi. Kéo thử đi.");
      split(S.add, seg, t);
      S.added = true;
      sfx.clack(1);
      announce("Thêm điểm neo, giờ có " + S.add.length);
      s.refresh();
      api.say("Có thêm điểm, đường chưa đổi chút nào.");
      api.save();
      api.finish();
    };
    s.board.tapped = ([x, y]) => {
      const n = nearest(S.add, x, y);
      if (n.d < 7 && n.t > 0.08 && n.t < 0.92) addAt(n.seg, n.t);
    };
    s.board.setOverlay(() => anchorGrips({ nodes: () => S.add, live: s.live, moved: () => { s.refresh(); api.save(); } }));
    api.say(S.added ? "Kéo điểm mới để nắn đúng chỗ đó." : "Chạm vào thân đường, giữa hai ô vuông.");
    /* nút: thêm vào giữa đoạn dài nhất, không cần chạm trúng nét */
    const longest = () => {
      let best = 0, len = 0;
      for (let i = 0; i < segments(S.add); i++) {
        const d = Math.hypot(S.add[i + 1].x - S.add[i].x, S.add[i + 1].y - S.add[i].y);
        if (d > len) { len = d; best = i; }
      }
      return best;
    };
    api.bar(null, [{ k: "plus", label: "+ Thêm điểm", tone: "half", fn: () => addAt(longest(), 0.5) },
      { k: "again", label: "Làm lại", tone: "half", fn: () => { this.reset(S); api.render(); } }]);
    if (S.added) api.finish();
  },
};

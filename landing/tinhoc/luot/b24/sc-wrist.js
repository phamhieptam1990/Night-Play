/* Cảnh 7: vòng tay mật mã. Giấu một từ vào tên; bạn mở link sẽ dời a, b để cắt nó ra. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { beadScene } from "../core/train-beads-scene.js";
import { picks } from "../core/train-scene.js";
import { mesh } from "../core/train-world.js";
import { NAMES, WORDS, bracelet } from "./levels.js";

export function wristScene(env) {
  const s = beadScene(env, { kind: "market", top: 1.2, per: [5, 12] }), str = s.string({ y: 0.8 }), board = s.board(4.4);
  const dare = !!env.dare;
  let played = false;
  if (dare) {
    s.hots = [];
  } else {
    s.tools = picks(env, "Làm vòng tay", [["name", "đổi tên"], ["word", "đổi từ"], ["spot", "đổi chỗ giấu"], ["more", "Khoe"]], (key) => {
      if (key === "more") return env.share().open();
      const p = env.p(), v = bracelet(p);
      if (key === "name") env.put({ n: (p.n + 1) % NAMES.length, k: 1 });
      if (key === "word") env.put({ w: (p.w + 1) % WORDS.length });
      if (key === "spot") env.put({ k: (v.k % (v.ten.length - 1)) + 1 });
      played = true;
      env.play();
    });
  }
  const colors = (v) => (i) => (i >= v.k && i < v.k + v.tu.length && !dare ? "#ff4f87" : ["#1fb6e8", "#ffa91f", "#8b5cf6", "#17bf8f"][i % 4]);
  s.set = (p) => {
    const v = bracelet(p);
    str.set(v.s, colors(v));
    str.index(true);
    if (dare) str.states((i) => (i >= p.a && i < p.b ? "on" : ""));
    board.set(dare ? `t = "${v.s.slice(p.a, p.b)}"` : `s = "${v.s}"`);
    s.fit();
  };
  s.hush = () => { env.out(""); s.set(env.p()); };
  s.demo = async () => {
    const v = bracelet(env.p());
    for (let i = 0; i < v.s.length; i++) { str.arrive(i, [3.5, 4, 0.5], 500); await env.wait(150); }
  };
  s.run = async (p, res) => {
    const v = bracelet(p);
    s.set(p);
    env.reframe();
    if (dare) {
      const t = v.s.slice(p.a, p.b), right = t === v.tu;
      if (right) { env.sfx.yes(); board.set(`t = "${t}"`, "#0b6b3a"); }
      return { ok: right, cap: right ? `Đúng! Từ giấu là "${v.tu}".` : `Đang cắt được "${t}". Dời a, b tiếp.` };
    }
    env.sfx.gate(true);
    return { ok: played, cap: `Vòng tay "${v.s}" giấu "${v.tu}". Đố bạn cắt ra!` };
  };
  return s;
}

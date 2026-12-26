/* Cảnh 7: bảng tên đảo kiểu Tây và vài kiểu biệt danh. Bạn mở link sẽ đoán tên gốc. */
import { beadScene } from "../core/train-beads-scene.js";
import { picks } from "../core/train-scene.js";
import { NAMES, STYLES, nick, guesses } from "./levels.js";
import { wordRack } from "./words.js";

export function nickScene(env) {
  const s = beadScene(env, { kind: "yard", top: 0.95 }), rack = wordRack(s, 4, 0.3), board = s.board(4.8, 0.72);
  s.include(() => [-3, -0.3, 3, 4.6]);
  const dare = !!env.dare;
  let played = false;
  if (dare) {
    s.tools = picks(env, "Tên gốc là ai?", guesses(env.dare.n).map((t, i) => ["g" + i, t]), (key) => {
      const t = guesses(env.p().n)[+key.slice(1)];
      if (t === NAMES[env.p().n]) {
        env.sfx.yes();
        board.set(t, "#0b6b3a");
        env.say(`Đúng! Tên gốc: ${t}.`);
        env.done();
      } else { env.sfx.no(); env.say("Chưa đúng. Tên nằm ở đầu bảng, họ đệm theo sau."); }
    });
  } else {
    s.tools = picks(env, "Làm biệt danh", [["name", "đổi tên"], ["style", "đổi kiểu"], ["more", "Khoe"]], (key) => {
      if (key === "more") return env.share().open();
      const p = env.p();
      env.put(key === "name" ? { n: (p.n + 1) % NAMES.length } : { k: (p.k + 1) % STYLES.length });
      played = true;
      env.play();
    });
  }
  /* mỗi dấu cách xuống một toa; biệt danh có . hoặc _ thì ngắt sau dấu đó */
  const pieces = (t) => t.split(/ |(?<=[._])/);
  const lay = (t) => { const list = pieces(t); rack.show([...Array(Math.max(0, 4 - list.length)).fill(""), ...list]); };
  s.set = (p) => { lay(nick(p)); board.set(dare ? "Tên gốc là gì?" : "Bảng tên đảo"); s.fit(); };
  s.hush = () => { env.out(""); s.set(env.p()); };
  s.demo = async () => {
    for (const r of rack.rows) { r.beads.forEach((_, i) => r.arrive(i, [4, 4, 0.5], 500)); await env.wait(200); }
  };
  s.run = async (p, res) => {
    s.set(p);
    env.reframe();
    if (dare) return { ok: false, cap: "Đố: bảng tên đảo này là của ai?" };
    env.sfx.gate(true);
    const t = res.output.trim();
    return { ok: played, cap: p.k ? `Biệt danh: ${t}` : `Kiểu Tây: ${t}. Tên lên trước!` };
  };
  return s;
}

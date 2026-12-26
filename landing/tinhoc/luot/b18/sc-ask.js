/* Cảnh 1, 2, 7: robot chạy tới input() thì hỏi bằng bảng, em chạm câu đáp, câu đáp (xâu) bay vào giỏ. */
import { scene } from "../core/garden-io-scene.js";
import { makeCard, makeSprouts } from "../core/garden-io-props.js";
import { makeAnswers, runAsk } from "../core/garden-io-ask.js";
import { makeBasket } from "../b17/world.js";
import { ANSWERS } from "./levels.js";

/* giỏ có tên + thẻ xâu nằm trên */
function seat(s, env, name, x, z) {
  s.add(makeBasket(s.group, env.mat, x, z, { name, r: 0.5, size: 0.4 }));
  const card = s.add(makeCard(s.group, env.mat, env.reduce, { w: 0.88 }));
  const at = [x, 0.42, z];
  return {
    card, clear: () => card.set(null),
    drop(text, kind, sub) {
      card.set(text, kind, sub).put(x * 0.3, 1.9, z + 0.8);
      return card.fly(...at, { arc: 0.3, dur: 0.55 });
    },
    put(text, kind, sub) { card.set(text, kind, sub).put(...at); },
  };
}

export function nameScene(env) {
  const s = scene(env, { seed: 71 }), board = s.board, ans = makeAnswers(env);
  const ten = seat(s, env, "ten", 0.55, 0.45);
  s.home(-1.15, 0.55);
  s.tools = ans.el;
  const idle = () => { ten.clear(); ans.clear(); board.set({ head: "màn hình", lines: ["▌"] }); };
  s.set = idle;
  s.run = async (p, res, me) => {
    idle();
    const end = await runAsk(env, me, env.source(), {
      ask: (prompt) => { board.set({ head: "lời nhắc", lines: [prompt.trim()], tone: "ask" }); env.sfx.flag(); return ans.ask(ANSWERS.name, "Gõ tên"); },
      answered: (v) => ten.drop(`"${v}"`, "str", "str"),
      step: (st) => {
        if (st.act.name !== "print") return 200;
        board.set({ head: "in ra", lines: [st.act.text], tone: "good", big: 110 });
        env.sfx.yes();
        return 300;
      },
    });
    if (!end) return null;
    const name = end.vars.ten;
    return { ok: true, out: `Chào ${name}`, cap: `input() đưa "${name}" vào giỏ ten.` };
  };
  return s;
}

export function sumScene(env) {
  const s = scene(env, { seed: 73, front: 1.6, robot: 0.7 }), board = s.board, ans = makeAnswers(env);
  const a = seat(s, env, "a", -0.95, -0.3), b = seat(s, env, "b", 0.95, -0.3);
  const flowers = s.add(makeSprouts(s.group, env.mat, env.reduce, { z: 1.08, w: 2.9, d: 0.8 }));
  s.home(0, -0.45);
  s.tools = ans.el;
  const idle = () => { a.clear(); b.clear(); ans.clear(); flowers.clear(); board.set({ head: "robot trồng c cây", lines: ["c = ?"] }); };
  s.set = idle;
  s.run = async (p, res, me) => {
    idle();
    const got = [];
    const end = await runAsk(env, me, env.source(), {
      ask: (prompt) => { board.set({ head: "lời nhắc", lines: [prompt.trim()], tone: "ask" }); env.sfx.flag(); return ans.ask(ANSWERS.num); },
      answered: (v, i) => { got.push(v); return (i ? b : a).drop(`"${v}"`, "str", "str"); },
      step: async (st) => {
        if (st.line === 2 && st.act.name !== "print") { board.set({ head: "nối hai xâu", lines: [`"${got[0]}" + "${got[1]}"`], tone: "bad" }); return 700; }
        if (st.act.name !== "print") return 150;
        board.set({ head: `${got[0]} + ${got[1]} = ${st.act.text} ?!`, lines: [st.act.text], tone: "bad", big: 200 });
        flowers.grow(Number(st.act.text));
        env.sfx.water(2);
        await env.wait(1200);
        return 100;
      },
    });
    if (!end) return null;
    const c = end.vars.c;
    return { ok: true, out: c, cap: `"${got[0]}" + "${got[1]}" = "${c}": robot trồng ${c} cây! input() luôn trả xâu.` };
  };
  return s;
}

export function deskScene(env) {
  const s = scene(env, { seed: 79 }), board = s.board, ans = makeAnswers(env);
  const ten = seat(s, env, "ten", -0.35, 0.45), tuoi = seat(s, env, "tuoi", 0.9, 0.45);
  s.home(-1.35, 0.6);
  s.tools = ans.el;
  s.card = null;
  const idle = () => { s.card = null; ten.clear(); tuoi.clear(); ans.clear(); board.set({ head: "quầy lễ tân", lines: ["Xin mời!"], tone: "note" }); };
  s.set = idle;
  s.demo = () => { board.set({ head: "robot lễ tân", lines: ["Hỏi → đổi kiểu → chào"], tone: "good" }); s.robot.cheer(); };
  s.run = async (p, res, me) => {
    idle();
    const lines = [];
    const end = await runAsk(env, me, env.source(), {
      ask: (prompt, i) => {
        board.set({ head: "lời nhắc", lines: [prompt.trim()], tone: "ask" });
        env.sfx.flag();
        return i ? ans.ask(ANSWERS.age) : ans.ask(ANSWERS.name, "Gõ tên");
      },
      answered: (v, i) => (i ? tuoi : ten).drop(`"${v}"`, "str", "str"),
      step: (st) => {
        if (st.vars.tuoi !== undefined && st.line === 1) tuoi.put(String(st.vars.tuoi), "int", "int");
        if (st.act.name !== "print") return 300;
        lines.push(st.act.text);
        board.set({ head: "in ra", lines: [...lines], tone: "good", big: 100 });
        env.sfx.yes();
        return 500;
      },
    });
    if (!end) return null;
    if (end.error) {
      board.set({ head: "ValueError", lines: ['int("mười lăm")'], tone: "bad" });
      env.sfx.no();
      return { ok: false, out: "", cap: "int() chỉ đổi được chữ số. Chạy lại nhé!" };
    }
    s.card = {
      button: "Khoe robot", file: "robot-le-tan", alt: "Ảnh dọc robot lễ tân", footer: "Quầy hỏi đáp · Tin học 10",
      lines: ["Robot lễ tân của tớ", "Hỏi tên, hỏi tuổi, chào lại"], title: "Robot hỏi bạn hai câu",
      text: "Bạn mở link sẽ được robot hỏi hai câu rồi chào. Link không chứa tên hay câu trả lời nào.",
    };
    return { ok: true, out: lines.join(" · "), cap: "Hỏi, đổi kiểu, chào: robot lễ tân xong!" };
  };
  return s;
}

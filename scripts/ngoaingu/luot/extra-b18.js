// b18: mã trong bài so với python3 thật; bàn phím, giảm chuyển động, âm thanh, CPU chậm 4×. node extra-b18.js
require("./extra-garden-io-lib.js")("b18", {
  async cases(ROOT, combos) {
    const lv = await import(ROOT + "/b18/levels.js"), so = await import(ROOT + "/b18/so/code.js");
    const [ask, sum, int, value, type, print, desk] = lv.LEVELS, out = [];
    const add = (l, p, inputs = []) => out.push([lv.source(l, { ...l.params, ...p }), inputs]);
    for (const nhac of ask.ctl.nhac.options) for (const n of [...lv.ANSWERS.name, "Minh Anh"]) add(ask, { nhac }, [n]);
    for (const a of lv.ANSWERS.num) for (const b of lv.ANSWERS.num) add(sum, {}, [a, b]);
    for (const p of combos({ ea: [0, 1], eb: [0, 1] })) add(int, p, ["5", "5"]);
    for (const p of combos({ x: value.ctl.x.options, f: value.ctl.f.options })) add(value, p);
    for (const v of lv.TYPES) add(type, { v });
    let lists = [[]];
    for (let i = 0; i < 4; i++) lists = lists.concat(lists.filter((l) => l.length === i).flatMap((l) => lv.TOKENS.map((t) => [...l, t])));
    for (const items of lists) add(print, { items });
    for (const n of [...lv.ANSWERS.name, "Lê Hà"]) for (const a of [...lv.ANSWERS.age, "7.9", ""]) add(desk, {}, [n, a]);
    for (const [id, src] of Object.entries(so.SRC)) {
      for (const v of combos(so.VALUES[id])) out.push([src(v).map((l) => (typeof l === "string" ? l.replace(/\{(\w+)\}/g, (m, k) => v[k]) : l.text(v))).join("\n"),
        so.INPUTS[id]?.(v) || []]);
    }
    out.push([so.QUIZ.quiz1.join("\n"), []], [so.QUIZ.quiz2.join("\n"), []], [so.QUIZ.quiz3.join("\n"), []]);
    return out;
  },
  keys: { floor: 0, press: ["run", "ans0"], want: 'input() đưa "An"' },
  sound: [["run", "ans0"], ["run", "ans0", "ans0"], ["gio0"], ["run"], ["run"], ["tok0"], ["run", "ans0", "ans1"]],
  slow: [1, 3],
});

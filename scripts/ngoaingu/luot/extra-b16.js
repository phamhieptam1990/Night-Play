// b16: mã Python trong bài so với python3 thật; bàn phím, giảm chuyển động, âm thanh, CPU chậm 4×. node extra-b16.js
require("./extra-garden-io-lib.js")("b16", {
  async cases(ROOT, combos) {
    const lv = await import(ROOT + "/b16/levels.js"), so = await import(ROOT + "/b16/so/code.js");
    const [, speak, interp, math, error, comment, hello] = lv.LEVELS, out = [];
    const add = (l, p) => out.push([lv.source(l, { ...l.params, ...p }), []]);
    add(speak, { m: 2 });
    add(interp, {});
    for (const e of math.ctl.e.options) add(math, { e });
    for (const p of combos({ ok: [0, 1], q: [0, 1] })) add(error, p);
    for (const p of combos({ c0: [0, 1], c1: [0, 1], c2: [0, 1] })) add(comment, p);
    for (const p of combos({ ten: [...hello.ctl.ten.options, '"Minh Anh"'], loi: hello.ctl.loi.options })) add(hello, p);
    for (const id of so.PYTHON) {
      for (const v of combos(so.VALUES[id])) out.push([so.SRC[id](v).map((l) => (typeof l === "string" ? l.replace(/\{(\w+)\}/g, (m, k) => v[k]) : l.text(v))).join("\n"), []]);
    }
    for (const q of Object.values(so.QUIZ)) out.push([q.join("\n"), []]);
    return out;
  },
  keys: { floor: 3, press: ["run"], want: "Nhân trước" },
  sound: [["bit0"], ["run"], ["man", "run"], ["run"], ["run"], ["run"], ["run"]],
  slow: [2, 3],
});

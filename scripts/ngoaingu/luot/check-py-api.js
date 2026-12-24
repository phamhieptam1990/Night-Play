/* Phần không so được với Python: giới hạn chống treo, chạy từng bước, input chờ, hàm của trang, tương thích với b20/py.js. */
import assert from "node:assert/strict";
import * as core from "../../../landing/tinhoc/luot/core/py.js";
import * as old from "../../../landing/tinhoc/luot/b20/py.js";
import { LEVELS, source } from "../../../landing/tinhoc/luot/b20/levels.js";

export function apiChecks() {
  const { run, createProgram, outcome, pyError, pyRange, pyMod } = core;
  const heavy = [
    "while True:\n    pass", "i = 0\nwhile True:\n    i += 1", "for i in range(10**12):\n    pass", "print(sum(range(10**12)))",
    "x = [0 for i in range(10**9) if False]", "s = 'a' * 10**12", "a = [0] * 10**9", "x = 10**10**8", "x = 3\nwhile True:\n    x = x * x",
    "def f():\n    return f()\nf()", "s = 'ab'\nwhile True:\n    s += s", "A = []\nwhile True:\n    A = [A]", "A = [0]*20000\nfor i in range(10**9):\n    A.count(1)",
    "A = []\nfor i in range(5000):\n    A = [A]\nprint(A)",
  ];
  for (const src of heavy) {
    const t = Date.now(), r = run(src);
    assert.equal(r.errorInfo?.kind, "limit", src);
    assert.ok(Date.now() - t < 3000, `chậm ${Date.now() - t}ms: ${src}`);
  }
  for (const src of ["import math", "d = {}", "print(f'{1}')", "x = lambda: 1", "class A: pass", "x = 1 is 1", "print('%d' % 1)", "open('a')", "'a'.format(1)",
    "try:\n    pass\nexcept:\n    pass", "x = 2 & 3", "x: int = 1", "print(dict())", "print(max([1], key=len))", "A = [1]\nA[0:1] = []", "print(any(10//x > 0 for x in [1, 0]))",
    "g = (i for i in [1])"]) {
    assert.equal(run(src).errorInfo?.kind, "unsupported", src);
  }
  /* chờ input */
  const p = createProgram("n = int(input('n? '))\nfor i in range(n):\n    toi(i)\n");
  const ask = p.next();
  assert.deepEqual([ask.type, ask.prompt, ask.line], ["input", "n? ", 0]);
  assert.equal(p.next(), ask);
  const steps = [];
  for (let s = p.next("2"); s.type === "step"; s = p.next()) steps.push([s.line, s.act.name]);
  assert.deepEqual(steps, [[0, "input"], [0, "assign"], [1, "next"], [2, "toi"], [1, "next"], [2, "toi"], [1, "done"]]);
  assert.equal(p.error, null);
  /* hàm của trang: trả giá trị, ném lỗi, nằm trong biểu thức */
  const seen = [];
  const host = {
    doam: () => 20,
    tuoi: { fn: (l) => seen.push(l), min: 1, max: 1 },
    hong: () => { throw pyError("ValueError", "hỏng"); },
  };
  const r = run("d = doam()\nif d < 30:\n    tuoi(d + 1)\nhong()", { host });
  assert.deepEqual(seen, [21]);
  assert.equal(r.errorInfo.name, "ValueError");
  assert.equal(r.errorInfo.line, 3);
  assert.equal(run("tuoi()", { host }).errorInfo.name, "TypeError");
  /* phạm vi biến thấy được khi đang ở trong hàm */
  const q = createProgram("t = 1\ndef f(n):\n    t = n + 1\n    return t\nf(5)");
  let inside = null;
  for (let s = q.next(); s.type === "step"; s = q.next()) if (s.act.name === "return") inside = [s.fn, s.vars.t, s.vars.n];
  assert.deepEqual(inside, ["f", 6, 5]);
  assert.deepEqual(pyRange(2, 6), [2, 3, 4, 5]);
  assert.equal(pyMod(-7, 3), 2);

  /* bài 20: mọi cách chỉnh của tám luống cho cùng kết quả ở bản cũ và bản mới */
  let same = 0;
  for (const lv of LEVELS) {
    const axes = Object.entries(lv.ctl).map(([k, c]) => [k, c.options || Array.from({ length: c.max - c.min + 1 }, (_, i) => c.min + i)]);
    if (lv.indent) axes.push([lv.indent, [0, 1]]);
    if (lv.move) axes.push([lv.move, [0, 1]]);
    if ("loop" in lv.params) axes.push(["loop", [0, 1]], ["k", [1, 3, 12]]);
    const walk = (i, params) => {
      if (i < axes.length) return axes[i][1].forEach((v) => walk(i + 1, { ...params, [axes[i][0]]: v }));
      const src = source(lv, params), a = old.outcome(old.run(src)), b = outcome(run(src));
      for (const key of ["water", "visit", "songs", "printed", "planted"]) assert.deepEqual(b[key], a[key], `${key}:\n${src}`);
      for (const [k, v] of Object.entries(a.vars)) assert.equal(b.vars[k], v, src);
      assert.equal(b.error?.split(":")[0] ?? null, a.error?.split(":")[0] ?? null, src);
      same++;
    };
    walk(0, { ...lv.params });
  }
  return `API: ${heavy.length} chương trình nặng đều chạm giới hạn, ${same} chương trình bài 20 khớp bản cũ`;
}

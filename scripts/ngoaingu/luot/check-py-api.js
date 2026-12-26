/* Phần không so được với Python: giới hạn chống treo, chạy từng bước, input chờ, hàm của trang. */
import assert from "node:assert/strict";
import * as core from "../../../landing/tinhoc/luot/core/py.js";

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

  return `API: ${heavy.length} chương trình nặng đều chạm giới hạn, chờ input và hàm của trang đúng`;
}

// So trình chạy của b20 với Python thật: cùng mã, cùng chuỗi lệnh robot, cùng biến cuối, cùng lỗi.
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import { run, pyRange, pyMod } from "../../../landing/tinhoc/luot/core/py.js";
import { LEVELS, source } from "../../../landing/tinhoc/luot/b20/levels.js";

const PRE = `
import json
LOG = []
def toi(x): LOG.append(["toi", [x]])
def tuoi(*a): LOG.append(["tuoi", list(a)])
def hat(): LOG.append(["hat", []])
def trong(): LOG.append(["trong", []])
`;
const HARNESS = `
import sys, json, builtins
def go(src):
    env = {}
    exec(PRE, env)
    env["print"] = lambda *a, end="\\n": env["LOG"].append(["print", list(a)])
    err = None
    try: exec(src, env)
    except Exception as e: err = type(e).__name__
    vars = {k: v for k, v in env.items() if k in ("i", "S", "dem", "n", "k")}
    return {"log": env["LOG"], "err": err, "vars": vars}
data = json.load(sys.stdin)
PRE = data["pre"]
print(json.dumps([go(s) for s in data["srcs"]]))
`;
const ROBOT = ["toi", "tuoi", "hat", "trong", "print"];

const srcs = [];
for (const lv of LEVELS) {
  const axes = Object.entries(lv.ctl).map(([k, c]) => [k, c.options || Array.from({ length: c.max - c.min + 1 }, (_, i) => c.min + i)]);
  if (lv.indent) axes.push([lv.indent, [0, 1]]);
  if (lv.move) axes.push([lv.move, [0, 1]]);
  if ("loop" in lv.params) axes.push(["loop", [0, 1]], ["k", [1, 3, 12]]);
  const walk = (i, p) => (i === axes.length ? srcs.push(source(lv, p)) : axes[i][1].forEach((v) => walk(i + 1, { ...p, [axes[i][0]]: v })));
  walk(0, { ...lv.params });
}
/* biên: rỗng, âm, a >= b, bước âm, bước 0, % số âm, biến lặp giữ giá trị cuối, range tính một lần */
for (const r of ["0", "-3", "3, 3", "5, 2", "-4, 2", "5, 0, -1", "0, 10, 3", "10, -1, -4", "1, 5, 0", "2, 9, -2"])
  srcs.push(`for i in range(${r}):\n    toi(i)`);
srcs.push("for i in range(-7, 8):\n    print(i % 3, i % -3, i // 2)");
srcs.push("for i in range(3):\n    toi(i)\nprint(i)", "n = 3\nfor i in range(n):\n    n = 10\n    toi(i)\nprint(n)");
srcs.push("for i in range(3):\n    i = 10\n    toi(i)", "for i in range(0):\n    toi(i)\nprint(i)");

const real = JSON.parse(execFileSync("python3", ["-I", "-c", HARNESS], { input: JSON.stringify({ pre: PRE, srcs }), maxBuffer: 1 << 26 }));
srcs.forEach((src, n) => {
  const mine = run(src), want = real[n];
  const log = mine.trace.filter((s) => s.act && ROBOT.includes(s.act.name)).map((s) => [s.act.name, s.act.args]);
  assert.deepEqual(log, want.log, src);
  assert.equal(mine.error ? mine.error.split(":")[0] : null, want.err, src);
  for (const [k, v] of Object.entries(want.vars)) assert.equal(mine.vars[k], v, `${k} ở:\n${src}`);
});
assert.deepEqual(pyRange(5), [0, 1, 2, 3, 4]);
assert.deepEqual(pyRange(2, 6), [2, 3, 4, 5]);
assert.equal(pyMod(-7, 3), 2);
console.log(`✓ ${srcs.length} chương trình khớp Python thật`);

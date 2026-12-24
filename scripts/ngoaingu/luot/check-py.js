/* So trình Python thu nhỏ (landing/tinhoc/luot/core/py.js) với python3 thật: đầu ra, tên lỗi, dòng lỗi, biến cuối, lệnh robot.
   Chạy: node scripts/ngoaingu/luot/check-py.js [số chương trình ngẫu nhiên] [hạt giống]  (-v: in mọi khác biệt) */
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { run } from "../../../landing/tinhoc/luot/core/py.js";
import { corpus } from "./check-py-corpus.js";
import { cases as edgeCases } from "./check-py-edge.js";
import { cases as randomCases } from "./check-py-gen.js";
import { apiChecks } from "./check-py-api.js";

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../../..");
const args = process.argv.slice(2).filter((a) => a !== "-v"), verbose = process.argv.includes("-v");
const count = Number(args[0] || 3000), seed = Number(args[1] || 2612);
const started = Date.now();
console.log(apiChecks());

const lines = (input) => (input ? input.replace(/\n$/, "").split("\n") : []);
function python(batch) {
  return new Promise((resolve, reject) => {
    const p = spawn("python3", ["-I", path.join(here, "check-py-harness.py")]);
    const out = [], bad = [];
    const timer = setTimeout(() => p.kill("SIGKILL"), 90000);
    p.stdout.on("data", (d) => out.push(d));
    p.stderr.on("data", (d) => bad.push(d));
    p.on("close", (code) => {
      clearTimeout(timer);
      if (code !== 0) reject(new Error(`python3 thoát ${code}: ${Buffer.concat(bad).toString().slice(-2000)}`));
      else resolve(JSON.parse(Buffer.concat(out).toString()));
    });
    p.stdin.end(JSON.stringify(batch.map((c) => ({ src: c.src, stdin: lines(c.input) }))));
  });
}

const ROBOT = new Set(["toi", "tuoi", "hat", "trong"]);
function mine(c) {
  const r = run(c.src, { inputs: lines(c.input), maxSteps: 6000 });
  const e = r.errorInfo;
  return {
    err: e ? e.name : null, line: e ? e.lineNo : null, kind: e?.kind, message: r.error, out: r.output, vars: r.reprs,
    log: r.trace.filter((s) => s.act.host && ROBOT.has(s.act.name)).map((s) => [s.act.name, s.act.args]),
  };
}

function differs(a, b) {
  const why = [];
  if (a.err !== b.err) why.push("tên lỗi");
  else if (a.err && a.line !== b.line) why.push("dòng lỗi");
  if (a.out !== b.out) why.push("đầu ra");
  /* biến trong hàm lúc lỗi không nằm trong globals của Python: chỉ so khi chạy trọn */
  if (!a.err && !b.err) {
    const keys = Object.keys(b.vars);
    if (keys.some((k) => a.vars[k] !== b.vars[k])) why.push("biến cuối");
    if (JSON.stringify(a.log) !== JSON.stringify(b.log)) why.push("lệnh robot");
  }
  return why;
}

const { code, other } = corpus(root);
const inputs = [undefined, "5\n3\n4", "12\n15\n2000", "0\n7\n-2", "Nguyễn Thị Hoa\n15"];
const lessonCases = code.flatMap((c) => [c, ...(c.src.includes("input(") ? inputs.map((input) => ({ ...c, input })) : [])]);
const groups = [
  ["mã trong bài gốc và kịch bản", lessonCases],
  ["chuỗi khác trong bài (chỉ tính khi Python biên dịch được)", other],
  ["ca biên viết tay", edgeCases()],
  ["sinh ngẫu nhiên", randomCases(count, seed)],
];
const all = groups.flatMap(([name, list]) => list.map((c) => ({ ...c, group: name })));
const parts = [0, 1, 2].map((k) => all.filter((_, i) => i % 3 === k));
const realParts = await Promise.all(parts.map(python));
const real = all.map((_, i) => realParts[i % 3][Math.floor(i / 3)]);

const tally = new Map(groups.map(([n]) => [n, { total: 0, same: 0, diff: 0, unsupported: 0, limit: 0, skipped: 0, errors: 0 }]));
const diffs = [], notYet = new Map(), limits = [], errorKinds = {};
all.forEach((c, i) => {
  const t = tally.get(c.group), want = real[i];
  if (c.group.startsWith("chuỗi khác") && !want.compiled) { t.skipped++; return; }
  t.total++;
  let got;
  try { got = mine(c); } catch (e) { got = { err: "SỰ CỐ", out: "", vars: {}, log: [], message: e.stack }; }
  if (want.err) { t.errors++; errorKinds[want.err] = (errorKinds[want.err] || 0) + 1; }
  if (got.kind === "unsupported") {
    t.unsupported++;
    notYet.set(got.message, [...(notYet.get(got.message) || []), c]);
  } else if (got.kind === "limit" || want.err === "TIMEOUT") {
    t.limit++;
    if (!(got.kind === "limit" && ["TIMEOUT", "RecursionError", "MemoryError", "OverflowError"].includes(want.err))) limits.push({ c, got, want });
  } else {
    const why = differs(got, want);
    if (why.length) { t.diff++; diffs.push({ c, got, want, why }); } else t.same++;
  }
});

for (const [name, t] of tally) {
  console.log(`${name}: ${t.total} chương trình (${t.errors} có lỗi Python), khớp ${t.same}, khác ${t.diff}, chưa hỗ trợ ${t.unsupported}, ` +
    `giới hạn ${t.limit}${t.skipped ? `, bỏ ${t.skipped} chuỗi không phải mã` : ""}`);
}
console.log("lỗi Python đã so:", Object.entries(errorKinds).map(([k, v]) => `${k} ${v}`).join(", "));
const show = (s) => JSON.stringify(s.length > 300 ? s.slice(0, 300) + "…" : s);
for (const [message, list] of notYet) console.log(`[chưa hỗ trợ x${list.length}] ${message} :: ${show(list[0].src.slice(-160))}`);
for (const { c, got, want } of limits) console.log(`[giới hạn] ${c.from || ""} mình: ${got.message}; Python: ${want.err} :: ${show(c.src)}`);
for (const { c, got, want, why } of diffs.slice(0, verbose ? 1e9 : 12)) {
  console.log(`\n[KHÁC: ${why.join(", ")}] ${c.from || ""}\n${c.src}\n  mình  : ${got.err} dòng ${got.line} ${show(got.out)} ${got.message || ""}` +
    `\n  Python: ${want.err} dòng ${want.line} ${show(want.out)}`);
  if (why.includes("biến cuối")) console.log("  biến mình", got.vars, "\n  biến Python", want.vars);
}
console.log(`\n${diffs.length ? "✗" : "✓"} ${all.length} lượt chạy, ${diffs.length} khác biệt, ${((Date.now() - started) / 1000).toFixed(1)} giây`);
process.exitCode = diffs.length ? 1 : 0;

/* Trình chạy tập con Python cho các bài Tin học 10. Không dùng eval. Ngữ nghĩa, tên lỗi, dòng lỗi theo Python 3.
   - run(mã, opts) trả { trace: [{line, vars, act}], error, errorInfo, vars, output }: chạy hết một lần.
   - createProgram(mã, opts).next(dữ liệu) chạy từng bước, chờ được input().
   opts: { host: {tên: hàm | {fn, min, max}}, inputs: [..] | "a\nb", maxSteps, maxOps }.
   Dòng (line) đếm từ 0. errorInfo.kind: "python" | "unsupported" (chưa hỗ trợ) | "limit" (chạm giới hạn). */
import { parse } from "./py-parse.js";
import { check } from "./py-check.js";
import { Machine } from "./py-run.js";
import { PyError, Unsupported, Limit, Func, Builtin, toJS, repr } from "./py-value.js";
import { floatDivmod } from "./py-ops.js";

export { PyError };
/* hàm của trang ném lỗi Python: throw pyError("ValueError", "...") */
export const pyError = (type, message) => new PyError(type, message);

/* bộ lệnh vườn của bài 20 (mặc định khi không truyền host) */
const nothing = () => {};
export const GARDEN_HOST = {
  toi: { fn: nothing, min: 1, max: 1 },
  tuoi: { fn: nothing, max: 1 },
  hat: { fn: nothing, max: 0 },
  trong: { fn: nothing, max: 0 },
};

function describe(e, line) {
  if (e instanceof RangeError) e = new Limit("chương trình lồng quá sâu hoặc dữ liệu quá lớn");
  if (!e.kind) throw e;
  const at = e.line ?? line;
  return { name: e.type, message: e.message, line: at, lineNo: at + 1, kind: e.kind };
}

export function createProgram(src, opts = {}) {
  const { host = GARDEN_HOST, inputs, maxSteps = 2000, maxOps } = opts;
  const queue = inputs === undefined ? null : typeof inputs === "string" ? (inputs === "" ? [] : inputs.replace(/\n$/, "").split("\n")) : [...inputs];
  const machine = new Machine(host, maxOps);
  let gen = null, info = null, waiting = null, done = false, steps = 0;
  try { gen = machine.block(check(parse(src))); } catch (e) { info = describe(e, 0); }

  function snapshot(show) {
    const chain = [];
    for (let s = machine.scope; s; s = s.parent) chain.unshift(s);
    const out = {};
    for (const sc of chain) {
      for (const [name, v] of sc.vars) {
        if (v instanceof Func || v instanceof Builtin) continue;
        try { out[name] = show(v); } catch (e) { if (!e.kind) throw e; out[name] = "..."; }
      }
    }
    return out;
  }
  const program = {
    get output() { return machine.output; },
    get error() { return info ? `${info.name}: ${info.message}` : null; },
    get errorInfo() { return info; },
    get done() { return done; },
    vars: () => snapshot((v) => toJS(v)),
    reprs: () => snapshot((v) => repr(v)),
    next(value) {
      if (info && !gen) done = true;
      if (done) return { type: "done", error: program.error, errorInfo: info };
      if (waiting && value === undefined) return waiting;
      let send = waiting ? value : undefined;
      waiting = null;
      try {
        for (;;) {
          const r = gen.next(send);
          if (r.done) break;
          if (r.value.t === "input") {
            if (queue) { send = queue.length ? queue.shift() : null; continue; }
            waiting = { type: "input", prompt: r.value.prompt, line: r.value.line };
            return waiting;
          }
          if (++steps > maxSteps) throw new Limit(`chạy quá lâu (quá ${maxSteps} bước)`, "GioiHan", r.value.line);
          const { line, act } = r.value;
          return { type: "step", line, act, fn: machine.scope.fn, depth: machine.depth, vars: snapshot((v) => toJS(v)) };
        }
      } catch (e) {
        info = describe(e, machine.line);
      }
      done = true;
      return { type: "done", error: program.error, errorInfo: info };
    },
  };
  return program;
}

export function run(src, opts = {}) {
  const program = createProgram(src, { inputs: [], ...opts });
  const trace = [];
  for (;;) {
    const s = program.next();
    if (s.type !== "step") break;
    trace.push({ line: s.line, vars: s.vars, act: s.act });
  }
  return { trace, error: program.error, errorInfo: program.errorInfo, vars: program.vars(), reprs: program.reprs(), output: program.output };
}

/* kết quả nhìn thấy trong vườn (bài 20): ô nào được mấy lít, đi qua ô nào, hát mấy lần, in ra gì */
export function outcome(res) {
  const out = { water: {}, visit: [], songs: 0, printed: "", planted: {}, error: res.error, vars: res.vars };
  let at = null;
  for (const { act } of res.trace) {
    if (!act?.host) continue;
    if (act.name === "toi") { at = act.args[0]; out.visit.push(at); }
    else if (act.name === "tuoi") out.water[at] = (out.water[at] || 0) + (act.args.length ? act.args[0] : 1);
    else if (act.name === "trong") out.planted[at] = (out.planted[at] || 0) + 1;
    else if (act.name === "hat") out.songs++;
    else if (act.name === "print") out.printed += act.text + act.end;
  }
  return out;
}

export function pyRange(a, b, step) {
  if (b === undefined) [a, b] = [0, a];
  if (step === undefined) step = 1;
  if (step === 0) throw new Error("ValueError: range() arg 3 must not be zero");
  const out = [];
  for (let v = a; step > 0 ? v < b : v > b; v += step) {
    out.push(v);
    if (out.length > 2000) throw new Error("range quá dài");
  }
  return out;
}
export function pyMod(a, b) {
  if (b === 0) throw new Error("ZeroDivisionError");
  return Number.isInteger(a) && Number.isInteger(b) ? (((a % b) + b) % b) + 0 : floatDivmod(a, b)[1];
}
export { Unsupported, Limit };

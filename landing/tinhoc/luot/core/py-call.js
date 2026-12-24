/* Gọi hàm: hàm của em (def), hàm có sẵn, print, input, hàm của trang. Gắn vào Machine.prototype. */
import { Limit, Unsupported, Func, Builtin, PyType, MAX_OUTPUT, typeErr, err, typeName, str, toJS, fromJS } from "./py-value.js";
import { arity } from "./py-lib.js";
import { Scope } from "./py-run.js";

const MAX_DEPTH = 100;
/* hàm luôn đọc hết dãy: tính ngay biểu thức sinh cho kết quả như Python */
const DRAIN = new Set(["sum", "max", "min", "sorted", "list", "tuple", "join"]);
export const PRINT = new Builtin("print", null), INPUT = new Builtin("input", null);

export const calls = {
  /* ---------- gọi hàm ---------- */
  *call(e) {
    const f = yield* this.eval(e.f);
    /* kiểm trước khi tính đối số: any/all dừng sớm trong Python nên không tính trước được */
    if (e.args.some((a) => a.gen) && !((f instanceof Builtin || f instanceof PyType) && DRAIN.has(f.name))) {
      throw new Unsupported("truyền biểu thức sinh vào hàm này (Python tính trễ)");
    }
    const args = yield* this.many(e.args);
    const kw = {};
    for (const [name, x] of e.kw) kw[name] = yield* this.eval(x);
    /* dữ liệu càng lớn tính càng nhiều phép, để vòng lặp nặng cũng chạm giới hạn sớm */
    let cost = 1;
    for (const a of [f.self, ...args]) if (typeof a === "string" || Array.isArray(a)) cost += a.length >> 6;
    this.work(cost);
    if (f === PRINT) return yield* this.print(e, args, kw);
    if (f === INPUT) return yield* this.input(e, args, kw);
    if (f instanceof Func) return yield* this.invoke(f, args, kw);
    if (f instanceof Builtin && f.host) return yield* this.hostCall(e, f, args, kw);
    if (f instanceof Builtin) {
      if (args.some((a) => a instanceof Builtin && a.host)) throw new Unsupported("truyền hàm của trang làm đối số");
      return f.fn(args, kw);
    }
    if (f instanceof PyType) {
      if (!f.fn) throw new Unsupported(`gọi ${f.name}()`);
      return f.fn(args, kw);
    }
    throw typeErr(`'${typeName(f)}' object is not callable`);
  },

  *print(e, args, kw) {
    let sep = " ", end = "\n";
    for (const [k, v] of Object.entries(kw)) {
      if (k === "flush") continue;
      if (k === "file") throw new Unsupported("print(file=...)");
      if (k !== "sep" && k !== "end") throw typeErr(`print() got an unexpected keyword argument '${k}'`);
      if (v !== null && typeof v !== "string") throw typeErr(`${k} must be None or a string, not ${typeName(v)}`);
      if (k === "sep") sep = v ?? " ";
      else end = v ?? "\n";
    }
    let text = "";
    for (let i = 0; i < args.length; i++) {
      text += (i ? sep : "") + str(args[i]);
      if (text.length > MAX_OUTPUT) throw new Limit("in ra quá nhiều");
    }
    this.write(text + end);
    yield* this.emit(e.line, "print", args.map((a) => toJS(a)), { end, text, host: true });
    return null;
  },
  write(s) {
    this.output += s;
    if (this.output.length > MAX_OUTPUT) throw new Limit("in ra quá nhiều");
  },

  *input(e, args, kw) {
    if (Object.keys(kw).length) throw typeErr("input() takes no keyword arguments");
    arity("input", args, 0, 1);
    const prompt = args.length ? str(args[0]) : "";
    this.write(prompt);
    const answer = yield { t: "input", prompt, line: e.line };
    if (answer === null || answer === undefined) throw err("EOFError", "EOF when reading a line");
    const text = String(answer);
    yield* this.emit(e.line, "input", [prompt, text]);
    return text;
  },

  *hostCall(e, f, args, kw) {
    if (Object.keys(kw).length) throw typeErr(`${f.name}() got an unexpected keyword argument '${Object.keys(kw)[0]}'`);
    const { fn, min = 0, max = Infinity } = f.host;
    if (args.length < min || args.length > max) throw typeErr(`${f.name}() sai số đối số (${args.length})`);
    const plain = args.map((a) => toJS(a));
    const result = fromJS(fn(...plain));
    yield* this.emit(e.line, f.name, plain, { end: "\n", host: true });
    return result;
  },

  *invoke(f, args, kw) {
    const { params, name } = f.def;
    if (args.length > params.length) throw typeErr(`${name}() takes ${params.length} positional arguments but ${args.length} were given`);
    const sc = new Scope(f.scope, f.def.locals, f.def.globals);
    sc.fn = name;
    args.forEach((a, i) => sc.vars.set(params[i].name, a));
    for (const [k, v] of Object.entries(kw)) {
      if (!params.some((p) => p.name === k)) throw typeErr(`${name}() got an unexpected keyword argument '${k}'`);
      if (sc.vars.has(k)) throw typeErr(`${name}() got multiple values for argument '${k}'`);
      sc.vars.set(k, v);
    }
    params.forEach((p, i) => {
      if (sc.vars.has(p.name)) return;
      if (!p.def) throw typeErr(`${name}() missing 1 required positional argument: '${p.name}'`);
      sc.vars.set(p.name, f.defaults[i]);
    });
    if (++this.depth > MAX_DEPTH) throw new Limit(`hàm gọi lồng quá ${MAX_DEPTH} lần`, "RecursionError");
    const back = this.scope, at = this.line;
    this.scope = sc;
    try {
      yield* this.emit(f.def.line, "enter", [name, ...args.map((a) => toJS(a))]);
      const signal = yield* this.block(f.def.body);
      this.line = at;
      return signal ? signal.value : null;
    } finally {
      /* giữ phạm vi của chỗ lỗi để trang còn xem được biến */
      this.depth--;
      this.scope = back;
    }
  },
};

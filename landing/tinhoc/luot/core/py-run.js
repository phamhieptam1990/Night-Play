/* Bộ thông dịch dạng generator: mỗi bước yield { t: "step" } để trang tô dòng; input() yield { t: "input" } chờ dữ liệu. */
import {
  PyError, Unsupported, Limit, Tuple, Range, Iter, Func, Builtin, typeErr, valueErr, err, typeName, truthy, toJS,
} from "./py-value.js";
import { binop, negate, compare, getItem, getSlice, setItem, delItem, iterate, items, sizeCheck } from "./py-ops.js";
import { BUILTINS, PY_NAMES } from "./py-lib.js";
import { getAttr } from "./py-method.js";
import { calls, PRINT, INPUT } from "./py-call.js";

const BREAK = { s: "break" }, CONTINUE = { s: "continue" };

export class Scope {
  constructor(parent, locals = null, globals = null) {
    this.vars = new Map();
    this.parent = parent;
    this.locals = locals;
    this.globals = globals;
    this.root = parent ? parent.root : this;
    this.comp = false;
    this.fn = null;
  }
}

export class Machine {
  constructor(host = {}, maxOps = 300000) {
    this.module = new Scope(null);
    this.scope = this.module;
    this.output = "";
    this.line = 0;
    this.emitted = 0;
    this.depth = 0;
    this.ops = 0;
    this.maxOps = maxOps;
    this.host = new Map();
    for (const [name, spec] of Object.entries(host)) {
      const h = typeof spec === "function" ? { fn: spec } : spec;
      const b = new Builtin(name, null);
      b.host = h;
      this.host.set(name, b);
    }
  }

  *emit(line, name, args = [], extra = null) {
    this.emitted++;
    this.line = line;
    yield { t: "step", line, act: { name, args, ...extra } };
  }

  work(n = 1) {
    if ((this.ops += n) > this.maxOps) throw new Limit(`chạy quá lâu (quá ${this.maxOps} phép tính)`);
  }

  /* ---------- tên ---------- */
  lookup(name, sc = this.scope) {
    if (!sc.locals || sc.globals?.has(name)) {
      const root = sc.root;
      if (root.vars.has(name)) return root.vars.get(name);
      if (this.host.has(name)) return this.host.get(name);
      if (name === "print") return PRINT;
      if (name === "input") return INPUT;
      if (BUILTINS.has(name)) return BUILTINS.get(name);
      if (PY_NAMES.has(name)) throw new Unsupported(name);
      throw err("NameError", `name '${name}' is not defined`);
    }
    if (sc.locals.has(name)) {
      if (sc.vars.has(name)) return sc.vars.get(name);
      if (sc !== this.scope) throw err("NameError", `cannot access free variable '${name}' where it is not associated with a value`);
      throw err("UnboundLocalError", `cannot access local variable '${name}' where it is not associated with a value`);
    }
    return this.lookup(name, sc.parent);
  }
  bind(name, value) {
    (this.scope.globals?.has(name) ? this.scope.root : this.scope).vars.set(name, value);
  }
  unbind(name) {
    const sc = this.scope.globals?.has(name) ? this.scope.root : this.scope;
    if (!sc.vars.delete(name)) {
      throw err(sc.locals ? "UnboundLocalError" : "NameError", `name '${name}' is not defined`);
    }
  }

  /* ---------- biểu thức ---------- */
  *eval(e) {
    switch (e.k) {
      case "num": case "str": case "const": return e.v;
      default: break;
    }
    try {
      return yield* this[e.k](e);
    } catch (x) {
      if (x.kind && x.line === null) x.line = e.line;
      throw x;
    }
  }
  *many(list) {
    const out = [];
    for (const e of list) out.push(yield* this.eval(e));
    return out;
  }
  *name(e) { return this.lookup(e.id); }
  *tuple(e) { return new Tuple(yield* this.many(e.el)); }
  *list(e) { return yield* this.many(e.el); }
  *not(e) { return !truthy(yield* this.eval(e.e)); }
  *un(e) { return negate(e.op, yield* this.eval(e.e)); }
  *bin(e) {
    const a = yield* this.eval(e.l), b = yield* this.eval(e.r);
    return binop(e.op, a, b);
  }
  *bool(e) {
    let v;
    for (const part of e.vals) {
      v = yield* this.eval(part);
      if (truthy(v) === (e.op === "or")) return v;
    }
    return v;
  }
  *cmp(e) {
    let a = yield* this.eval(e.operands[0]);
    for (let i = 0; i < e.ops.length; i++) {
      const b = yield* this.eval(e.operands[i + 1]);
      if (!compare(e.ops[i], a, b)) return false;
      a = b;
    }
    return true;
  }
  *ifx(e) { return yield* this.eval(truthy(yield* this.eval(e.c)) ? e.a : e.b); }
  *attr(e) { return getAttr(yield* this.eval(e.o), e.name); }
  *sub(e) {
    const o = yield* this.eval(e.o);
    if (e.i.k === "slice") return yield* this.sliceOf(o, e.i);
    return getItem(o, yield* this.eval(e.i));
  }
  *sliceOf(o, s) {
    const part = [];
    for (const x of [s.lo, s.hi, s.step]) part.push(x ? yield* this.eval(x) : null);
    return getSlice(o, ...part);
  }

  /* [..for..] và (..for..): tính ngay cả dãy, biến lặp có phạm vi riêng */
  *comp(e) {
    /* tính ngay chỉ đúng khi biểu thức sinh được hàm dùng hết luôn; chỗ khác Python tính trễ nên không làm */
    if (e.gen && !e.direct) throw new Unsupported("biểu thức sinh (... for ...) ngoài lời gọi hàm");
    const own = new Set();
    const names = (t) => (t.k === "name" ? own.add(t.id) : t.el?.forEach(names));
    e.clauses.forEach((c) => names(c.target));
    const outer = this.scope;
    let source = yield* this.eval(e.clauses[0].iter);
    const inner = new Scope(outer, own);
    inner.comp = true;
    const out = [];
    const self = this;
    function* level(i) {
      const c = e.clauses[i];
      if (i) source = yield* self.eval(c.iter);
      next: for (const v of iterate(source)) {
        self.work();
        yield* self.store(c.target, v);
        for (const cond of c.ifs) if (!truthy(yield* self.eval(cond))) continue next;
        if (i + 1 < e.clauses.length) yield* level(i + 1);
        else {
          out.push(yield* self.eval(e.el));
          sizeCheck(out.length);
        }
      }
    }
    this.scope = inner;
    try { yield* level(0); } finally { this.scope = outer; }
    /* biểu thức sinh (không ngoặc vuông) chỉ dùng được làm đối số của hàm */
    return e.gen ? new Iter("generator", out.values()) : out;
  }

  /* ---------- gán ---------- */
  *store(t, v) {
    if (t.k === "name") this.bind(t.id, v);
    else if (t.k === "sub") {
      const o = yield* this.eval(t.o);
      if (t.i.k === "slice") throw new Unsupported("gán vào lát cắt", t.line);
      setItem(o, yield* this.eval(t.i), v);
    } else {
      if (!(Array.isArray(v) || typeof v === "string" || v instanceof Tuple || v instanceof Iter || v instanceof Range)) {
        throw typeErr(`cannot unpack non-iterable ${typeName(v)} object`);
      }
      const parts = items(v);
      if (parts.length < t.el.length) throw valueErr(`not enough values to unpack (expected ${t.el.length}, got ${parts.length})`);
      if (parts.length > t.el.length) throw valueErr(`too many values to unpack (expected ${t.el.length})`);
      for (let i = 0; i < parts.length; i++) yield* this.store(t.el[i], parts[i]);
    }
  }
  nameOf(t) {
    if (t.k === "name") return t.id;
    if (t.k === "sub") return this.nameOf(t.o);
    return t.el?.map((x) => this.nameOf(x)).join(", ") ?? "";
  }
  shown(t) {
    if (t.k !== "name") return undefined;
    return toJS((this.scope.globals?.has(t.id) ? this.scope.root : this.scope).vars.get(t.id));
  }

  *augment(n) {
    const t = n.target;
    let o, i, old;
    if (t.k === "name") old = this.lookup(t.id);
    else {
      o = yield* this.eval(t.o);
      if (t.i.k === "slice") throw new Unsupported("gán vào lát cắt", t.line);
      i = yield* this.eval(t.i);
      old = getItem(o, i);
    }
    const v = yield* this.eval(n.value);
    let out;
    if (Array.isArray(old) && n.op === "+") {
      const more = items(v);
      sizeCheck(old.length + more.length);
      for (const x of more) old.push(x);
      out = old;
    } else {
      out = binop(n.op, old, v);
      if (Array.isArray(old) && n.op === "*") { old.splice(0, old.length, ...out); out = old; }
    }
    if (t.k === "name") this.bind(t.id, out);
    else setItem(o, i, out);
  }

  /* ---------- câu lệnh: trả tín hiệu break/continue/return ---------- */
  *block(body) {
    for (const n of body) {
      const signal = yield* this.statement(n);
      if (signal) return signal;
    }
    return null;
  }

  *statement(n) {
    this.line = n.line;
    this.work();
    try {
      return yield* this.exec(n);
    } catch (x) {
      if (x.kind && x.line === null) x.line = n.line;
      throw x;
    }
  }

  *exec(n) {
    switch (n.k) {
      case "expr": {
        const before = this.emitted;
        yield* this.eval(n.value);
        if (before === this.emitted) yield* this.emit(n.line, "eval");
        return null;
      }
      case "assign": {
        const v = yield* this.eval(n.value);
        for (const t of n.targets) yield* this.store(t, v);
        const t = n.targets[0];
        yield* this.emit(n.line, "assign", [this.nameOf(t), this.shown(t) ?? toJS(v)]);
        return null;
      }
      case "aug":
        yield* this.augment(n);
        yield* this.emit(n.line, "assign", [this.nameOf(n.target), this.shown(n.target)]);
        return null;
      case "if": {
        for (const t of n.tests) {
          const yes = truthy(yield* this.eval(t.cond));
          yield* this.emit(t.line, "test", [yes]);
          if (yes) return yield* this.block(t.body);
        }
        return n.orelse ? yield* this.block(n.orelse) : null;
      }
      case "while": return yield* this.loopWhile(n);
      case "for": return yield* this.loopFor(n);
      case "def": {
        const defaults = [];
        for (const p of n.params) defaults.push(p.def ? yield* this.eval(p.def) : null);
        this.bind(n.name, new Func(n, defaults, this.scope));
        yield* this.emit(n.line, "def", [n.name]);
        return null;
      }
      case "return": {
        const value = n.value ? yield* this.eval(n.value) : null;
        yield* this.emit(n.line, "return", [toJS(value)]);
        return { s: "return", value };
      }
      case "break": yield* this.emit(n.line, "break"); return BREAK;
      case "continue": yield* this.emit(n.line, "continue"); return CONTINUE;
      case "del":
        for (const t of n.targets) yield* this.remove(t);
        yield* this.emit(n.line, "del");
        return null;
      default:
        yield* this.emit(n.line, n.k);
        return null;
    }
  }

  *remove(t) {
    if (t.k === "name") this.unbind(t.id);
    else if (t.k === "sub") {
      const o = yield* this.eval(t.o);
      if (t.i.k === "slice") throw new Unsupported("del lát cắt", t.line);
      delItem(o, yield* this.eval(t.i));
    } else for (const x of t.el) yield* this.remove(x);
  }

  *loopWhile(n) {
    for (;;) {
      this.line = n.line;
      this.work();
      const yes = truthy(yield* this.eval(n.cond));
      yield* this.emit(n.line, "test", [yes]);
      if (!yes) return n.orelse ? yield* this.block(n.orelse) : null;
      const signal = yield* this.block(n.body);
      if (signal === BREAK) return null;
      if (signal && signal !== CONTINUE) return signal;
    }
  }

  *loopFor(n) {
    const source = yield* this.eval(n.iter);
    let count = 0;
    for (const v of iterate(source)) {
      this.work();
      yield* this.store(n.target, v);
      count++;
      yield* this.emit(n.line, "next", [toJS(v)]);
      const signal = yield* this.block(n.body);
      if (signal === BREAK) return null;
      if (signal && signal !== CONTINUE) return signal;
    }
    yield* this.emit(n.line, "done", [count]);
    return n.orelse ? yield* this.block(n.orelse) : null;
  }
}
Object.assign(Machine.prototype, calls);

/* Phân tích biểu thức (đệ quy xuống, đúng thứ tự ưu tiên của Python). Mỗi nút: { k, line, ... }. */
import { PyError, Unsupported } from "./py-value.js";

export const KEYWORDS = new Set(("False None True and as assert async await break class continue def del elif else except finally for " +
  "from global if import in is lambda nonlocal not or pass raise return try while with yield").split(" "));
const CMP = new Set(["==", "!=", "<", ">", "<=", ">="]);
const UNSUPPORTED_OP = new Set(["&", "|", "^", "<<", ">>", "@", ":=", "&=", "|=", "^=", "@=", ">>=", "<<="]);
const MAX_DEPTH = 60;

/* con trỏ trên dãy token; gặp ERR là ném lỗi của bộ tách từ */
export class Cursor {
  constructor(toks) { this.toks = toks; this.i = 0; this.depth = 0; }
  peek(n = 0) {
    const t = this.toks[Math.min(this.i + n, this.toks.length - 1)];
    if (t.t === "ERR") throw t.error;
    return t;
  }
  next() { const t = this.peek(); this.i++; return t; }
  isOp(v, n = 0) { const t = this.peek(n); return t.t === "OP" && t.v === v; }
  isKw(v, n = 0) { const t = this.peek(n); return t.t === "NAME" && t.v === v; }
  eatOp(v) { if (!this.isOp(v)) return false; this.i++; return true; }
  eatKw(v) { if (!this.isKw(v)) return false; this.i++; return true; }
  fail(msg = "invalid syntax", line) {
    const t = this.peek();
    return new PyError("SyntaxError", msg, line ?? t.line);
  }
  expectOp(v) { if (!this.eatOp(v)) throw this.fail(`expected '${v}'`); }
  name() {
    const t = this.peek();
    if (t.t !== "NAME" || KEYWORDS.has(t.v)) throw this.fail();
    this.i++;
    return t.v;
  }
}

export const startsExpr = (c) => {
  const t = c.peek();
  if (t.t === "NUM" || t.t === "STR") return true;
  if (t.t === "NAME") return !KEYWORDS.has(t.v) || ["True", "False", "None", "not", "lambda", "await"].includes(t.v);
  return t.t === "OP" && ["(", "[", "{", "-", "+", "~", "..."].includes(t.v);
};

/* a, b, c -> tuple; dùng cho vế phải, return, for ... in */
export function exprList(c) {
  const first = item(c);
  if (!c.isOp(",")) return first;
  const el = [first];
  while (c.eatOp(",")) {
    if (!startsExpr(c) && !c.isOp("*")) break;
    el.push(item(c));
  }
  return { k: "tuple", el, line: first.line };
}

function item(c) {
  if (c.isOp("*") || c.isOp("**")) throw new Unsupported("dấu * để bung danh sách", c.peek().line);
  return expr(c);
}

export function expr(c) {
  if (++c.depth > MAX_DEPTH) throw new Unsupported("biểu thức lồng quá sâu", c.peek().line);
  if (c.isKw("lambda")) throw new Unsupported("lambda", c.peek().line);
  let a = orExpr(c);
  if (c.isKw("if")) {
    c.next();
    const cond = orExpr(c);
    if (!c.eatKw("else")) throw c.fail("expected 'else' after 'if' expression", a.line);
    a = { k: "ifx", c: cond, a, b: expr(c), line: a.line };
  }
  if (c.isOp(":=")) throw new Unsupported("toán tử :=", a.line);
  c.depth--;
  return a;
}

function boolChain(c, word, next) {
  const first = next(c);
  if (!c.isKw(word)) return first;
  const vals = [first];
  while (c.eatKw(word)) vals.push(next(c));
  return { k: "bool", op: word, vals, line: first.line };
}
const orExpr = (c) => boolChain(c, "or", andExpr);
const andExpr = (c) => boolChain(c, "and", notExpr);

function notExpr(c) {
  if (c.isKw("not")) {
    const line = c.next().line;
    if (++c.depth > MAX_DEPTH) throw new Unsupported("biểu thức lồng quá sâu", line);
    const e = notExpr(c);
    c.depth--;
    return { k: "not", e, line };
  }
  return comparison(c);
}

function cmpOp(c) {
  const t = c.peek();
  if (t.t === "OP" && CMP.has(t.v)) { c.next(); return t.v; }
  if (c.isKw("in")) { c.next(); return "in"; }
  if (c.isKw("not") && c.isKw("in", 1)) { c.i += 2; return "not in"; }
  if (c.isKw("is")) throw new Unsupported("toán tử is", t.line);
  if (t.t === "OP" && UNSUPPORTED_OP.has(t.v)) throw new Unsupported(`toán tử ${t.v}`, t.line);
  return null;
}

function comparison(c) {
  const first = sum(c);
  const ops = [], operands = [first];
  for (let op = cmpOp(c); op; op = cmpOp(c)) { ops.push(op); operands.push(sum(c)); }
  return ops.length ? { k: "cmp", ops, operands, line: first.line } : first;
}

function binary(c, ops, next) {
  let a = next(c), n = 0;
  for (let t = c.peek(); t.t === "OP" && ops.includes(t.v); t = c.peek()) {
    c.next();
    if (++n > 200) throw new Unsupported("biểu thức quá dài", t.line);
    a = { k: "bin", op: t.v, l: a, r: next(c), line: a.line };
  }
  return a;
}
const sum = (c) => binary(c, ["+", "-"], term);
const term = (c) => binary(c, ["*", "/", "//", "%"], factor);

function factor(c) {
  const t = c.peek();
  if (t.t === "OP" && (t.v === "-" || t.v === "+")) {
    c.next();
    if (++c.depth > MAX_DEPTH) throw new Unsupported("biểu thức lồng quá sâu", t.line);
    const e = factor(c);
    c.depth--;
    return { k: "un", op: t.v, e, line: t.line };
  }
  if (t.t === "OP" && t.v === "~") throw new Unsupported("toán tử ~", t.line);
  return power(c);
}

/* ** ưu tiên hơn dấu trừ bên trái, nối từ phải sang */
function power(c) {
  if (c.isKw("await")) throw new Unsupported("await", c.peek().line);
  const a = primary(c);
  if (!c.eatOp("**")) return a;
  if (++c.depth > MAX_DEPTH) throw new Unsupported("biểu thức lồng quá sâu", a.line);
  const b = factor(c);
  c.depth--;
  return { k: "bin", op: "**", l: a, r: b, line: a.line };
}

function primary(c) {
  let a = atom(c);
  for (let n = 0; ; n++) {
    if (n > 100) throw new Unsupported("biểu thức quá dài", a.line);
    if (c.eatOp("(")) a = call(c, a);
    else if (c.eatOp("[")) a = { k: "sub", o: a, i: subscript(c), line: a.line };
    else if (c.eatOp(".")) a = { k: "attr", o: a, name: c.name(), line: a.line };
    else return a;
  }
}

function call(c, f) {
  const args = [], kw = [];
  while (!c.eatOp(")")) {
    if (c.isOp("*") || c.isOp("**")) throw new Unsupported("dấu * khi gọi hàm", c.peek().line);
    const e = expr(c);
    if (c.isKw("for")) {
      if (args.length || kw.length) throw c.fail("Generator expression must be parenthesized", e.line);
      const g = { k: "comp", el: e, clauses: clauses(c), gen: true, line: e.line };
      if (!c.isOp(")")) throw c.fail("Generator expression must be parenthesized", e.line);
      args.push(g);
    } else if (c.isOp("=")) {
      if (e.k !== "name" || e.paren) throw c.fail('expression cannot contain assignment, perhaps you meant "=="?', e.line);
      c.next();
      if (kw.some(([n]) => n === e.id)) throw c.fail("keyword argument repeated", e.line);
      kw.push([e.id, expr(c)]);
    } else {
      if (kw.length) throw c.fail("positional argument follows keyword argument", e.line);
      args.push(e);
    }
    if (!c.eatOp(",")) {
      if (!c.isOp(")")) throw c.fail("invalid syntax. Perhaps you forgot a comma?");
    }
  }
  for (const a of args) if (a.gen) a.direct = true;
  return { k: "call", f, args, kw, line: f.line };
}

function subscript(c) {
  const line = c.peek().line;
  const part = () => (c.isOp(":") || c.isOp("]") || c.isOp(",") ? null : expr(c));
  const lo = part();
  if (c.eatOp(":")) {
    const hi = part(), step = c.eatOp(":") ? part() : null;
    if (c.isOp(",")) throw new Unsupported("chỉ số nhiều chiều", line);
    c.expectOp("]");
    return { k: "slice", lo, hi, step, line };
  }
  if (!lo) throw c.fail();
  if (c.isOp(",")) {
    const el = [lo];
    while (c.eatOp(",")) if (!c.isOp("]")) el.push(expr(c));
    c.expectOp("]");
    return { k: "tuple", el, line };
  }
  c.expectOp("]");
  return lo;
}

function clauses(c) {
  const out = [];
  while (c.eatKw("for")) {
    const target = targetList(c);
    if (!c.eatKw("in")) throw c.fail("'in' expected after for-loop variables");
    const iter = orExpr(c), ifs = [];
    while (c.eatKw("if")) ifs.push(orExpr(c));
    out.push({ target, iter, ifs });
  }
  if (c.isKw("async")) throw new Unsupported("async", c.peek().line);
  return out;
}

/* biến đứng trước "in": tên, tuple tên, A[i] */
export function targetList(c) {
  const one = () => {
    if (c.isOp("*")) throw new Unsupported("dấu * khi gán", c.peek().line);
    return primary(c);
  };
  let t = one();
  if (c.isOp(",")) {
    const el = [t];
    while (c.eatOp(",")) {
      if (c.isKw("in") || c.isOp("=")) break;
      el.push(one());
    }
    t = { k: "tuple", el, line: t.line };
  }
  checkTarget(t);
  return t;
}

const WHAT = { num: "literal", str: "literal", const: "constant", call: "function call", cmp: "comparison", comp: "comprehension" };
export function checkTarget(t, del) {
  if (t.k === "name" || t.k === "sub") return;
  if (t.k === "attr") throw new Unsupported("gán vào thuộc tính", t.line);
  if (t.k === "tuple" || t.k === "list") return t.el.forEach((e) => checkTarget(e, del));
  throw new PyError("SyntaxError", `cannot ${del ? "delete" : "assign to"} ${WHAT[t.k] || "expression"}`, t.line);
}

function atom(c) {
  const t = c.peek(), line = t.line;
  if (t.t === "NUM") { c.next(); return { k: "num", v: t.v, line }; }
  if (t.t === "STR") {
    let v = "";
    while (c.peek().t === "STR") v += c.next().v;
    return { k: "str", v, line };
  }
  if (t.t === "NAME") {
    if (t.v === "True" || t.v === "False" || t.v === "None") { c.next(); return { k: "const", v: t.v === "None" ? null : t.v === "True", line }; }
    if (t.v === "yield" || t.v === "lambda" || t.v === "await") throw new Unsupported(t.v, line);
    if (KEYWORDS.has(t.v)) throw c.fail();
    c.next();
    return { k: "name", id: t.v, line };
  }
  if (t.t === "OP") {
    if (t.v === "{") throw new Unsupported("từ điển, tập hợp {...}", line);
    if (t.v === "...") throw new Unsupported("dấu ...", line);
    if (t.v === "(") {
      c.next();
      if (c.eatOp(")")) return { k: "tuple", el: [], line, paren: true };
      const first = item(c);
      if (c.isKw("for")) {
        const g = { k: "comp", el: first, clauses: clauses(c), gen: true, line };
        c.expectOp(")");
        return g;
      }
      if (c.isOp(",")) {
        const el = [first];
        while (c.eatOp(",")) { if (c.isOp(")")) break; el.push(item(c)); }
        c.expectOp(")");
        return { k: "tuple", el, line, paren: true };
      }
      if (!c.eatOp(")")) throw c.fail();
      return { ...first, paren: true };
    }
    if (t.v === "[") {
      c.next();
      const el = [];
      if (c.eatOp("]")) return { k: "list", el, line };
      el.push(item(c));
      if (c.isKw("for")) {
        const g = { k: "comp", el: el[0], clauses: clauses(c), line };
        c.expectOp("]");
        return g;
      }
      while (c.eatOp(",")) { if (c.isOp("]")) break; el.push(item(c)); }
      if (!c.eatOp("]")) throw c.fail("invalid syntax. Perhaps you forgot a comma?");
      return { k: "list", el, line };
    }
  }
  throw c.fail();
}

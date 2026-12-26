/* Phân tích câu lệnh. parse(mã) -> danh sách câu lệnh, hoặc ném SyntaxError/IndentationError/Unsupported. */
import { lex } from "./py-lex.js";
import { PyError, Unsupported } from "./py-value.js";
import { Cursor, KEYWORDS, expr, exprList, targetList, checkTarget, startsExpr } from "./py-expr.js";

const AUG = { "+=": "+", "-=": "-", "*=": "*", "/=": "/", "//=": "//", "%=": "%", "**=": "**" };
const NOT_YET = new Set(["class", "import", "from", "try", "with", "raise", "assert", "nonlocal", "async", "await", "yield", "lambda"]);
const MAX_BLOCK = 30;

export function parse(src) {
  if (src.length > 20000) throw new Unsupported("chương trình quá dài", 0);
  const toks = lex(src), c = new Cursor(toks);
  try {
    const body = [];
    while (c.peek().t !== "EOF") body.push(...statement(c, 0));
    return body;
  } catch (e) {
    /* như CPython: đã lỗi cú pháp thì lỗi tách từ phía sau (chuỗi dở, ký tự lạ, ngoặc chưa đóng) được ưu tiên;
       riêng lỗi thụt lề (của bộ phân tích hay của bộ tách từ) thì không đổi chỗ */
    const err = toks[toks.length - 1];
    if (e instanceof PyError && e.message !== "unexpected indent" && err.t === "ERR" && err.error !== e && err.error.type === "SyntaxError") {
      /* ngoặc chưa đóng chỉ thắng khi lỗi của bộ phân tích nằm ở dòng sau dòng mở ngoặc */
      if (err.error.unclosed === undefined || e.line > err.error.line) throw err.error;
    }
    throw e;
  }
}

function statement(c, depth) {
  const t = c.peek();
  if (t.t === "INDENT") throw new PyError("IndentationError", "unexpected indent", c.peek(1).line);
  if (t.t === "NAME") {
    if (t.v === "if") return [ifStmt(c, depth)];
    if (t.v === "while") return [whileStmt(c, depth)];
    if (t.v === "for") return [forStmt(c, depth)];
    if (t.v === "def") return [defStmt(c, depth)];
    if (t.v === "class" || t.v === "try" || t.v === "with" || t.v === "async") throw new Unsupported(`lệnh ${t.v}`, t.line);
    if (t.v === "match" && looksLikeBlock(c)) throw new Unsupported("lệnh match", t.line);
  }
  if (t.t === "OP" && t.v === "@") throw new Unsupported("decorator @", t.line);
  return simpleLine(c);
}

function looksLikeBlock(c) {
  let n = 1;
  while (!["NEWLINE", "EOF", "ERR"].includes(c.toks[c.i + n].t)) n++;
  return n > 2 && c.toks[c.i + n - 1].v === ":";
}

function simpleLine(c) {
  const out = [simple(c)];
  while (c.eatOp(";")) {
    if (c.peek().t === "NEWLINE" || c.peek().t === "EOF") break;
    out.push(simple(c));
  }
  if (c.peek().t === "NEWLINE") c.next();
  else if (c.peek().t !== "EOF") {
    const x = c.peek();
    if (x.t === "OP" && /^([&|^]=?|<<=?|>>=?|@=?|:=)$/.test(x.v)) throw new Unsupported(`toán tử ${x.v}`, x.line);
    throw c.fail();
  }
  return out;
}

function simple(c) {
  const t = c.peek(), line = t.line;
  const end = () => c.peek().t === "NEWLINE" || c.peek().t === "EOF" || c.isOp(";");
  if (t.t === "NAME") {
    if (t.v === "pass" || t.v === "break" || t.v === "continue") { c.next(); return { k: t.v, line }; }
    if (t.v === "return") { c.next(); return { k: "return", value: end() ? null : exprList(c), line }; }
    if (t.v === "global") {
      c.next();
      const names = [c.name()];
      while (c.eatOp(",")) names.push(c.name());
      return { k: "global", names, line };
    }
    if (t.v === "del") {
      c.next();
      const targets = [];
      do {
        if (end()) break;
        const e = expr(c);
        checkTarget(e, true);
        targets.push(e);
      } while (c.eatOp(","));
      if (!targets.length) throw c.fail();
      return { k: "del", targets, line };
    }
    if (NOT_YET.has(t.v)) throw new Unsupported(`lệnh ${t.v}`, line);
  }
  const first = exprList(c);
  const op = c.peek();
  if (op.t === "OP" && op.v === "=") {
    const chain = [first];
    while (c.eatOp("=")) chain.push(exprList(c));
    const value = chain.pop();
    chain.forEach((x) => checkTarget(x));
    return { k: "assign", targets: chain, value, line };
  }
  if (op.t === "OP" && AUG[op.v]) {
    if (first.k !== "name" && first.k !== "sub") {
      if (first.k === "attr") throw new Unsupported("gán vào thuộc tính", line);
      throw new PyError("SyntaxError", `'${first.k}' is an illegal expression for augmented assignment`, first.line);
    }
    c.next();
    return { k: "aug", target: first, op: AUG[op.v], value: exprList(c), line };
  }
  if (op.t === "OP" && op.v === ":" && ["name", "sub", "attr"].includes(first.k) && !["NEWLINE", "EOF"].includes(c.peek(1).t)) {
    throw new Unsupported("chú thích kiểu (tên: kiểu)", line);
  }
  return { k: "expr", value: first, line };
}

/* sau dấu ':' : cùng dòng (lệnh đơn) hoặc khối thụt lề */
function block(c, depth, what, line) {
  if (!c.eatOp(":")) throw c.fail("expected ':'");
  if (depth >= MAX_BLOCK) throw new Unsupported("lồng quá nhiều khối", line);
  if (c.peek().t !== "NEWLINE") {
    const x = c.peek();
    if (x.t === "NAME" && ["if", "while", "for", "def", "class", "try", "with"].includes(x.v)) throw c.fail();
    if (x.t === "EOF") throw c.fail();
    return simpleLine(c);
  }
  c.next();
  if (c.peek().t !== "INDENT") {
    const at = c.peek().line;
    throw new PyError("IndentationError", `expected an indented block after '${what}' statement on line ${line + 1}`, at);
  }
  c.next();
  const body = [];
  while (c.peek().t !== "DEDENT" && c.peek().t !== "EOF") body.push(...statement(c, depth + 1));
  if (c.peek().t === "DEDENT") c.next();
  return body;
}

function elseBlock(c, depth) {
  if (!c.isKw("else")) return null;
  const line = c.next().line;
  return block(c, depth, "else", line);
}

function ifStmt(c, depth) {
  const line = c.peek().line, tests = [];
  let what = "if";
  do {
    const at = c.next().line;
    const cond = expr(c);
    tests.push({ cond, body: block(c, depth, what, at), line: at });
    what = "elif";
    if (tests.length > 200) throw new Unsupported("quá nhiều elif", at);
  } while (c.isKw("elif"));
  return { k: "if", tests, orelse: elseBlock(c, depth), line };
}

function whileStmt(c, depth) {
  const line = c.next().line;
  const cond = expr(c);
  const body = block(c, depth, "while", line);
  return { k: "while", cond, body, orelse: elseBlock(c, depth), line };
}

function forStmt(c, depth) {
  const line = c.next().line;
  const target = targetList(c);
  if (!c.eatKw("in")) throw c.fail();
  const iter = exprList(c);
  const body = block(c, depth, "for", line);
  return { k: "for", target, iter, body, orelse: elseBlock(c, depth), line };
}

function defStmt(c, depth) {
  const line = c.next().line;
  const name = c.name();
  if (c.isOp("[")) throw new Unsupported("hàm tổng quát [T]", line);
  c.expectOp("(");
  const params = [];
  while (!c.eatOp(")")) {
    if (c.isOp("*") || c.isOp("**") || c.isOp("/")) throw new Unsupported("tham số * hoặc /", c.peek().line);
    const t = c.peek();
    if (!startsExpr(c) || t.t !== "NAME" || KEYWORDS.has(t.v)) throw c.fail();
    c.next();
    if (params.some((p) => p.name === t.v)) throw c.fail(`duplicate argument '${t.v}' in function definition`, t.line);
    if (c.isOp(":")) throw new Unsupported("chú thích kiểu cho tham số", t.line);
    const def = c.eatOp("=") ? expr(c) : null;
    if (!def && params.some((p) => p.def)) throw c.fail("parameter without a default follows parameter with a default", t.line);
    params.push({ name: t.v, def, line: t.line });
    if (!c.eatOp(",") && !c.isOp(")")) throw c.fail();
  }
  if (c.isOp("->")) throw new Unsupported("chú thích kiểu trả về", line);
  return { k: "def", name, params, body: block(c, depth, "function definition", line), line };
}

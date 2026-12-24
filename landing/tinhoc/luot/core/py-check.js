/* Hai lượt kiểm trước khi chạy, như CPython: (1) bảng tên: biến cục bộ, global; (2) break/continue/return đặt sai chỗ. */
import { PyError } from "./py-value.js";

function walkExpr(e, sc) {
  if (!e || typeof e !== "object") return;
  if (e.k === "name") { sc.seen.set(e.id, sc.seen.get(e.id) || "used"); return; }
  if (e.k === "comp") {
    const inner = { seen: new Map() };
    e.clauses.forEach((cl, i) => {
      walkExpr(cl.iter, i ? inner : sc);
      walkExpr(cl.target, inner);
      cl.ifs.forEach((x) => walkExpr(x, inner));
    });
    walkExpr(e.el, inner);
    const own = new Set();
    e.clauses.forEach((cl) => bound(cl.target, own));
    for (const n of inner.seen.keys()) if (!own.has(n)) sc.seen.set(n, sc.seen.get(n) || "used");
    return;
  }
  for (const key in e) {
    const v = e[key];
    if (key === "kw") v.forEach(([, x]) => walkExpr(x, sc));
    else if (Array.isArray(v)) v.forEach((x) => walkExpr(x, sc));
    else if (v && typeof v === "object") walkExpr(v, sc);
  }
}

function bound(t, set) {
  if (t.k === "name") set.add(t.id);
  else if (t.k === "tuple" || t.k === "list") t.el.forEach((x) => bound(x, set));
}

/* lượt 1: sc = { seen: Map tên -> used|assigned|param, locals: Set, globals: Set, isFunc } */
function symbols(body, sc) {
  const assign = (t) => {
    const names = new Set();
    bound(t, names);
    names.forEach((n) => { sc.seen.set(n, sc.seen.get(n) === "param" ? "param" : "assigned"); sc.locals.add(n); });
    walkExpr(t, sc);
  };
  for (const n of body) {
    if (n.k === "global") {
      for (const name of n.names) {
        const how = sc.seen.get(name);
        if (how === "param") throw new PyError("SyntaxError", `name '${name}' is parameter and global`, n.line);
        if (how && !sc.globals.has(name)) throw new PyError("SyntaxError", `name '${name}' is ${how} to before global declaration`, n.line);
        sc.globals.add(name);
      }
    } else if (n.k === "assign") { walkExpr(n.value, sc); n.targets.forEach(assign); }
    else if (n.k === "aug") { assign(n.target); walkExpr(n.value, sc); }
    else if (n.k === "del") n.targets.forEach(assign);
    else if (n.k === "expr" || n.k === "return") walkExpr(n.value, sc);
    else if (n.k === "if") { n.tests.forEach((t) => { walkExpr(t.cond, sc); symbols(t.body, sc); }); if (n.orelse) symbols(n.orelse, sc); }
    else if (n.k === "while") { walkExpr(n.cond, sc); symbols(n.body, sc); if (n.orelse) symbols(n.orelse, sc); }
    else if (n.k === "for") { walkExpr(n.iter, sc); assign(n.target); symbols(n.body, sc); if (n.orelse) symbols(n.orelse, sc); }
    else if (n.k === "def") {
      n.params.forEach((p) => walkExpr(p.def, sc));
      assign({ k: "name", id: n.name });
      const inner = { seen: new Map(), locals: new Set(), globals: new Set(), isFunc: true };
      n.params.forEach((p) => { inner.seen.set(p.name, "param"); inner.locals.add(p.name); });
      symbols(n.body, inner);
      inner.globals.forEach((g) => inner.locals.delete(g));
      n.locals = inner.locals;
      n.globals = inner.globals;
    }
  }
}

function flow(body, inFunc, inLoop) {
  for (const n of body) {
    if (n.k === "break" && !inLoop) throw new PyError("SyntaxError", "'break' outside loop", n.line);
    if (n.k === "continue" && !inLoop) throw new PyError("SyntaxError", "'continue' not properly in loop", n.line);
    if (n.k === "return" && !inFunc) throw new PyError("SyntaxError", "'return' outside function", n.line);
    if (n.k === "if") { n.tests.forEach((t) => flow(t.body, inFunc, inLoop)); if (n.orelse) flow(n.orelse, inFunc, inLoop); }
    if (n.k === "while" || n.k === "for") { flow(n.body, inFunc, true); if (n.orelse) flow(n.orelse, inFunc, inLoop); }
    if (n.k === "def") flow(n.body, true, false);
  }
}

export function check(body) {
  symbols(body, { seen: new Map(), locals: new Set(), globals: new Set(), isFunc: false });
  flow(body, false, false);
  return body;
}

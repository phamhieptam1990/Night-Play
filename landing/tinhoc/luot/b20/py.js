/* Trình chạy một tập con nhỏ của Python: for ... in range(), if, gán, +=, gọi hàm. Ngữ nghĩa đúng như Python.
   run(mã) trả { trace: [{line, vars, act}], error }. Robot chỉ làm đúng những gì trace ghi. */
const MAX_STEPS = 600;

export function pyRange(a, b, step) {
  if (b === undefined) [a, b] = [0, a];
  if (step === undefined) step = 1;
  if (step === 0) throw new Error("ValueError: range() arg 3 must not be zero");
  const out = [];
  for (let v = a; step > 0 ? v < b : v > b; v += step) {
    out.push(v);
    if (out.length > MAX_STEPS) throw new Error("range quá dài");
  }
  return out;
}
export function pyMod(a, b) {
  if (b === 0) throw new Error("ZeroDivisionError");
  const r = a % b;
  return r !== 0 && r < 0 !== b < 0 ? r + b : r + 0; /* + 0: không để lộ -0 */
}

function tokens(s) {
  const re = /\s*(\d+|[A-Za-z_]\w*|"[^"]*"|\/\/|==|!=|<=|>=|\+=|[-+*%()<>=,:;])/y, out = [];
  let m;
  s = s.trimEnd();
  while (re.lastIndex < s.length) {
    const at = re.lastIndex;
    if (!(m = re.exec(s))) throw new Error("SyntaxError: " + s.slice(at));
    out.push(m[1]);
  }
  return out;
}

/* biểu thức -> hàm (vars) => số */
function parseExpr(t, pos) {
  const peek = () => t[pos.i], eat = () => t[pos.i++];
  const need = (x) => { if (eat() !== x) throw new Error("SyntaxError: thiếu " + x); };
  function atom() {
    const x = eat();
    if (x === "-") { const v = atom(); return (s) => 0 - v(s); }
    if (x === "(") { const v = cmp(); need(")"); return v; }
    if (/^\d+$/.test(x)) return () => +x;
    if (/^"/.test(x)) return () => x.slice(1, -1);
    if (/^[A-Za-z_]/.test(x || "")) return (s) => { if (!(x in s)) throw new Error(`NameError: ${x}`); return s[x]; };
    throw new Error("SyntaxError: " + x);
  }
  const chain = (next, ops) => () => {
    let a = next();
    while (peek() in ops) {
      const f = ops[eat()], l = a, r = next();
      a = (s) => f(l(s), r(s));
    }
    return a;
  };
  const term = chain(atom, {
    "*": (a, b) => a * b + 0, "%": pyMod, "//": (a, b) => { if (b === 0) throw new Error("ZeroDivisionError"); return Math.floor(a / b) + 0; },
  });
  const sum = chain(term, { "+": (a, b) => a + b, "-": (a, b) => a - b });
  const cmp = chain(sum, {
    "==": (a, b) => a === b, "!=": (a, b) => a !== b, "<": (a, b) => a < b, ">": (a, b) => a > b, "<=": (a, b) => a <= b, ">=": (a, b) => a >= b,
  });
  return cmp();
}

function args(t, pos) {
  const out = [];
  let end = "\n";
  pos.i++; /* ( */
  while (t[pos.i] !== ")") {
    if (t[pos.i] === "end" && t[pos.i + 1] === "=") { pos.i += 2; end = t[pos.i++].slice(1, -1); }
    else out.push(parseExpr(t, pos));
    if (t[pos.i] === ",") pos.i++;
    else if (t[pos.i] !== ")") throw new Error("SyntaxError: thiếu )");
  }
  pos.i++;
  return { out, end };
}

function parse(src) {
  const rows = src.split("\n").map((raw, line) => ({ line, ind: raw.length - raw.trimStart().length, t: tokens(raw.replace(/#.*$/, "")) }))
    .filter((r) => r.t.length);
  let k = 0;
  function simple(t, pos, line) {
    const name = t[pos.i];
    if (t[pos.i + 1] === "(") { pos.i++; return { type: "call", name, ...args(t, pos), line }; }
    const op = t[pos.i + 1];
    if (op !== "=" && op !== "+=") throw new Error("SyntaxError: " + t.join(" "));
    pos.i += 2;
    return { type: op === "=" ? "set" : "add", name, e: parseExpr(t, pos), line };
  }
  function block(ind) {
    const body = [];
    while (k < rows.length && rows[k].ind >= ind) {
      const r = rows[k];
      if (r.ind > ind) throw new Error("IndentationError");
      const t = r.t, pos = { i: 0 }, line = r.line;
      k++;
      if (t[0] === "for" || t[0] === "if") {
        let node;
        if (t[0] === "for") {
          if (t[2] !== "in" || t[3] !== "range") throw new Error("SyntaxError: for");
          pos.i = 4;
          node = { type: "for", name: t[1], range: args(t, pos).out, line };
        } else {
          pos.i = 1;
          node = { type: "if", cond: parseExpr(t, pos), line };
        }
        if (t[pos.i] !== ":") throw new Error("SyntaxError: thiếu :");
        if (!rows[k] || rows[k].ind <= ind) throw new Error("IndentationError");
        node.body = block(rows[k].ind);
        body.push(node);
      } else {
        do { body.push(simple(t, pos, line)); } while (t[pos.i] === ";" && ++pos.i < t.length);
      }
    }
    return body;
  }
  return block(0);
}

export function run(src) {
  const trace = [], vars = {};
  const step = (line, act) => {
    trace.push({ line, vars: { ...vars }, act: act || null });
    if (trace.length > MAX_STEPS) throw new Error("chạy quá lâu");
  };
  function exec(body) {
    for (const n of body) {
      if (n.type === "for") {
        /* dãy range được tính MỘT lần trước vòng lặp */
        const seq = pyRange(...n.range.map((f) => f(vars)));
        for (const v of seq) { vars[n.name] = v; step(n.line, { name: "next", args: [v] }); exec(n.body); }
        step(n.line, { name: "done", args: [seq.length] });
      } else if (n.type === "if") {
        const yes = !!n.cond(vars);
        step(n.line, { name: "test", args: [yes] });
        if (yes) exec(n.body);
      } else if (n.type === "call") {
        const a = n.out.map((f) => f(vars));
        step(n.line, { name: n.name, args: a, end: n.end });
      } else {
        const v = n.e(vars);
        if (n.type === "add" && !(n.name in vars)) throw new Error(`NameError: ${n.name}`);
        vars[n.name] = n.type === "add" ? vars[n.name] + v : v;
        step(n.line, { name: "assign", args: [n.name, vars[n.name]] });
      }
    }
  }
  try { exec(parse(src)); } catch (e) { return { trace, error: e.message, vars }; }
  return { trace, error: null, vars };
}

/* kết quả nhìn thấy trong vườn: ô nào được mấy lít, đi qua ô nào, hát mấy lần, in ra gì */
export function outcome(res) {
  const out = { water: {}, visit: [], songs: 0, printed: "", planted: {}, error: res.error, vars: res.vars };
  let at = null;
  for (const { act } of res.trace) {
    if (!act) continue;
    if (act.name === "toi") { at = act.args[0]; out.visit.push(at); }
    else if (act.name === "tuoi") out.water[at] = (out.water[at] || 0) + (act.args.length ? act.args[0] : 1);
    else if (act.name === "trong") out.planted[at] = (out.planted[at] || 0) + 1;
    else if (act.name === "hat") out.songs++;
    else if (act.name === "print") out.printed += act.args.join(" ") + act.end;
  }
  return out;
}

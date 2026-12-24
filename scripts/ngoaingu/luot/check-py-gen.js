/* Sinh chương trình ngẫu nhiên có hạt giống cố định: phủ đều tính năng, có cả chương trình lỗi và bản bị làm hỏng. */
function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generator(seed) {
  const R = rng(seed);
  const int = (a, b) => a + Math.floor(R() * (b - a + 1));
  const pick = (a) => a[Math.floor(R() * a.length)];
  const chance = (p) => R() < p;
  const WORDS = ["Hà Nội", "python", "a,b,c", "  cách  ", "81723", "Lê Văn An", "0101", "Đà Lạt", "x", ""];
  const lit = () => `"${pick(WORDS)}"`;
  const INTS = ["a", "b", "c"], FLOATS = ["x", "y"], STRS = ["s", "t"], LISTS = ["A", "B"];

  const num = (d = 0) => {
    if (d > 2 || chance(0.35)) return pick([String(int(-20, 20)), pick(INTS), pick(INTS), pick(FLOATS), `${int(-9, 9)}.${int(0, 99)}`]);
    return pick([
      () => `${num(d + 1)} ${pick(["+", "-", "*", "/", "//", "%", "+", "-"])} ${num(d + 1)}`,
      () => `(${num(d + 1)}) ${pick(["*", "//", "%"])} ${pick(["3", "-3", "2.5", "-7", "4"])}`,
      () => `${pick(INTS)} ** ${int(-1, 4)}`, () => `-${pick([...INTS, ...FLOATS])}`,
      () => `abs(${num(d + 1)})`, () => `round(${num(d + 1)}${chance(0.6) ? `, ${int(-1, 3)}` : ""})`,
      () => `int(${num(d + 1)})`, () => `float(${pick(INTS)})`, () => `len(${pick([...LISTS, ...STRS])})`,
      () => `${pick(["max", "min"])}(${num(d + 1)}, ${num(d + 1)})`, () => `sum(${pick(LISTS)})`,
      () => `${pick(LISTS)}[${int(-4, 3)}]`, () => `${pick(STRS)}.${pick(["find", "count"])}(${lit()})`,
      () => `ord(${pick(STRS)}[0])`, () => `${pick(LISTS)}.count(${int(0, 5)})`,
    ])();
  };
  const text = (d = 0) => {
    if (d > 1 || chance(0.3)) return pick([lit(), pick(STRS), pick(STRS)]);
    return pick([
      () => `${text(d + 1)} + ${text(d + 1)}`, () => `${pick(STRS)} * ${int(-1, 3)}`, () => `str(${num(1)})`,
      () => `${pick(STRS)}[${slice()}]`, () => `${pick(STRS)}[${int(-3, 2)}]`, () => `chr(${int(65, 7900)})`,
      () => `${pick(STRS)}.${pick(["upper", "lower", "title", "strip", "capitalize"])}()`,
      () => `${pick(STRS)}.replace(${lit()}, ${lit()})`, () => `${lit()}.join(${pick(STRS)}.split())`,
    ])();
  };
  const slice = () => {
    const p = () => (chance(0.4) ? "" : String(int(-6, 6)));
    return `${p()}:${p()}${chance(0.3) ? `:${pick([-2, -1, 1, 2, 3])}` : ""}`;
  };
  const list = () => pick([
    () => `[${Array.from({ length: int(0, 5) }, () => int(-5, 9)).join(", ")}]`, () => `${pick(LISTS)}[${slice()}]`,
    () => `${pick(LISTS)} + [${num(1)}]`, () => `list(range(${int(-3, 3)}, ${int(-3, 8)}, ${pick([1, 2, -1, 3])}))`,
    () => `[k * ${int(1, 4)} for k in range(${int(0, 6)})]`, () => `[k for k in ${pick(LISTS)} if k ${pick([">", "<", "!="])} ${int(-2, 4)}]`,
    () => `sorted(${pick(LISTS)}${chance(0.3) ? ", reverse=True" : ""})`, () => `[${int(0, 3)}] * ${int(0, 4)}`,
  ])();
  const cond = (d = 0) => {
    if (d > 1 || chance(0.5)) {
      return pick([
        () => `${num(1)} ${pick(["<", ">", "<=", ">=", "==", "!="])} ${num(1)}`, () => `${int(-3, 3)} <= ${pick(INTS)} < ${int(0, 9)}`,
        () => `${text(1)} ${pick(["<", "==", "!=", ">", "in", "not in"])} ${text(1)}`, () => `${num(1)} ${pick(["in", "not in"])} ${pick(LISTS)}`,
        () => pick([...LISTS, ...STRS]), () => `${pick(INTS)} % ${int(2, 5)} == 0`,
      ])();
    }
    return pick([() => `${cond(d + 1)} and ${cond(d + 1)}`, () => `${cond(d + 1)} or ${cond(d + 1)}`, () => `not ${cond(d + 1)}`,
      () => `(${cond(d + 1)} or ${cond(d + 1)})`])();
  };

  const broken = () => pick([
    "print(chua_co)", 'print(a + "1")', 'a = int("3.5")', 'x = float("abc")', "print(A[99])", "print(s[99])", "print(a / (b - b))",
    "print(a % 0)", "A.remove(12345)", "print(a(1))", "s[0] = 'q'", "print(len(a))", "A.index(999)", "for k in a:\n    pass",
    "a, b = [1]", "print(A['0'])", "del KHONG", "range(1, 5, 0)", "print(sum(s))", "print(None + 1)", "[].pop()", "chua += 1",
    "print(x.upper())", "print(int(input()))", "B.pop(50)", "def g(p):\n    return p\ng()", "print(A < a)",
  ]);

  let loops = 0;
  function stmt(d, inLoop, fn) {
    const deep = d < 2;
    const options = [
      () => `${pick(INTS)} = ${chance(0.5) ? `int(${num()})` : int(-20, 50)}`, () => `${pick(FLOATS)} = ${num()} / ${pick(["4", "3", "-8"])}`,
      () => `${pick(STRS)} = ${text()}`, () => `${pick(LISTS)} = ${list()}`,
      () => `${pick(INTS)} ${pick(["+=", "-=", "*="])} ${int(-4, 6)}`, () => `${pick(FLOATS)} ${pick(["+=", "/=", "//=", "%="])} ${pick(["2", "-3", "1.5"])}`,
      () => `${pick(STRS)} += ${text(1)}`, () => `${pick(LISTS)} += [${num(1)}]`,
      () => `print(${num()})`, () => `print(${text()}, ${num()}, ${list()})`, () => `print(${cond()}, ${text()}, sep=${pick(['""', '"-"', '" | "'])})`,
      () => `print(${num()}, end=${pick(['" "', '""', '", "'])})`, () => `${pick(LISTS)}.append(${num(1)})`,
      () => `${pick(LISTS)}.insert(${int(-8, 8)}, ${num(1)})`,
      () => `if ${int(0, 9)} in ${pick(LISTS)}:\n    ${pick(LISTS)}.remove(${pick(LISTS)}[0]) if False else None`,
      () => `if ${pick(LISTS)}:\n    ${pick(INTS)} = ${pick(LISTS)}.pop(${pick(["", "0", "-1"])}) if ${pick(LISTS)} else 0`,
      () => `${pick(LISTS)}.${pick(["sort()", "reverse()", "clear()", "sort(reverse=True)", "extend([1, 2])"])}`,
      () => `${pick(INTS)}, ${pick(INTS)} = ${num(1)}, ${num(1)}`, () => `x, y = y, x`,
      () => `if len(${pick(LISTS)}) > 1:\n    A2 = ${pick(LISTS)}\n    A2[0], A2[-1] = A2[-1], A2[0]`,
      () => `w = ${text()}.split(${chance(0.5) ? "" : pick(['","', '" "', '"a"'])})\nprint(w, len(w))`,
      () => `print(type(${pick([num(), text(), cond(), list()])}))`, () => `print(divmod(${num(1)}, ${pick(["3", "-4", "2.5"])}))`,
      () => `print(round(${pick(FLOATS)} * ${int(1, 99)}, ${int(0, 3)}), str(${pick(FLOATS)}))`,
      () => `del ${pick(LISTS)}[:0]`.replace("[:0]", `[${int(-2, 2)}]`),
    ];
    if (deep) {
      const body = (l, f = fn) => block(d + 1, l, f, int(1, 3));
      options.push(
        () => `if ${cond()}:\n${body(inLoop)}${chance(0.4) ? `\nelif ${cond()}:\n${body(inLoop)}` : ""}${chance(0.5) ? `\nelse:\n${body(inLoop)}` : ""}`,
        () => `for i in range(${int(-2, 2)}, ${int(0, 6)}${chance(0.4) ? `, ${pick([1, 2, -1])}` : ""}):\n${body(true)}\n    print(i, end=" ")`,
        () => `for ch in ${pick([...STRS, ...LISTS.map((n) => `${n}[:]`)])}:\n    print(ch, end=";")\n${body(true)}`,
        () => { const n = `n${++loops}`; return `${n} = 0\nwhile ${n} < ${int(0, 5)}${chance(0.3) ? ` and ${cond()}` : ""}:\n    ${n} += 1\n${body(true)}`; },
      );
    }
    if (inLoop) options.push(() => `if ${cond()}:\n    ${pick(["break", "continue"])}`, () => `if ${cond()}:\n    ${pick(["break", "continue"])}`);
    if (fn) options.push(() => `if ${cond()}:\n    return ${pick([num(), text(), list(), ""])}`, () => `q = ${num()}\nprint(q)`);
    if (chance(0.025)) return broken();
    return pick(options)();
  }
  const indent = (s) => s.split("\n").map((l) => "    " + l).join("\n");
  const block = (d, inLoop, fn, n) => indent(Array.from({ length: n }, () => stmt(d, inLoop, fn)).join("\n"));

  function func(i) {
    const name = `f${i}`, params = pick([["p"], ["p", "q"], ["p", `q=${int(0, 9)}`], []]);
    const glob = chance(0.3) ? `    global ${pick([...INTS, ...STRS, ...LISTS])}\n` : "";
    const use = params.length ? "\n    print(p)" : "";
    const def = `def ${name}(${params.join(", ")}):\n${glob}${block(1, false, true, int(1, 3))}${use}\n    return ${pick([num(), "p" , text(), "a, b"])}`;
    const argc = chance(0.06) ? int(0, 3) : params.filter((p) => !p.includes("=")).length;
    return { def: params.length ? def : def.replace(/return p$/, "return a"), call: `print(${name}(${Array.from({ length: argc }, () => num(1)).join(", ")}))` };
  }

  function program() {
    loops = 0;
    const head = [
      `a, b, c = ${int(-20, 20)}, ${int(1, 30)}, ${int(-5, 5)}`, `x, y = ${int(-30, 30)}.${int(0, 9)}, ${int(-9, 9)} / 7`,
      `s, t = ${lit()}, ${lit()}`, `A = [${Array.from({ length: int(0, 6) }, () => int(-5, 9)).join(", ")}]`, `B = [${int(0, 9)}, ${int(0, 9)}]`,
    ];
    const funcs = Array.from({ length: chance(0.4) ? int(1, 2) : 0 }, (_, i) => func(i));
    const main = Array.from({ length: int(2, 8) }, () => stmt(0, false, false));
    return [...head, ...funcs.map((f) => f.def), ...main, ...funcs.map((f) => f.call), "print(a, b, c, x, y, s, t, A, B)"].join("\n") + "\n";
  }

  /* làm hỏng một chương trình: xoá/chèn ký tự, đổi thụt lề, cắt dòng -> thử lỗi cú pháp */
  function damage(src) {
    const lines = src.split("\n");
    const i = int(0, lines.length - 2), l = lines[i], at = int(0, Math.max(0, l.length - 1));
    const how = int(0, 6);
    if (how === 0) lines[i] = l.slice(0, at) + l.slice(at + 1);
    else if (how === 1) lines[i] = l.slice(0, at) + pick(["(", ")", "[", "]", ":", "=", "+", "*", '"', "'", ",", " x ", "$", ".", "1"]) + l.slice(at);
    else if (how === 2) lines[i] = pick(["  ", "    ", " "]) + l;
    else if (how === 3) lines[i] = l.replace(/^ {1,4}/, "");
    else if (how === 4) lines.splice(i, 1);
    else if (how === 5) lines[i] = l.replace(pick([":", ")", "(", "=", '"', "]", " in "]), "");
    else lines.splice(i, 0, pick(["else:", "break", "return", "for i in range(3):", "if a > 1:", "global a", "    pass"]));
    return lines.join("\n");
  }
  return { program, damage };
}

export function cases(count, seed = 2612) {
  const g = generator(seed), out = [];
  for (let i = 0; i < count; i++) {
    const src = g.program();
    out.push({ src: i % 5 === 4 ? g.damage(src) : src, input: i % 2 ? "7\nan\n" : "", from: `ngẫu nhiên #${i}${i % 5 === 4 ? " (làm hỏng)" : ""}` });
  }
  return out;
}

/* Hàm có sẵn (trừ print, input: nằm ở py-run vì sinh sự kiện). Mỗi hàm: fn(đối số, từ khoá). */
import { Unsupported, Tuple, Range, Iter, PyType, Builtin, TYPES, typeErr, valueErr, err, typeName, typeOf, truthy, repr, str } from "./py-value.js";
import { isNum, isInt, big, toFloat, toIndex, items, iterate, iterable, order, equals, binop, chars, sizeCheck, floatDivmod } from "./py-ops.js";

export function arity(name, args, min, max = min) {
  if (args.length < min || args.length > max) {
    throw typeErr(`${name}() takes ${min === max ? min : `${min} to ${max}`} positional arguments but ${args.length} were given`);
  }
}
/* từ khoá hợp lệ; từ khoá lạ là TypeError như Python */
export function keywords(name, kw, ok) {
  for (const k of Object.keys(kw)) if (!ok.includes(k)) throw typeErr(`${name}() got an unexpected keyword argument '${k}'`);
}

const SPACE = /^[\s\x1c-\x1f\x85]+|[\s\x1c-\x1f\x85]+$/g;
const DIGITS = "\\d(?:_?\\d)*";
const INT = new RegExp(`^[+-]?${DIGITS}$`);
const FLOAT = new RegExp(`^[+-]?(?:(?:${DIGITS}(?:\\.(?:${DIGITS})?)?|\\.${DIGITS})(?:[eE][+-]?${DIGITS})?|inf(?:inity)?|nan)$`, "i");

function checkForeignDigits(s) {
  if (/(?![0-9])\p{Nd}/u.test(s)) throw new Unsupported("chữ số không phải 0-9");
}
function toInt(args) {
  if (!args.length) return 0n;
  if (args.length === 2) throw new Unsupported("int() với cơ số");
  arity("int", args, 1, 2);
  const [v] = args;
  if (isInt(v)) return big(v);
  if (typeof v === "number") {
    if (Number.isNaN(v)) throw valueErr("cannot convert float NaN to integer");
    if (!Number.isFinite(v)) throw err("OverflowError", "cannot convert float infinity to integer");
    return BigInt(Math.trunc(v));
  }
  if (typeof v === "string") {
    const s = v.replace(SPACE, "");
    checkForeignDigits(s);
    if (!INT.test(s) || s.length > 4300) throw valueErr(`invalid literal for int() with base 10: ${repr(v)}`);
    return BigInt(s.replace(/_/g, "").replace(/^\+/, ""));
  }
  throw typeErr(`int() argument must be a string, a bytes-like object or a real number, not '${typeName(v)}'`);
}
function toFloatArg(args) {
  if (!args.length) return 0;
  arity("float", args, 1);
  const [v] = args;
  if (isNum(v)) return toFloat(v);
  if (typeof v === "string") {
    const s = v.replace(SPACE, "");
    checkForeignDigits(s);
    if (!FLOAT.test(s)) throw valueErr(`could not convert string to float: ${repr(v)}`);
    const low = s.toLowerCase();
    if (low.includes("nan")) return NaN;
    if (low.includes("inf")) return low.startsWith("-") ? -Infinity : Infinity;
    return Number(s.replace(/_/g, ""));
  }
  throw typeErr(`float() argument must be a string or a real number, not '${typeName(v)}'`);
}

/* round() làm tròn nửa về số chẵn trên đúng giá trị nhị phân của số thực */
function decimalRound(x, nd) {
  if (!Number.isFinite(x) || x === 0 || nd > 323n) return x;
  if (nd < -308n) return x < 0 ? -0 : 0;
  const view = new DataView(new ArrayBuffer(8));
  view.setFloat64(0, x);
  const raw = view.getBigUint64(0), exp = Number((raw >> 52n) & 0x7ffn), frac = raw & 0xfffffffffffffn;
  const m = exp ? frac | 0x10000000000000n : frac, e = (exp || 1) - 1075;
  let num = m, den = 1n;
  if (e >= 0) num <<= BigInt(e);
  else den <<= BigInt(-e);
  if (nd >= 0n) num *= 10n ** nd;
  else den *= 10n ** -nd;
  let q = num / den;
  const twice = (num % den) * 2n;
  if (twice > den || (twice === den && q % 2n)) q += 1n;
  return Number(`${x < 0 ? "-" : ""}${q}e${-nd}`);
}

function round(args, kw) {
  keywords("round", kw, ["ndigits"]);
  if ("ndigits" in kw) args = [...args, kw.ndigits];
  arity("round", args, 1, 2);
  const [v, n = null] = args;
  if (!isNum(v)) throw typeErr(`type ${typeName(v)} doesn't define __round__ method`);
  if (n === null) {
    if (isInt(v)) return big(v);
    if (Number.isNaN(v)) throw valueErr("cannot convert float NaN to integer");
    if (!Number.isFinite(v)) throw err("OverflowError", "cannot convert float infinity to integer");
    let r = Math.floor(v);
    if (v - r > 0.5 || (v - r === 0.5 && r % 2 !== 0)) r += 1;
    return BigInt(r);
  }
  const nd = toIndex(n);
  if (typeof v === "number") return decimalRound(v, nd);
  const x = big(v);
  if (nd >= 0n) return x;
  if (nd < -4300n) return 0n;
  const p = 10n ** -nd;
  let q = x / p, r = x % p;
  if (r < 0n) { q -= 1n; r += p; }
  if (r * 2n > p || (r * 2n === p && q % 2n !== 0n)) q += 1n;
  return q * p;
}

/* max/min: nhận dãy hoặc nhiều đối số; hỗ trợ default= và key= chưa hỗ trợ */
function extreme(name, op) {
  return (args, kw) => {
    if ("key" in kw) throw new Unsupported(`${name}() với key`);
    keywords(name, kw, ["default"]);
    if (!args.length) throw typeErr(`${name} expected at least 1 argument, got 0`);
    if (args.length > 1 && "default" in kw) throw typeErr("Cannot specify a default with multiple positional arguments");
    const a = args.length === 1 ? items(args[0]) : args;
    if (!a.length) {
      if ("default" in kw) return kw.default;
      throw valueErr(`${name}() iterable argument is empty`);
    }
    return a.reduce((best, x) => (order(op, x, best) ? x : best));
  };
}

/* sum() cộng số thực có bù sai số (Neumaier) như CPython 3.12+ */
function sum(args, kw) {
  keywords("sum", kw, ["start"]);
  if ("start" in kw) args = [...args, kw.start];
  arity("sum", args, 1, 2);
  let total = args.length > 1 ? args[1] : 0n;
  if (typeof total === "string") throw typeErr("sum() can't sum strings [use ''.join(seq) instead]");
  const a = items(args[0]);
  let i = 0;
  for (; i < a.length && typeof total !== "number"; i++) total = binop("+", total, a[i]);
  if (typeof total !== "number") return total;
  let c = 0;
  const finish = () => (c && Number.isFinite(c) ? total + c : total);
  for (; i < a.length; i++) {
    const x = a[i];
    if (typeof x === "number") {
      const t = total + x;
      c += Math.abs(total) >= Math.abs(x) ? total - t + x : x - t + total;
      total = t;
    } else if (isInt(x)) {
      /* CPython 3.14: số nguyên trong phần số thực cũng được bù sai số */
      const v = toFloat(x), t = total + v;
      c += Math.abs(total) >= Math.abs(v) ? total - t + v : v - t + total;
      total = t;
    } else {
      total = binop("+", finish(), x);
      for (i++; i < a.length; i++) total = binop("+", total, a[i]);
      return total;
    }
  }
  return finish();
}

export function sortList(a, kw) {
  if ("key" in kw && kw.key !== null) throw new Unsupported("sắp xếp với key");
  keywords("sort", kw, ["reverse", "key"]);
  const rev = "reverse" in kw && truthy(kw.reverse);
  a.sort((x, y) => {
    const [p, q] = rev ? [y, x] : [x, y];
    return order("<", p, q) ? -1 : order("<", q, p) ? 1 : 0;
  });
}

function range(args) {
  if (!args.length) throw typeErr("range expected at least 1 argument, got 0");
  if (args.length > 3) throw typeErr(`range expected at most 3 arguments, got ${args.length}`);
  let [a, b, s = 1n] = args.map((v) => toIndex(v));
  if (args.length === 1) [a, b] = [0n, a];
  if (s === 0n) throw valueErr("range() arg 3 must not be zero");
  return new Range(a, b, s);
}

function length(v) {
  if (typeof v === "string") return BigInt(chars(v).length);
  if (Array.isArray(v)) return BigInt(v.length);
  if (v instanceof Tuple) return BigInt(v.a.length);
  if (v instanceof Range) return v.length;
  throw typeErr(`object of type '${typeName(v)}' has no len()`);
}

function isInstance(v, t) {
  if (t instanceof Tuple) return t.a.some((x) => isInstance(v, x));
  if (!(t instanceof PyType)) throw typeErr("isinstance() arg 2 must be a type, a tuple of types, or a union");
  return typeOf(v) === t || (t === TYPES.int && typeof v === "boolean");
}

const one = (name, fn) => (args, kw) => { keywords(name, kw, []); arity(name, args, 1); return fn(args[0]); };
const plain = (name, fn) => (args, kw) => { keywords(name, kw, []); return fn(args); };

export const BUILTINS = new Map();
const def = (name, fn) => BUILTINS.set(name, new Builtin(name, fn));
const type = (name, fn) => { TYPES[name].fn = fn; BUILTINS.set(name, TYPES[name]); };

type("int", (args, kw) => { if (Object.keys(kw).length) throw new Unsupported("int() với từ khoá"); return toInt(args); });
type("float", plain("float", toFloatArg));
type("str", plain("str", (args) => {
  if (args.length > 1) throw new Unsupported("str() nhiều đối số");
  return args.length ? str(args[0]) : "";
}));
type("bool", plain("bool", (args) => { arity("bool", args, 0, 1); return args.length ? truthy(args[0]) : false; }));
type("list", plain("list", (args) => { arity("list", args, 0, 1); return args.length ? items(args[0]) : []; }));
type("tuple", plain("tuple", (args) => { arity("tuple", args, 0, 1); return new Tuple(args.length ? items(args[0]) : []); }));
type("range", plain("range", range));
type("type", plain("type", (args) => {
  if (args.length === 3) throw new Unsupported("type() ba đối số");
  if (args.length !== 1) throw typeErr("type() takes 1 or 3 arguments");
  return typeOf(args[0]);
}));

def("len", one("len", length));
def("repr", one("repr", (v) => repr(v)));
def("abs", one("abs", (v) => {
  if (!isNum(v)) throw typeErr(`bad operand type for abs(): '${typeName(v)}'`);
  if (typeof v === "number") return Math.abs(v);
  return big(v) < 0n ? -big(v) : big(v);
}));
def("ord", one("ord", (v) => {
  if (typeof v !== "string") throw typeErr(`ord() expected string of length 1, but ${typeName(v)} found`);
  if (chars(v).length !== 1) throw typeErr(`ord() expected a character, but string of length ${chars(v).length} found`);
  return BigInt(v.codePointAt(0));
}));
def("chr", one("chr", (v) => {
  const n = toIndex(v);
  if (n < 0n || n > 0x10ffffn) throw valueErr("chr() arg not in range(0x110000)");
  return String.fromCodePoint(Number(n));
}));
def("round", round);
def("max", extreme("max", ">"));
def("min", extreme("min", "<"));
def("sum", sum);
def("sorted", (args, kw) => { arity("sorted", args, 1); const a = items(args[0]); sortList(a, kw); return a; });
def("reversed", one("reversed", (v) => {
  if (!(Array.isArray(v) || typeof v === "string" || v instanceof Tuple || v instanceof Range)) throw typeErr(`'${typeName(v)}' object is not reversible`);
  const name = Array.isArray(v) ? "list_reverseiterator" : "reversed";
  const a = Array.isArray(v) ? v : items(v);
  const start = a.length - 1;
  return new Iter(name, (function* () { for (let i = start; i >= 0 && i < a.length; i--) yield a[i]; })());
}));
def("enumerate", (args, kw) => {
  keywords("enumerate", kw, ["start"]);
  if ("start" in kw) args = [...args, kw.start];
  arity("enumerate", args, 1, 2);
  let i = args.length > 1 ? toIndex(args[1]) : 0n;
  const source = iterable(args[0]);
  return new Iter("enumerate", (function* () { for (const x of iterate(source)) yield new Tuple([i++, x]); })());
});
def("zip", (args, kw) => {
  if (Object.keys(kw).length) throw new Unsupported("zip() với từ khoá");
  args.forEach(iterable);
  return new Iter("zip", (function* () {
    const its = args.map((v) => iterate(v));
    while (its.length) {
      const row = [];
      for (const it of its) {
        const r = it.next();
        if (r.done) return;
        row.push(r.value);
      }
      yield new Tuple(row);
    }
  })());
});
def("any", one("any", (v) => items(v).some(truthy)));
def("all", one("all", (v) => items(v).every(truthy)));
def("divmod", plain("divmod", (args) => {
  arity("divmod", args, 2);
  const [a, b] = args;
  if (!isNum(a) || !isNum(b)) throw typeErr(`unsupported operand type(s) for divmod(): '${typeName(a)}' and '${typeName(b)}'`);
  if (typeof a === "number" || typeof b === "number") return new Tuple(floatDivmod(toFloat(a), toFloat(b)));
  return new Tuple([binop("//", a, b), binop("%", a, b)]);
}));
def("pow", plain("pow", (args) => {
  if (args.length === 3) throw new Unsupported("pow() ba đối số");
  arity("pow", args, 2);
  return binop("**", args[0], args[1]);
}));
def("isinstance", plain("isinstance", (args) => { arity("isinstance", args, 2); return isInstance(args[0], args[1]); }));
export { equals, sizeCheck };

/* tên có trong Python nhưng trình này chưa làm: báo "chưa hỗ trợ", không giả làm NameError */
export const PY_NAMES = new Set(("__name__ __doc__ __builtins__ __file__ __build_class__ __import__ __debug__ __spec__ __loader__ __package__ " +
  "aiter anext ascii bin breakpoint bytearray bytes callable classmethod compile complex delattr dict dir eval exec " +
  "exit filter format frozenset getattr globals hasattr hash help hex id issubclass iter locals map memoryview next object oct open " +
  "property quit set setattr slice staticmethod super vars copyright credits license Ellipsis NotImplemented BaseException Exception " +
  "ArithmeticError AssertionError AttributeError EOFError ImportError IndexError KeyError KeyboardInterrupt LookupError " +
  "MemoryError NameError OSError OverflowError RecursionError RuntimeError StopIteration SyntaxError SystemExit TypeError " +
  "ValueError ZeroDivisionError IndentationError TabError UnboundLocalError NotImplementedError FileNotFoundError").split(" "));
export { sum, round };

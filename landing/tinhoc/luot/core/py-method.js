/* Phương thức của xâu, danh sách, tuple. getAttr(đối tượng, tên) trả hàm đã gắn đối tượng. */
import { Unsupported, Tuple, Range, Builtin, typeErr, valueErr, err, typeName, repr } from "./py-value.js";
import { isInt, big, toIndex, items, equals, chars, sizeCheck } from "./py-ops.js";
import { arity, keywords, sortList } from "./py-lib.js";

const WS = "[\\t-\\r\\x1c-\\x20\\x85\\xa0\\u1680\\u2000-\\u200a\\u2028\\u2029\\u202f\\u205f\\u3000]";
const LSTRIP = new RegExp(`^${WS}+`), RSTRIP = new RegExp(`${WS}+$`), SPLIT = new RegExp(`${WS}+`);
const ALL = (re) => (s) => s.length > 0 && chars(s).every((c) => re.test(c));
const CASED = /[\p{Lu}\p{Ll}\p{Lt}]/u;

const needStr = (v, what) => {
  if (typeof v !== "string") throw typeErr(`${what} must be str, not ${typeName(v)}`);
  return v;
};

/* start/end của find, count, startswith... theo vị trí ký tự */
function window_(a, start = null, end = null) {
  const n = a.length;
  const fix = (v, d) => {
    if (v === null) return d;
    if (!isInt(v)) throw typeErr("slice indices must be integers or None or have an __index__ method");
    let k = Number(big(v));
    if (k < 0) k = Math.max(0, k + n);
    return k;
  };
  return [fix(start, 0), Math.min(fix(end, n), n)];
}
function findIn(s, sub, start, end, last) {
  const a = chars(s), [lo, hi] = window_(a, start, end);
  if (lo > hi) return -1;
  const part = a.slice(lo, hi).join("");
  const at = last ? part.lastIndexOf(sub) : part.indexOf(sub);
  return at < 0 ? -1 : lo + chars(part.slice(0, at)).length;
}
function count(s, sub, start, end) {
  const a = chars(s), [lo, hi] = window_(a, start, end);
  if (lo > hi) return 0n;
  const part = a.slice(lo, hi).join("");
  if (sub === "") return BigInt(hi - lo + 1);
  return BigInt(part.split(sub).length - 1);
}

function split(s, args, kw, right) {
  const name = right ? "rsplit" : "split";
  keywords(name, kw, ["sep", "maxsplit"]);
  arity(name, args, 0, 2);
  const sep = "sep" in kw ? kw.sep : args[0] ?? null;
  const max = Number(toIndex("maxsplit" in kw ? kw.maxsplit : args[1] ?? -1n));
  if (sep !== null) {
    needStr(sep, "sep");
    if (sep === "") throw valueErr("empty separator");
  }
  if (right && max >= 0) throw new Unsupported("rsplit() với maxsplit");
  if (sep === null) {
    let rest = s.replace(LSTRIP, "");
    const out = [];
    while (rest !== "") {
      const m = max >= 0 && out.length >= max ? null : SPLIT.exec(rest);
      if (!m) { out.push(max >= 0 && out.length >= max ? rest : rest.replace(RSTRIP, "")); break; }
      out.push(rest.slice(0, m.index));
      rest = rest.slice(m.index + m[0].length);
      sizeCheck(out.length);
    }
    return out;
  }
  const parts = s.split(sep);
  sizeCheck(parts.length);
  if (max >= 0 && parts.length > max + 1) parts.push(parts.splice(max).join(sep));
  return parts;
}

function strip(s, args, left, right) {
  const set = args[0] ?? null;
  if (set === null) {
    if (left) s = s.replace(LSTRIP, "");
    return right ? s.replace(RSTRIP, "") : s;
  }
  const bad = new Set(chars(needStr(set, "strip arg"))), a = chars(s);
  let i = 0, j = a.length;
  if (left) while (i < j && bad.has(a[i])) i++;
  if (right) while (j > i && bad.has(a[j - 1])) j--;
  return a.slice(i, j).join("");
}

function title(s) {
  let prev = false, out = "";
  for (const c of s) {
    out += prev ? c.toLowerCase() : c.toUpperCase();
    prev = CASED.test(c);
  }
  return out;
}

function pad(s, args, mode) {
  arity(mode, args, mode === "zfill" ? 1 : 1, mode === "zfill" ? 1 : 2);
  const width = Number(toIndex(args[0])), fill = args.length > 1 ? needStr(args[1], "fill") : mode === "zfill" ? "0" : " ";
  if (chars(fill).length !== 1) throw typeErr("The fill character must be exactly one character long");
  const extra = width - chars(s).length;
  if (extra <= 0) return s;
  sizeCheck(extra / 4);
  if (mode === "ljust") return s + fill.repeat(extra);
  if (mode === "rjust") return fill.repeat(extra) + s;
  if (mode === "zfill") return /^[+-]/.test(s) ? s[0] + fill.repeat(extra) + s.slice(1) : fill.repeat(extra) + s;
  const left = Math.floor(extra / 2) + (extra & width & 1);
  return fill.repeat(left) + s + fill.repeat(extra - left);
}

/* [số đối số ít nhất, nhiều nhất, hàm(xâu, đối số)] */
const STR = {
  upper: [0, 0, (s) => s.toUpperCase()],
  lower: [0, 0, (s) => s.toLowerCase()],
  title: [0, 0, title],
  capitalize: [0, 0, (s) => { const [f = "", ...r] = chars(s); return f.toUpperCase() + r.join("").toLowerCase(); }],
  swapcase: [0, 0, (s) => chars(s).map((c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase())).join("")],
  isdigit: [0, 0, ALL(/[\p{Nd}²³¹]/u)],
  isnumeric: [0, 0, ALL(/\p{N}/u)],
  isdecimal: [0, 0, ALL(/\p{Nd}/u)],
  isalpha: [0, 0, ALL(/\p{L}/u)],
  isalnum: [0, 0, ALL(/[\p{L}\p{N}]/u)],
  isspace: [0, 0, ALL(new RegExp(WS))],
  isupper: [0, 0, (s) => CASED.test(s) && s === s.toUpperCase()],
  islower: [0, 0, (s) => CASED.test(s) && s === s.toLowerCase()],
  find: [1, 3, (s, [x, a, b]) => BigInt(findIn(s, needStr(x, "argument 1"), a, b))],
  rfind: [1, 3, (s, [x, a, b]) => BigInt(findIn(s, needStr(x, "argument 1"), a, b, true))],
  index: [1, 3, (s, [x, a, b]) => found(findIn(s, needStr(x, "argument 1"), a, b))],
  rindex: [1, 3, (s, [x, a, b]) => found(findIn(s, needStr(x, "argument 1"), a, b, true))],
  count: [1, 3, (s, [x, a, b]) => count(s, needStr(x, "argument 1"), a, b)],
  startswith: [1, 3, (s, args) => edge(s, args, "startsWith")],
  endswith: [1, 3, (s, args) => edge(s, args, "endsWith")],
  replace: [2, 3, (s, [a, b, n = -1n]) => {
    needStr(a, "argument 1");
    needStr(b, "argument 2");
    let max = Number(toIndex(n));
    if (max < 0) max = Infinity;
    const parts = a === "" ? ["", ...chars(s), ""] : s.split(a);
    let out = parts[0];
    for (let i = 1; i < parts.length; i++) {
      out += (i <= max ? b : a) + parts[i];
      sizeCheck(out.length / 4);
    }
    return out;
  }],
  join: [1, 1, (s, [seq]) => {
    const a = items(seq);
    a.forEach((x, i) => { if (typeof x !== "string") throw typeErr(`sequence item ${i}: expected str instance, ${typeName(x)} found`); });
    sizeCheck((a.reduce((n, x) => n + x.length + s.length, 0)) / 4);
    return a.join(s);
  }],
};
const found = (i) => {
  if (i < 0) throw valueErr("substring not found");
  return BigInt(i);
};
function edge(s, [x, start, end], how) {
  const a = chars(s), [lo, hi] = window_(a, start, end);
  const options = x instanceof Tuple ? x.a : [x];
  options.forEach((o) => needStr(o, "startswith/endswith arg"));
  return lo <= hi && options.some((o) => a.slice(lo, hi).join("")[how](o));
}

function position(a, x, start, end) {
  const [lo, hi] = window_(a, start, end);
  for (let i = lo; i < hi; i++) if (a[i] === x || equals(a[i], x)) return i;
  return -1;
}
const LIST = {
  append: [1, 1, (a, [x]) => { sizeCheck(a.length + 1); a.push(x); return null; }],
  extend: [1, 1, (a, [x]) => { const more = items(x); sizeCheck(a.length + more.length); for (const v of more) a.push(v); return null; }],
  insert: [2, 2, (a, [i, x]) => {
    sizeCheck(a.length + 1);
    let k = Number(toIndex(i));
    if (k < 0) k = Math.max(0, a.length + k);
    a.splice(Math.min(k, a.length), 0, x);
    return null;
  }],
  remove: [1, 1, (a, [x]) => {
    const i = position(a, x);
    if (i < 0) throw valueErr("list.remove(x): x not in list");
    a.splice(i, 1);
    return null;
  }],
  pop: [0, 1, (a, [i = -1n]) => {
    let k = Number(toIndex(i));
    if (!a.length) throw err("IndexError", "pop from empty list");
    if (k < 0) k += a.length;
    if (k < 0 || k >= a.length) throw err("IndexError", "pop index out of range");
    return a.splice(k, 1)[0];
  }],
  clear: [0, 0, (a) => { a.length = 0; return null; }],
  index: [1, 3, (a, [x, s, e]) => {
    const i = position(a, x, s, e);
    if (i < 0) throw valueErr(`${repr(x)} is not in list`);
    return BigInt(i);
  }],
  count: [1, 1, (a, [x]) => BigInt(a.filter((v) => v === x || equals(v, x)).length)],
  reverse: [0, 0, (a) => { a.reverse(); return null; }],
  copy: [0, 0, (a) => a.slice()],
  sort: null,
};

/* phương thức Python có mà ở đây chưa làm */
const OTHER = {
  str: "casefold center encode expandtabs format format_map isascii isidentifier isprintable istitle ljust maketrans partition removeprefix " +
    "removesuffix rjust rpartition rsplit split splitlines strip lstrip rstrip translate zfill",
  int: "as_integer_ratio bit_count bit_length conjugate denominator from_bytes imag numerator real to_bytes is_integer",
  float: "as_integer_ratio conjugate fromhex hex imag is_integer real",
  range: "count index start stop step",
  tuple: "",
  list: "",
};

export function getAttr(o, name) {
  const t = typeName(o);
  const bind = (fn) => new Builtin(name, fn, o);
  const table = typeof o === "string" ? STR : Array.isArray(o) ? LIST : null;
  if (typeof o === "string") {
    if (name === "split" || name === "rsplit") return bind((args, kw) => split(o, args, kw, name === "rsplit"));
    if (name === "strip" || name === "lstrip" || name === "rstrip") {
      return bind((args, kw) => { keywords(name, kw, []); arity(name, args, 0, 1); return strip(o, args, name !== "rstrip", name !== "lstrip"); });
    }
    if (["center", "ljust", "rjust", "zfill"].includes(name)) return bind((args, kw) => { keywords(name, kw, []); return pad(o, args, name); });
  }
  if (Array.isArray(o) && name === "sort") {
    return bind((args, kw) => {
      if (args.length) throw typeErr("sort() takes no positional arguments");
      sortList(o, kw);
      return null;
    });
  }
  if (o instanceof Tuple && (name === "count" || name === "index")) {
    const [min, max, fn] = LIST[name];
    return bind((args, kw) => { keywords(name, kw, []); arity(name, args, min, max); return fn(o.a, args); });
  }
  if (table && Object.hasOwn(table, name)) {
    const [min, max, fn] = table[name];
    return bind((args, kw) => { keywords(name, kw, []); arity(name, args, min, max); return fn(o, args); });
  }
  const known = typeof o === "boolean" ? OTHER.int : OTHER[t];
  if (name.startsWith("__") || known === undefined || known.split(" ").includes(name) || o instanceof Range) {
    throw new Unsupported(`thuộc tính .${name} của ${t}`);
  }
  throw err("AttributeError", `'${t}' object has no attribute '${name}'`);
}

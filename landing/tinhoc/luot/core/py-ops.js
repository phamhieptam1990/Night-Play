/* Phép toán, so sánh, chỉ số, cắt lát, duyệt: ngữ nghĩa Python. */
import { PyError, Unsupported, Limit, Tuple, Range, Iter, typeErr, valueErr, err, typeName, repr, MAX_ITEMS, MAX_BITS } from "./py-value.js";

export const isNum = (v) => typeof v === "bigint" || typeof v === "number" || typeof v === "boolean";
export const isInt = (v) => typeof v === "bigint" || typeof v === "boolean";
export const big = (v) => (typeof v === "boolean" ? BigInt(v) : v);
export function toFloat(v) {
  const n = Number(v);
  if (!Number.isFinite(n) && typeof v === "bigint") throw err("OverflowError", "int too large to convert to float");
  return n;
}
export function toIndex(v, what = "integer") {
  if (!isInt(v)) throw typeErr(`'${typeName(v)}' object cannot be interpreted as an ${what}`);
  return big(v);
}
export function sizeCheck(n) {
  if (n > MAX_ITEMS) throw new Limit(`dãy quá dài (hơn ${MAX_ITEMS} phần tử)`);
  return n;
}
const bits = (v) => (v < 0n ? -v : v).toString(2).length;
const cap = (v) => {
  if (bits(v) > MAX_BITS) throw new Limit("số quá lớn");
  return v;
};
const zero = (msg) => err("ZeroDivisionError", msg);

function trueDivInt(a, b) {
  if (b === 0n) throw zero("division by zero");
  const safe = 9007199254740992n, abs = (x) => (x < 0n ? -x : x);
  if (abs(a) <= safe && abs(b) <= safe) return Number(a) / Number(b);
  /* làm tròn đúng: lấy 65 bit thương rồi gộp phần dư vào bit cuối */
  const k = 65 - (bits(a) - bits(b));
  const n = abs(a) << BigInt(Math.max(k, 0)), d = abs(b) << BigInt(Math.max(-k, 0));
  let q = n / d;
  if (n % d) q |= 1n;
  const out = Number(q) * 2 ** -k * ((a < 0n) !== (b < 0n) ? -1 : 1);
  if (!Number.isFinite(out)) throw err("OverflowError", "integer division result too large for a float");
  return out;
}

export function floatDivmod(a, b) {
  if (b === 0) throw zero("float modulo");
  let mod = a % b, div = (a - mod) / b;
  if (mod) {
    if (b < 0 !== mod < 0) { mod += b; div -= 1; }
  } else mod = b < 0 ? -0 : 0;
  let q;
  if (div) {
    q = Math.floor(div);
    if (div - q > 0.5) q += 1;
  } else q = a / b < 0 || Object.is(a / b, -0) ? -0 : 0;
  return [q, mod];
}

function intOp(op, a, b) {
  switch (op) {
    case "+": return cap(a + b);
    case "-": return cap(a - b);
    case "*": if (bits(a) + bits(b) > MAX_BITS) throw new Limit("số quá lớn"); return a * b;
    case "/": return trueDivInt(a, b);
    case "//": case "%": {
      if (b === 0n) throw zero("integer division or modulo by zero");
      let q = a / b, r = a % b;
      if (r !== 0n && r < 0n !== b < 0n) { q -= 1n; r += b; }
      return op === "//" ? q : r;
    }
    case "**": {
      if (b < 0n) return floatOp("**", toFloat(a), toFloat(b));
      if (a === 0n || a === 1n) return b === 0n ? 1n : a;
      if (a === -1n) return b % 2n ? -1n : 1n;
      if (BigInt(bits(a)) * b > BigInt(MAX_BITS)) throw new Limit("số quá lớn");
      return a ** b;
    }
    default: return null;
  }
}

/* số thực mũ số nguyên: tính đúng tuyệt đối rồi làm tròn một lần (như libm), vì ** của JS lệch chữ số cuối */
function intPow(x, n) {
  if (x === 0) return x ** n;
  const view = new DataView(new ArrayBuffer(8));
  view.setFloat64(0, x);
  const raw = view.getBigUint64(0), exp = Number((raw >> 52n) & 0x7ffn), frac = raw & 0xfffffffffffffn;
  let m = exp ? frac | 0x10000000000000n : frac, e = (exp || 1) - 1075;
  while (!(m & 1n)) { m >>= 1n; e++; }
  const k = Math.abs(n), sign = x < 0 && k % 2 ? -1 : 1, total = e * k;
  const p = m ** BigInt(k);
  /* ngoài dải số thực chuẩn thì để Math lo (vô cực hoặc số rất nhỏ) */
  const size = bits(p) + total;
  if (size > 1020 || size < -1000) return x ** n;
  const scale = (v, s) => (s > 1000 ? v * 2 ** 1000 * 2 ** (s - 1000) : s < -1000 ? v * 2 ** -1000 * 2 ** (s + 1000) : v * 2 ** s);
  if (n > 0) {
    const cut = Math.max(0, bits(p) - 65);
    let q = p >> BigInt(cut);
    if (cut && q << BigInt(cut) !== p) q |= 1n;
    return sign * scale(Number(q), total + cut);
  }
  const s = bits(p) + 65;
  let q = (1n << BigInt(s)) / p;
  if ((1n << BigInt(s)) % p) q |= 1n;
  return sign * scale(Number(q), -s - total);
}

function floatOp(op, a, b) {
  switch (op) {
    case "+": return a + b;
    case "-": return a - b;
    case "*": return a * b;
    case "/": if (b === 0) throw zero("float division by zero"); return a / b;
    case "//": return floatDivmod(a, b)[0];
    case "%": return floatDivmod(a, b)[1];
    case "**": {
      if (b === 0 || a === 1) return 1;
      if (a === 0 && b < 0) throw zero("0.0 cannot be raised to a negative power");
      if (a < 0 && Number.isFinite(a) && Number.isFinite(b) && !Number.isInteger(b)) throw new Unsupported("số phức (số âm mũ số lẻ)");
      if (a === -1 && !Number.isFinite(b)) return 1;
      const r = b === 0.5 && a >= 0 ? Math.sqrt(a) : Number.isInteger(b) && Math.abs(b) <= 64 && Number.isFinite(a) ? intPow(a, b) : a ** b;
      if (!Number.isFinite(r) && Number.isFinite(a) && Number.isFinite(b)) throw err("OverflowError", "Numerical result out of range");
      return r;
    }
    default: return null;
  }
}

const unsupportedOperands = (op, a, b) => typeErr(`unsupported operand type(s) for ${op}: '${typeName(a)}' and '${typeName(b)}'`);

export function binop(op, a, b) {
  if (isNum(a) && isNum(b)) {
    if (typeof a === "number" || typeof b === "number") return floatOp(op, toFloat(a), toFloat(b));
    return intOp(op, big(a), big(b));
  }
  if (op === "+") {
    if (typeof a === "string" && typeof b === "string") { sizeCheck((a.length + b.length) / 4); return a + b; }
    if (Array.isArray(a) && Array.isArray(b)) { sizeCheck(a.length + b.length); return a.concat(b); }
    if (a instanceof Tuple && b instanceof Tuple) { sizeCheck(a.a.length + b.a.length); return new Tuple(a.a.concat(b.a)); }
  }
  if (op === "*") {
    const [seq, n] = isInt(a) ? [b, a] : [a, b];
    if (isInt(n) && (typeof seq === "string" || Array.isArray(seq) || seq instanceof Tuple)) return repeat(seq, big(n));
  }
  if (op === "%" && typeof a === "string") throw new Unsupported("định dạng xâu bằng %");
  throw unsupportedOperands(op, a, b);
}

function repeat(seq, n) {
  const items = seq instanceof Tuple ? seq.a : seq;
  if (n <= 0n || items.length === 0) n = 0n;
  else if (n > BigInt(MAX_ITEMS)) throw new Limit("dãy quá dài");
  sizeCheck((items.length * Number(n)) / (typeof seq === "string" ? 4 : 1));
  if (typeof seq === "string") return seq.repeat(Number(n));
  const out = [];
  for (let i = 0n; i < n; i++) for (const x of items) out.push(x);
  return seq instanceof Tuple ? new Tuple(out) : out;
}

export function negate(op, v) {
  if (!isNum(v)) throw typeErr(`bad operand type for unary ${op}: '${typeName(v)}'`);
  if (typeof v === "number") return op === "-" ? -v : v;
  return op === "-" ? -big(v) : big(v);
}

export function equals(a, b, depth = 0) {
  if (isNum(a) && isNum(b)) return big(a) == big(b);
  if (a === b) return true;
  const seq = Array.isArray(a) && Array.isArray(b) ? [a, b] : a instanceof Tuple && b instanceof Tuple ? [a.a, b.a] : null;
  if (seq) {
    if (depth > 20) throw new Unsupported("so sánh dãy tự chứa chính nó");
    return seq[0].length === seq[1].length && seq[0].every((x, i) => x === seq[1][i] || equals(x, seq[1][i], depth + 1));
  }
  if (a instanceof Range && b instanceof Range) {
    return a.length === b.length && (a.length === 0n || (a.start === b.start && (a.length === 1n || a.step === b.step)));
  }
  return false;
}

function strCmp(a, b) {
  for (let i = 0; i < a.length && i < b.length;) {
    const x = a.codePointAt(i), y = b.codePointAt(i);
    if (x !== y) return x - y;
    i += x > 65535 ? 2 : 1;
  }
  return a.length - b.length;
}

const ORDER = { "<": (x, y) => x < y, ">": (x, y) => x > y, "<=": (x, y) => x <= y, ">=": (x, y) => x >= y };
export function order(op, a, b, depth = 0) {
  if (isNum(a) && isNum(b)) return ORDER[op](big(a), big(b));
  if (typeof a === "string" && typeof b === "string") return ORDER[op](strCmp(a, b), 0);
  const seq = Array.isArray(a) && Array.isArray(b) ? [a, b] : a instanceof Tuple && b instanceof Tuple ? [a.a, b.a] : null;
  if (seq) {
    if (depth > 20) throw new Unsupported("so sánh dãy lồng quá sâu");
    const [x, y] = seq;
    for (let i = 0; i < x.length && i < y.length; i++) {
      if (x[i] !== y[i] && !equals(x[i], y[i])) return order(op, x[i], y[i], depth + 1);
    }
    return ORDER[op](x.length, y.length);
  }
  throw typeErr(`'${op}' not supported between instances of '${typeName(a)}' and '${typeName(b)}'`);
}

export function contains(x, box) {
  if (typeof box === "string") {
    if (typeof x !== "string") throw typeErr(`'in <string>' requires string as left operand, not ${typeName(x)}`);
    return box.includes(x);
  }
  const has = (a) => a.some((y) => y === x || equals(x, y));
  if (Array.isArray(box)) return has(box);
  if (box instanceof Tuple) return has(box.a);
  if (box instanceof Range) {
    if (!isNum(x)) return false;
    if (typeof x === "number" && !Number.isInteger(x)) return false;
    const v = BigInt(x), { start: a, stop: b, step: s } = box;
    return (s > 0n ? v >= a && v < b : v <= a && v > b) && (v - a) % s === 0n;
  }
  if (box instanceof Iter) return has(items(box));
  throw typeErr(`argument of type '${typeName(box)}' is not iterable`);
}

export function compare(op, a, b) {
  if (op === "==") return equals(a, b);
  if (op === "!=") return !equals(a, b);
  if (op === "in") return contains(a, b);
  if (op === "not in") return !contains(a, b);
  return order(op, a, b);
}

export const chars = (s) => Array.from(s);

/* duyệt như vòng for: danh sách đọc trực tiếp (sửa trong lúc duyệt thấy được) */
export function* iterate(v) {
  if (Array.isArray(v)) { for (let i = 0; i < v.length; i++) yield v[i]; return; }
  if (typeof v === "string") { yield* v; return; }
  if (v instanceof Tuple) { yield* v.a; return; }
  if (v instanceof Range) { for (let i = 0n, n = v.length; i < n; i++) yield v.at(i); return; }
  /* gọi next() tay: thoát vòng giữa chừng không được đóng bộ sinh */
  if (v instanceof Iter) { for (let r = v.gen.next(); !r.done; r = v.gen.next()) yield r.value; return; }
  throw typeErr(`'${typeName(v)}' object is not iterable`);
}
export function iterable(v) {
  if (!(Array.isArray(v) || typeof v === "string" || v instanceof Tuple || v instanceof Range || v instanceof Iter)) {
    throw typeErr(`'${typeName(v)}' object is not iterable`);
  }
  return v;
}
export function items(v) {
  if (v instanceof Range && v.length > BigInt(MAX_ITEMS)) throw new Limit(`dãy quá dài (hơn ${MAX_ITEMS} phần tử)`);
  const out = [];
  for (const x of iterate(v)) { out.push(x); sizeCheck(out.length); }
  return out;
}

/* [lo:hi:step] -> các vị trí được lấy, đúng như slice.indices() */
function sliceIndex(len, lo, hi, step) {
  const n = BigInt(len);
  const get = (v) => {
    if (v === null) return null;
    if (!isInt(v)) throw typeErr("slice indices must be integers or None or have an __index__ method");
    return big(v);
  };
  const s = get(step) ?? 1n;
  let a = get(lo), b = get(hi);
  if (s === 0n) throw valueErr("slice step cannot be zero");
  const low = s < 0n ? -1n : 0n, high = s < 0n ? n - 1n : n;
  const clamp = (v, dflt) => {
    if (v === null) return dflt;
    if (v < 0n) return v + n < low ? low : v + n;
    return v > high ? high : v;
  };
  a = clamp(a, s < 0n ? high : low);
  b = clamp(b, s < 0n ? low : high);
  const out = [];
  for (let i = a; s > 0n ? i < b : i > b; i += s) out.push(Number(i));
  return out;
}

const seqOf = (o) => (Array.isArray(o) ? o : o instanceof Tuple ? o.a : typeof o === "string" ? chars(o) : null);

function position(len, i, o, what = "") {
  if (!isInt(i)) {
    const t = typeName(o);
    throw typeErr(`${t === "str" ? "string" : t} indices must be integers${t === "str" ? "" : " or slices"}, not ${typeName(i)}`);
  }
  let k = big(i);
  if (k < 0n) k += BigInt(len);
  if (k < 0n || k >= BigInt(len)) throw err("IndexError", `${typeName(o) === "str" ? "string" : typeName(o)}${what} index out of range`);
  return Number(k);
}

export function getItem(o, i) {
  if (o instanceof Range) {
    if (!isInt(i)) throw typeErr(`range indices must be integers or slices, not ${typeName(i)}`);
    let k = big(i);
    if (k < 0n) k += o.length;
    if (k < 0n || k >= o.length) throw err("IndexError", "range object index out of range");
    return o.at(k);
  }
  const a = seqOf(o);
  if (!a) throw typeErr(`'${typeName(o)}' object is not subscriptable`);
  return a[position(a.length, i, o)];
}

export function getSlice(o, lo, hi, step) {
  if (o instanceof Range) throw new Unsupported("cắt lát range");
  const a = seqOf(o);
  if (!a) throw typeErr(`'${typeName(o)}' object is not subscriptable`);
  const out = sliceIndex(a.length, lo, hi, step).map((i) => a[i]);
  return typeof o === "string" ? out.join("") : o instanceof Tuple ? new Tuple(out) : out;
}

export function setItem(o, i, v) {
  if (!Array.isArray(o)) throw typeErr(`'${typeName(o)}' object does not support item assignment`);
  o[position(o.length, i, o, " assignment")] = v;
}
export function delItem(o, i) {
  if (!Array.isArray(o)) throw typeErr(`'${typeName(o)}' object doesn't support item deletion`);
  o.splice(position(o.length, i, o, " assignment"), 1);
}
export { PyError, repr };

/* Kiểu giá trị: int = BigInt, float = number, bool, str, None = null, list = Array, còn lại là lớp dưới đây. */
export class PyError extends Error {
  /* line đếm từ 0 (như trace); null = chưa biết, sẽ gắn dòng của nút đang chạy */
  constructor(type, message, line = null) { super(message); this.type = type; this.line = line; this.kind = "python"; }
}
export class Unsupported extends Error {
  constructor(what, line = null) { super(`chưa hỗ trợ ${what}`); this.type = "ChuaHoTro"; this.line = line; this.kind = "unsupported"; }
}
export class Limit extends Error {
  constructor(message, type = "GioiHan", line = null) { super(message); this.type = type; this.line = line; this.kind = "limit"; }
}
export const err = (type, message) => new PyError(type, message);
export const typeErr = (message) => new PyError("TypeError", message);
export const valueErr = (message) => new PyError("ValueError", message);

export const MAX_ITEMS = 20000;
export const MAX_BITS = 40000;
export const MAX_OUTPUT = 100000;

export class Tuple { constructor(a) { this.a = a; } }
export class Range {
  constructor(start, stop, step) { this.start = start; this.stop = stop; this.step = step; }
  get length() {
    const { start: a, stop: b, step: s } = this;
    const n = s > 0n ? (b - a + s - 1n) / s : (a - b - s - 1n) / -s;
    return n > 0n ? n : 0n;
  }
  at(i) { return this.start + this.step * i; }
}
/* kết quả của enumerate, zip, reversed: chỉ duyệt được một lần */
export class Iter {
  /* gen đọc trực tiếp danh sách gốc (tính trễ như Python) */
  constructor(name, gen) { this.name = name; this.gen = gen; }
}
export class Func {
  constructor(def, defaults, scope) { this.name = def.name; this.def = def; this.defaults = defaults; this.scope = scope; }
}
export class Builtin {
  constructor(name, fn, self) { this.name = name; this.fn = fn; this.self = self; }
}
export class PyType {
  constructor(name, fn) { this.name = name; this.fn = fn; }
}
export const TYPES = {};
for (const n of ["int", "float", "str", "bool", "list", "tuple", "range", "type", "NoneType", "function", "builtin_function_or_method",
  "enumerate", "zip", "list_reverseiterator", "reversed"]) TYPES[n] = new PyType(n);

export function typeOf(v) {
  if (v === null) return TYPES.NoneType;
  switch (typeof v) {
    case "bigint": return TYPES.int;
    case "number": return TYPES.float;
    case "boolean": return TYPES.bool;
    case "string": return TYPES.str;
    default: break;
  }
  if (Array.isArray(v)) return TYPES.list;
  if (v instanceof Tuple) return TYPES.tuple;
  if (v instanceof Range) return TYPES.range;
  if (v instanceof Func) return TYPES.function;
  if (v instanceof Builtin) return TYPES.builtin_function_or_method;
  if (v instanceof PyType) return TYPES.type;
  return TYPES[v.name];
}
export const typeName = (v) => typeOf(v).name;

export function truthy(v) {
  if (v === null || v === false || v === 0n || v === 0 || v === "") return false;
  if (Array.isArray(v)) return v.length > 0;
  if (v instanceof Tuple) return v.a.length > 0;
  if (v instanceof Range) return v.length > 0n;
  return true;
}

export function floatRepr(x) {
  if (Number.isNaN(x)) return "nan";
  if (!Number.isFinite(x)) return x > 0 ? "inf" : "-inf";
  if (x === 0) return Object.is(x, -0) ? "-0.0" : "0.0";
  const [m, e] = Math.abs(x).toExponential().split("e");
  const digits = m.replace(".", ""), exp = Number(e), sign = x < 0 ? "-" : "";
  if (exp < -4 || exp >= 16) return `${sign}${m}e${exp < 0 ? "-" : "+"}${String(Math.abs(exp)).padStart(2, "0")}`;
  if (exp < 0) return `${sign}0.${"0".repeat(-exp - 1)}${digits}`;
  const whole = digits.slice(0, exp + 1).padEnd(exp + 1, "0");
  return `${sign}${whole}.${digits.slice(exp + 1) || "0"}`;
}

export function intStr(v) {
  const s = String(v);
  if (s.length > 4300) throw valueErr("Exceeds the limit (4300 digits) for integer string conversion");
  return s;
}

const PRINTABLE = /^[^\p{C}\p{Z}]$/u;
export function strRepr(s) {
  const q = s.includes("'") && !s.includes('"') ? '"' : "'";
  let out = q;
  for (const ch of s) {
    const n = ch.codePointAt(0);
    if (ch === q || ch === "\\") out += "\\" + ch;
    else if (ch === "\n") out += "\\n";
    else if (ch === "\r") out += "\\r";
    else if (ch === "\t") out += "\\t";
    else if (ch === " " || PRINTABLE.test(ch)) out += ch;
    else if (n < 256) out += "\\x" + n.toString(16).padStart(2, "0");
    else if (n < 65536) out += "\\u" + n.toString(16).padStart(4, "0");
    else out += "\\U" + n.toString(16).padStart(8, "0");
  }
  return out + q;
}

export function repr(v, seen = new Set(), budget = { n: 0 }) {
  if ((budget.n += 1) > MAX_ITEMS) throw new Limit("kết quả in ra quá dài");
  if (v === null) return "None";
  if (v === true) return "True";
  if (v === false) return "False";
  if (typeof v === "bigint") return intStr(v);
  if (typeof v === "number") return floatRepr(v);
  if (typeof v === "string") {
    if ((budget.n += v.length) > MAX_OUTPUT) throw new Limit("kết quả in ra quá dài");
    return strRepr(v);
  }
  if (Array.isArray(v) || v instanceof Tuple) {
    const list = Array.isArray(v), a = list ? v : v.a;
    if (seen.has(v)) return list ? "[...]" : "(...)";
    if (seen.size > 100) throw new Limit("danh sách lồng quá sâu");
    seen.add(v);
    const inner = a.map((x) => repr(x, seen, budget)).join(", ");
    seen.delete(v);
    return list ? `[${inner}]` : `(${inner}${a.length === 1 ? "," : ""})`;
  }
  if (v instanceof Range) return v.step === 1n ? `range(${v.start}, ${v.stop})` : `range(${v.start}, ${v.stop}, ${v.step})`;
  if (v instanceof PyType) return `<class '${v.name}'>`;
  throw new Unsupported("in ra hàm hoặc đối tượng (có địa chỉ bộ nhớ)");
}
export const str = (v) => (typeof v === "string" ? v : repr(v));

/* giá trị Python -> giá trị JS cho trang; hàm bị bỏ */
export function toJS(v, depth = 0) {
  if (typeof v === "bigint") return v <= 9007199254740991n && v >= -9007199254740991n ? Number(v) : v;
  if (v === null || typeof v !== "object") return v;
  if (depth > 3) return "...";
  if (Array.isArray(v)) return v.slice(0, 1000).map((x) => toJS(x, depth + 1));
  if (v instanceof Tuple) return toJS(v.a, depth);
  if (v instanceof Range) return repr(v);
  return undefined;
}
export function fromJS(x) {
  if (x === undefined || x === null) return null;
  if (typeof x === "number") return Number.isSafeInteger(x) ? BigInt(x) : x;
  if (Array.isArray(x)) return x.map(fromJS);
  return x;
}

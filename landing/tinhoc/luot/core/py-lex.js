/* Tách từ cho tập con Python: NEWLINE/INDENT/DEDENT, ngoặc, chuỗi, số. Lỗi ra đúng tên và dòng như CPython.
   Lỗi tách từ không ném ngay: để lại token ERR cho bộ phân tích gặp đúng lúc. */
import { PyError, Unsupported } from "./py-value.js";

const OPS = ["**=", "//=", ">>=", "<<=", "...", "**", "//", "==", "!=", "<=", ">=", "+=", "-=", "*=", "/=", "%=", "->", ":=", "<<", ">>",
  "&=", "|=", "^=", "@=", "+", "-", "*", "/", "%", "<", ">", "=", "(", ")", "[", "]", "{", "}", ",", ":", ".", ";", "@", "&", "|", "^", "~"];
const PAIR = { ")": "(", "]": "[", "}": "{" };
const NAME = /[\p{ID_Start}_][\p{ID_Continue}]*/uy;
const NUMBER = /(?:0[xXoObB][0-9a-fA-F_]+)|(?:(?:\d(?:_?\d)*(?:\.(?:\d(?:_?\d)*)?)?|\.\d(?:_?\d)*)(?:[eE][+-]?\d(?:_?\d)*)?[jJ]?)/y;
const ESC = { n: "\n", t: "\t", r: "\r", "\\": "\\", "'": "'", '"': '"', a: "\x07", b: "\b", f: "\f", v: "\v", 0: "\0" };

export function lex(source) {
  const src = source.replace(/\r\n?/g, "\n");
  const lines = src.split("\n");
  if (lines.length > 1 && lines[lines.length - 1] === "") lines.pop();
  const last = lines.length - 1;
  const toks = [], indents = [[0, 0]], parens = [];
  const push = (t, v, line) => toks.push({ t, v, line });
  const fail = (error) => { toks.push({ t: "ERR", line: error.line, error }); return toks; };
  const syn = (msg, line, type = "SyntaxError") => new PyError(type, msg, line);
  let li = 0, i = 0, cont = false;

  while (li <= last) {
    let s = lines[li];
    if (!parens.length && !cont) {
      let col = 0, alt = 0;
      for (i = 0; i < s.length; i++) {
        if (s[i] === " ") { col++; alt++; } else if (s[i] === "\t") { col = (Math.floor(col / 8) + 1) * 8; alt++; }
        else if (s[i] === "\f") { col = 0; alt = 0; } else break;
      }
      if (i >= s.length || s[i] === "#") { li++; continue; }
      if (s[i] !== "\\" || i !== s.length - 1) {
        const top = indents[indents.length - 1];
        const bad = () => fail(syn("inconsistent use of tabs and spaces in indentation", li, "TabError"));
        if (col === top[0]) { if (alt !== top[1]) return bad(); }
        else if (col > top[0]) {
          if (alt <= top[1]) return bad();
          indents.push([col, alt]);
          push("INDENT", "", li);
        } else {
          while (col < indents[indents.length - 1][0]) { indents.pop(); push("DEDENT", "", li); }
          const t = indents[indents.length - 1];
          if (col !== t[0]) return fail(syn("unindent does not match any outer indentation level", li, "IndentationError"));
          if (alt !== t[1]) return bad();
        }
      }
    } else i = 0;
    cont = false;
    while (i < s.length) {
      const c = s[i];
      if (c === " " || c === "\t" || c === "\f") { i++; continue; }
      if (c === "#") break;
      if (c === "\\") {
        if (i !== s.length - 1) return fail(syn("unexpected character after line continuation character", li));
        if (li === last) return fail(syn("unexpected EOF while parsing", li));
        cont = true;
        break;
      }
      NAME.lastIndex = i;
      let m = NAME.exec(s);
      if (m && /^[rRbBuUfF]{1,2}$/.test(m[0]) && /["']/.test(s[NAME.lastIndex] || "")) return fail(new Unsupported(`chuỗi có tiền tố ${m[0]}"..."`, li));
      if (m) { push("NAME", m[0].normalize("NFKC"), li); i = NAME.lastIndex; continue; }
      if (/\d/.test(c) || (c === "." && /\d/.test(s[i + 1] || ""))) {
        NUMBER.lastIndex = i;
        m = NUMBER.exec(s);
        const text = m[0], end = NUMBER.lastIndex;
        if (/^0[xXoObB]/.test(text) || /[jJ]$/.test(text)) return fail(new Unsupported(`kiểu số ${text}`, li));
        if (/[\p{ID_Continue}]/u.test(s[end] || "")) {
          if (/^(and|else|for|in|not|or|if|is)\b/.test(s.slice(end))) return fail(new Unsupported("số viết dính với từ khoá", li));
          return fail(syn("invalid decimal literal", li));
        }
        const isFloat = /[.eE]/.test(text);
        if (!isFloat && /^0_?[0_]*[1-9]/.test(text)) return fail(syn("leading zeros in decimal integer literals are not permitted", li));
        push("NUM", isFloat ? Number(text.replace(/_/g, "")) : BigInt(text.replace(/_/g, "")), li);
        i = end;
        continue;
      }
      if (c === '"' || c === "'") {
        const r = readString(lines, li, i);
        if (r.error) return fail(r.error);
        push("STR", r.value, li);
        li = r.li;
        i = r.i;
        s = lines[li];
        continue;
      }
      const op = OPS.find((o) => s.startsWith(o, i));
      /* $ ? ! không phải lỗi tách từ: CPython để bộ phân tích báo, lỗi tách từ phía sau vẫn được ưu tiên */
      if (!op && (c === "$" || c === "?" || c === "!")) { push("BAD", c, li); i++; continue; }
      if (!op) return fail(syn(`invalid character '${String.fromCodePoint(s.codePointAt(i))}'`, li));
      if (op === "(" || op === "[" || op === "{") parens.push({ c: op, line: li });
      else if (PAIR[op]) {
        const open = parens.pop();
        if (!open) return fail(syn(`unmatched '${op}'`, li));
        if (open.c !== PAIR[op]) return fail(syn(`closing parenthesis '${op}' does not match opening parenthesis '${open.c}'`, li));
      }
      push("OP", op, li);
      i += op.length;
    }
    if (!parens.length && !cont) push("NEWLINE", "", li);
    li++;
  }
  if (parens.length) {
    const open = parens[parens.length - 1];
    const e = syn(`'${open.c}' was never closed`, open.line);
    e.unclosed = true;
    return fail(e);
  }
  while (indents.length > 1) { indents.pop(); push("DEDENT", "", last); }
  push("EOF", "", last);
  return toks;
}

/* chuỗi thường và ba nháy */
function readString(lines, li, i) {
  const start = li, q = lines[li][i];
  const triple = lines[li].startsWith(q + q + q, i);
  i += triple ? 3 : 1;
  let out = "";
  const open = () => ({ error: new PyError("SyntaxError", `unterminated ${triple ? "triple-quoted " : ""}string literal`, start) });
  for (;;) {
    const s = lines[li];
    if (i >= s.length) {
      if (!triple || li === lines.length - 1) return open();
      out += "\n";
      li++;
      i = 0;
      continue;
    }
    const c = s[i];
    if (c === q && (!triple || s.startsWith(q + q + q, i))) return { value: out, li, i: i + (triple ? 3 : 1) };
    if (c !== "\\") { out += c; i++; continue; }
    const e = s[i + 1];
    if (e === undefined) {
      if (li === lines.length - 1) return open();
      li++;
      i = 0;
    } else if (e in ESC && !/[0-7]/.test(s[i + 2] || "")) { out += ESC[e]; i += 2; }
    else if (e === "x" || e === "u" || e === "U") {
      const n = { x: 2, u: 4, U: 8 }[e], hex = s.slice(i + 2, i + 2 + n);
      if (hex.length !== n || /[^0-9a-fA-F]/.test(hex) || parseInt(hex, 16) > 0x10ffff) {
        return { error: new PyError("SyntaxError", "(unicode error) truncated escape", start) };
      }
      out += String.fromCodePoint(parseInt(hex, 16));
      i += 2 + n;
    } else if (/[0-7N]/.test(e)) return { error: new Unsupported(`ký tự thoát \\${e}`, start) };
    else { out += "\\" + e; i += 2; }
  }
}

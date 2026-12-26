/* Mạch em tự nối (cảnh 8): công tắc A B C, hai cổng chọn được (G1, G2), một cổng đảo (N), một đèn (L). */
import { OPS, GATES } from "./logic.js";

export const OUTS = ["A", "B", "C", "G1", "G2", "N"];
export const INS = ["g1a", "g1b", "g2a", "g2b", "n", "L"];
const PINS = { G1: ["g1a", "g1b"], G2: ["g2a", "g2b"], N: ["n"] };
export const NODE = { g1a: "G1", g1b: "G1", g2a: "G2", g2b: "G2", n: "N", L: "L" };

export const emptyNet = () => ({ links: {}, t1: "AND", t2: "OR" });
const typeOf = (net, g) => (g === "G1" ? net.t1 : net.t2);

/* nguồn x có lấy tín hiệu (trực tiếp hay gián tiếp) từ khối y không */
function depends(net, x, y) {
  return x === y || (PINS[x] || []).some((p) => net.links[p] && depends(net, net.links[p], y));
}
/* nối được không: không cho điện chạy vòng tròn */
export function canLink(net, out, pin) {
  return OUTS.includes(out) && INS.includes(pin) && !depends(net, out, NODE[pin]);
}
export function link(net, out, pin) {
  if (!canLink(net, out, pin)) return false;
  net.links[pin] = out;
  return true;
}

/* 0/1, hoặc undefined khi còn chỗ hở */
export function value(net, src, v) {
  if (!src) return undefined;
  if (src === "A" || src === "B" || src === "C") return v[src === "A" ? 0 : src === "B" ? 1 : 2];
  const ins = PINS[src].map((p) => value(net, net.links[p], v));
  if (ins.includes(undefined)) return undefined;
  return src === "N" ? 1 - ins[0] : OPS[typeOf(net, src)](ins[0], ins[1]);
}
export const lamp = (net, v) => value(net, net.links.L, v) || 0;
export const complete = (net) => value(net, net.links.L, [0, 0, 0]) !== undefined;

function text(net, src) {
  if (!src) return "?";
  if (!PINS[src]) return src;
  const ins = PINS[src].map((p) => text(net, net.links[p]));
  return src === "N" ? `NOT ${ins[0]}` : `(${ins[0]} ${typeOf(net, src)} ${ins[1]})`;
}
export function formula(net) {
  const s = text(net, net.links.L);
  return s.startsWith("(") ? s.slice(1, -1) : s;
}

export function encode(net, color) {
  const at = (p) => (net.links[p] ? OUTS.indexOf(net.links[p]) + 1 : 0);
  return "w" + INS.map(at).join("") + GATES.indexOf(net.t1) + GATES.indexOf(net.t2) + color;
}
export function decode(s) {
  const m = /^w([0-6]{6})([0-2])([0-2])([0-4])$/.exec(s || "");
  if (!m) return null;
  const net = { links: {}, t1: GATES[m[2]], t2: GATES[m[3]] };
  for (let i = 0; i < 6; i++) if (+m[1][i] && !link(net, OUTS[m[1][i] - 1], INS[i])) return null;
  return complete(net) ? { net, color: +m[4] } : null;
}

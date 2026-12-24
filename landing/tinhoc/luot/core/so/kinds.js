/* Bốn kiểu trang + "Gặp trong đề". Mỗi hàm đổ chữ vào đầu (head) và chân (foot) màn hình rồi nối với cảnh.
   h = { head, foot, scene, audio, say(text), refit(), turn(dir) } */
import { el, announce } from "../ui.js";

const P = (cls, text) => el("p", { class: cls, text });
export const btn = (cls, k, text, fn, extra = {}) => el("button", { type: "button", class: cls, "data-k": k, text, on: { click: fn }, ...extra });

function title(h, p, name = p.name, line = p.line) {
  const n = el("h2", { class: "so-name" + (name.length > 6 ? " long" : ""), id: "soT", text: name });
  const l = P("so-line", line);
  h.head.append(n, l);
  return { n, l };
}
/* đổi chữ có nảy nhẹ để mắt biết chỗ vừa đổi */
function swap(node, text) {
  node.textContent = text;
  node.classList.remove("pop");
  void node.offsetWidth;
  node.classList.add("pop");
  announce(text);
}

export function big(h, p) {
  title(h, p);
  const sub = P("so-sub", p.sub);
  h.head.append(sub);
  h.scene.set?.(p.state, { instant: true });
  return { tap: (v) => { const t = h.scene.tap?.(v); if (t) swap(sub, t); } };
}

/* phép hai ngôi: p OP q; một ngôi (unary): OP p */
export function formula(h, p) {
  title(h, p);
  const { op, init, fn, unary } = p.formula;
  const v = [...init];
  const out = el("span", { class: "so-res", role: "status" });
  const nums = v.map((_, i) => btn("so-num", "so-num" + i, "", () => flip(i)));
  const sign = el("span", { class: "so-op", text: op }), eq = el("span", { class: "so-eq", text: "=" });
  const row = el("div", { class: "so-formula" }, unary ? [sign, nums[0], eq, out] : [nums[0], sign, nums[1], eq, out]);
  h.foot.append(row, P("so-sub", p.sub));
  const read = () => (unary ? `${op} ${v[0]}` : `${v[0]} ${op} ${v[1]}`);
  function paint() {
    const r = fn(...v);
    nums.forEach((b, i) => {
      b.textContent = v[i];
      b.setAttribute("aria-label", `${"pq"[i]} đang là ${v[i]}. Chạm để đổi`);
      b.classList.toggle("on", !!v[i]);
    });
    out.textContent = r;
    out.classList.toggle("on", !!r);
  }
  function flip(i) {
    v[i] ^= 1;
    h.audio.bit(v[i]);
    paint();
    out.classList.remove("pop");
    void out.offsetWidth;
    out.classList.add("pop");
    h.scene.set(v);
    announce(`${read()} bằng ${fn(...v)}`);
  }
  paint();
  h.scene.set(v, { instant: true });
  return { tap: flip };
}

/* so 2-4 thứ; scene.tap (nếu có) xử lý chỗ chạm trên vật, trả câu cho dòng phụ */
export function compare(h, p) {
  const { n, l } = title(h, p);
  const row = el("div", { class: "so-picks", role: "group", "aria-label": "Chọn để so sánh" });
  const all = p.items.map((it) => btn("so-pick", "so-pick-" + it.id, it.short || it.name, () => pick(it.id),
    { "aria-pressed": "false", "aria-label": it.name }));
  row.append(...all);
  const sub = P("so-sub", p.sub);
  h.foot.append(sub);
  if (!p.noRow) h.foot.prepend(row);
  function pick(id) {
    const i = p.items.findIndex((x) => x.id === id), it = p.items[i];
    all.forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
    if (!p.keepName) {
      swap(n, it.name);
      n.classList.toggle("long", it.name.length > 6);
    }
    swap(l, it.line);
    h.audio.tick();
    h.scene.set(id, { say: (t) => { swap(sub, t); h.refit(); } });
    h.refit();
  }
  h.scene.set(null, { instant: true });
  return {
    tap: (v) => {
      if (p.items.some((x) => x.id === v)) return pick(v);
      const t = h.scene.tap?.(v);
      if (t) { swap(sub, t); h.refit(); }
    },
  };
}

/* từng bước. toggle: mỗi trạng thái là các công tắc 0/1, chạm thẳng công tắc nào thì sang bước khớp trạng thái đó */
export function steps(h, p) {
  const { l } = title(h, p);
  let i = 0;
  const seen = new Set([0]);
  const marks = el("div", { class: "so-marks", "aria-hidden": "true" }, p.steps.map(() => el("i")));
  const more = btn(p.toggle ? "so-ghost" : "so-go", "so-step", "", () => advance(true));
  if (p.sub) h.foot.append(P("so-sub", p.sub));
  h.foot.append(el("div", { class: "so-row mid" }, [marks, more]));
  function point() {
    if (!p.toggle) return;
    const a = p.steps[i].state, b = p.steps[(i + 1) % p.steps.length].state;
    h.hint(a.findIndex((x, k) => x !== b[k]));
  }
  function paint(instant) {
    const s = p.steps[i];
    if (instant) l.textContent = s.line;
    else swap(l, s.line);
    [...marks.children].forEach((m, k) => m.classList.toggle("on", p.toggle ? seen.has(k) : k <= i));
    more.textContent = i === p.steps.length - 1 ? "Xem lại từ đầu" : "Xem tiếp";
    h.scene.set(s.state, { instant });
    h.refit();
  }
  function move(to) {
    i = to;
    seen.add(i);
    paint(false);
    point();
  }
  function advance(loop) {
    if (i === p.steps.length - 1 && !loop) return false;
    h.audio.tick();
    move((i + 1) % p.steps.length);
    return true;
  }
  function tap(v) {
    if (!p.toggle) return advance(true);
    const want = p.steps[i].state.map((x, k) => (k === v ? x ^ 1 : x));
    move(p.steps.findIndex((s) => s.state.every((x, k) => x === want[k])));
  }
  paint(true);
  /* nút chuyển trang đi hết các bước rồi mới lật */
  return { tap, ready: point, next: () => advance(false) };
}

export function quiz(h, p) {
  h.head.append(P("so-kick", p.name), el("h2", { class: "so-ask", id: "soT", text: p.q }));
  const out = el("p", { class: "so-after", role: "status" });
  const group = el("div", { class: "so-answers", role: "group", "aria-label": "Em đoán" });
  p.options.forEach((o, i) => group.append(btn("so-answer", "so-ans" + i, o, () => choose(i), { "aria-pressed": "false" })));
  h.foot.append(out, group);
  function choose(i) {
    [...group.children].forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
    group.classList.remove("done");
    h.audio.tick();
    out.textContent = p.wait || "Xem điện chạy nha…";
    h.refit();
    h.scene.run(() => {
      group.classList.add("done");
      [...group.children].forEach((b, k) => b.classList.toggle("is", k === p.answer));
      swap(out, `${i === p.answer ? "Em đoán trúng." : "Chạy ra khác em đoán."} ${p.after}`);
      h.refit();
    });
  }
  h.scene.set(p.state, { instant: true });
  return {};
}

export const KINDS = { big, formula, compare, steps, quiz };

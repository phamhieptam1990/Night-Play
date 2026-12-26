/* input() chạm chọn: chạy chương trình từng bước, tới input() thì chờ em chạm một câu trả lời (không bắt gõ). */
import { createProgram } from "./py.js";
import { el, announce } from "./ui.js";
import { openSheet, closeSheet } from "./sheet.js";

/* ô chứa nút trả lời, đặt trong thanh đáy của cảnh */
export function makeAnswers(env) {
  const box = el("div", { class: "io-row io-ans", role: "group", "aria-label": "Câu trả lời" });
  const clear = () => box.replaceChildren();
  /* choices: chuỗi; custom: tên gợi ý cho ô gõ tuỳ chọn. Trả Promise câu được chọn */
  function ask(choices, custom) {
    return new Promise((ok) => {
      const pick = (v) => { clear(); env.sfx.coin(); env.reframe(); ok(v); };
      clear();
      choices.forEach((c, i) => box.append(el("button", { type: "button", class: "io-chip", "data-k": "ans" + i, text: c, on: { click: () => pick(c) } })));
      if (custom) box.append(el("button", { type: "button", class: "io-chip alt", "data-k": "type", text: "✎ Gõ", on: { click: () => typed(custom, pick) } }));
      env.reframe();
      announce("Chạm một câu trả lời");
    });
  }
  return { el: box, ask, clear };
}
/* ô gõ tuỳ chọn: giữ chữ trên máy, bỏ nháy và gạch chéo để ghép vào mã an toàn */
export function typed(title, use) {
  openSheet(title, (body) => {
    const input = el("input", { class: "link", type: "text", maxlength: "10", autocomplete: "off", "aria-label": title, "data-k": "text" });
    const ok = el("button", { type: "button", class: "act", "data-k": "text-ok", text: "Xong" });
    const send = () => { const v = input.value.replace(/["'\\]/g, "").trim(); if (!v) return; closeSheet(); use(v); };
    ok.onclick = send;
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") send(); e.stopPropagation(); });
    body.append(input, ok);
  });
}
/* io: { ask(prompt, thứ tự, dòng) -> Promise chuỗi, step(bước) -> ms chờ, answered(chuỗi, thứ tự) -> Promise } */
export async function runAsk(env, me, src, io) {
  const prog = createProgram(src, { host: {} });
  let value, n = 0;
  for (;;) {
    const s = prog.next(value);
    value = undefined;
    if (!env.live(me)) return null;
    if (s.type === "input") {
      env.line(s.line);
      value = await io.ask(s.prompt, n, s.line);
      if (!env.live(me)) return null;
      await io.answered?.(value, n++, s.line);
      if (!env.live(me)) return null;
    } else if (s.type === "step") {
      env.line(s.line);
      await env.wait((await io.step?.(s)) ?? 300);
      if (!env.live(me)) return null;
    } else {
      /* lỗi thì giữ sáng dòng lỗi */
      env.line(prog.errorInfo ? prog.errorInfo.line : -1);
      return { error: prog.error, output: prog.output, vars: prog.vars() };
    }
  }
}

/* Lưu đồ vòng lặp chạm được: chạm khối đang sáng để máy đi một bước, hoặc cho chạy hết. Kiểu: .flow/.fl trong sotay.css.
   data: { steps: [[khối "ask"|"body"|"out", lời, dữ liệu?]], label, ask, body, out (chữ trong khối), no, yes, back (chữ mũi tên) }
   api: { reset(), step(dữ liệu) } (cảnh đi theo), say(lời). Trả { el, auto(alive) }. */
import { el, announce } from "./ui.js";
import { sfx } from "./sound.js";

export function flowFig({ steps, label = "Lưu đồ vòng lặp", no = "hết →", yes = "còn ↓", back = "↑ quay lại hỏi", ...text }, api, say) {
  let at = -1;
  const node = (k) => el("button", { type: "button", class: "fl " + k, "data-k": "fl-" + k }, [el("span", { text: text[k] })]);
  const ask = node("ask"), body = node("body"), out = node("out");
  const arrow = (cls, t) => el("span", { class: "fa " + cls, "aria-hidden": "true", text: t });
  const box = el("div", { class: "fig flow", role: "group", "aria-label": label },
    [ask, arrow("no", no), out, arrow("yes", yes), body, arrow("back", back)]);
  const paint = () => {
    const now = at < 0 ? "ask" : steps[at][0];
    for (const [k, b] of [["ask", ask], ["body", body], ["out", out]]) {
      b.classList.toggle("on", now === k);
      if (now === k) b.setAttribute("aria-current", "step");
      else b.removeAttribute("aria-current");
    }
  };
  function step() {
    at = (at + 1) % steps.length;
    const [, line, data] = steps[at];
    if (at === 0) api.reset();
    if (data !== undefined) api.step(data);
    else sfx.tick();
    paint();
    say(line);
    announce(line);
  }
  for (const b of [ask, body, out]) b.onclick = step;
  paint();
  return {
    el: box,
    async auto(alive) {
      at = -1;
      for (let i = 0; i < steps.length && alive() && box.isConnected; i++) {
        step();
        await new Promise((r) => setTimeout(r, 620));
      }
    },
  };
}

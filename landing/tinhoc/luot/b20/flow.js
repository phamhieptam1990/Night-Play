/* Lưu đồ vòng lặp chạm được: chạm khối đang sáng để máy đi một bước, robot trong vườn đi theo. */
import { el, announce } from "../core/ui.js";
import { sfx } from "../core/sound.js";

const N = 3;
/* từng bước: [khối sáng, lời, ô robot tưới] */
const STEPS = [["ask", "Còn số trong dãy không? Còn: i = 0."]];
for (let i = 0; i < N; i++) {
  STEPS.push(["body", `Thân vòng lặp: tới ô ${i} rồi tưới.`, i]);
  STEPS.push(["ask", i < N - 1 ? `Quay lại hỏi. Còn: i = ${i + 1}.` : "Quay lại hỏi. Hết số rồi!"]);
}
STEPS.push(["out", "Ra khỏi vòng lặp. Chạm lại để chạy từ đầu."]);

export function flowFig(api, say) {
  let at = -1;
  const node = (k, cls, text) => el("button", { type: "button", class: "fl " + cls, "data-k": "fl-" + k }, [el("span", { text })]);
  const ask = node("ask", "ask", "Còn số?"), body = node("body", "body", "tới ô i, tưới"), out = node("out", "out", "Xong");
  const arrow = (cls, text) => el("span", { class: "fa " + cls, "aria-hidden": "true", text });
  const box = el("div", { class: "fig flow", role: "group", "aria-label": `Lưu đồ vòng lặp for i in range(${N})` },
    [ask, arrow("no", "hết →"), out, arrow("yes", "còn ↓"), body, arrow("back", "↑ quay lại hỏi")]);
  const paint = () => {
    const now = at < 0 ? "ask" : STEPS[at][0];
    for (const [k, b] of [["ask", ask], ["body", body], ["out", out]]) {
      b.classList.toggle("on", now === k);
      if (now === k) b.setAttribute("aria-current", "step");
      else b.removeAttribute("aria-current");
    }
  };
  function step() {
    at = (at + 1) % STEPS.length;
    const [k, text, cell] = STEPS[at];
    if (at === 0) api.reset();
    if (cell !== undefined) api.step(cell);
    else sfx.tick();
    paint();
    say(text);
    announce(text);
  }
  for (const b of [ask, body, out]) b.onclick = step;
  paint();
  return {
    el: box,
    async auto(alive) {
      at = -1;
      for (let i = 0; i < STEPS.length && alive() && box.isConnected; i++) {
        step();
        await new Promise((r) => setTimeout(r, 620));
      }
    },
  };
}

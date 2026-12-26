/* Trạm 1-2: dịch đi dịch ngược rồi sửa tay; đoạn dài quá 5 000 kí tự thì phần thừa rụng ra. */
import { panel, round, tween } from "../core/kit-nha-may.js";
import { base } from "../core/phone-kit.js";
import { translate, longText, INPUTS } from "./draw.js";

export function stTranslate(ctx) {
  const { snd, say } = ctx, s = base(ctx, { cast: ["em", "ban"] }), who = s.cast;
  let out, back, input, solved;
  const paint = () => {
    s.ph.show((c, W, H) => translate(c, W, H, { out, back, input }));
    if (!out) s.note("Nhắn cho bạn nước ngoài", "máy dịch giúp được không?");
    else if (back && out === 1) s.note("Câu về bị méo", "đọc lại, sửa tay", "#b3261e");
    else if (out === 2) s.note("Đã sửa tay", "đọc lại thấy ổn", "#0f6b55");
    else s.note("Máy đã dịch", "dịch ngược thử xem", "#8a3f00");
  };
  function run() {
    ctx.hint(false);
    out = 1; back = false; snd("send"); s.ph.pop(); paint();
    who.mood("em", "happy");
    say("Máy dịch trong tích tắc. Tin được chưa?");
  }
  function reverse() {
    ctx.hint(false);
    if (!out) return say("Dịch trước đã.");
    back = true; snd("flip"); s.ph.pop(); paint();
    who.mood("em", out === 1 ? "wow" : "happy", out === 1 ? "wow" : "");
    say(out === 1 ? "Mưa mà thành thích đổ nước!" : "Đọc ngược lại: nghĩa đúng rồi.");
  }
  function fix() {
    ctx.hint(false);
    if (!out) return say("Dịch trước đã.");
    out = out === 2 ? 1 : 2; back = false; snd("tap"); s.ph.pop(); paint();
    who.mood("em", "think"); who.mood("ban", "happy");
    say(out === 2 ? "Sửa tay cho tự nhiên hơn." : "Trả lại câu máy dịch.");
  }
  function send() {
    ctx.hint(false);
    if (!out) return say("Chưa có câu tiếng Anh để gửi.");
    snd("send"); s.ph.pop();
    who.mood("ban", out === 2 ? "happy" : "sad", out === 2 ? "love" : "ask");
    who.mood("em", out === 2 ? "happy" : "sad", out === 2 ? "love" : "");
    say(out === 2 ? "Bạn hiểu ngay! Máy dịch cần người đọc lại." : "Bạn nhăn mặt: câu khó hiểu quá.");
    if (out === 2 && !solved) { solved = true; snd("good"); ctx.done(); }
  }
  function kind() {
    input = (input + 1) % INPUTS.length; snd("tick"); paint(); buttons();
    say(["Gõ chữ để dịch.", "Gửi cả tệp để dịch.", "Đọc bằng giọng nói cũng được."][input]);
  }
  const buttons = () => ctx.actions([
    { key: "go", text: "Dịch", fn: run }, { key: "back", text: "Dịch ngược", fn: reverse }, { key: "fix", text: "Sửa tay", fn: fix },
    { key: "send", text: "Gửi bạn", fn: send }, { key: "kind", text: "Nhập: " + INPUTS[input], label: "Đổi cách nhập: chữ, tệp, giọng nói", fn: kind },
  ]);
  const hot = ctx.hot({ label: "Câu tiếng Anh: chạm để sửa", key: "word", at: [0, 3, 0.2], w: 2.8, h: 0.8, tap: fix });
  return {
    title: "Dịch đi, dịch ngược", intro: "Mưa to quá! Nhờ máy dịch nhé?", box: s.box, hots: [hot],
    layout(t) { s.layout(t); hot.at.splice(0, 3, 0, s.bottom + s.h * 0.455, 0.2); },
    tick: s.tick,
    enter() {
      out = 0; back = false; input = 0; solved = false;
      who.mood("em", "think", "ask"); who.mood("ban", "happy");
      buttons(); paint();
    },
    demo: { run, reverse, fix, send, kind },
    get state() { return { out, back, input, solved }; },
  };
}

export function stLimit(ctx) {
  const { snd, say } = ctx, s = base(ctx, { cast: ["em"] }), who = s.cast;
  /* mảnh giấy rụng khỏi máy */
  const bits = Array.from({ length: 6 }, (_, i) => {
    const p = panel(0.62, 0.34, (c, W, H) => {
      round(c, 0, 0, W, H, 8, "#ffffff");
      for (let k = 0; k < 3; k++) round(c, W * 0.08, H * (0.16 + k * 0.27), W * (0.84 - k * 0.14), H * 0.13, 6, "#b3261e");
    });
    p.visible = false;
    p.rotation.z = (i % 2 ? 1 : -1) * (0.18 + i * 0.07);
    ctx.group.add(p);
    return p;
  });
  let n, split, done, spilled, solved;
  const paint = () => {
    s.ph.show((c, W, H) => longText(c, W, H, { n, split, done }));
    s.note("Mỗi lần tối đa 5 000 kí tự", split ? "chia hai lần là đủ" : n > 5000 ? "phần thừa bị rơi" : "theo sách", split ? "#0f6b55" : n > 5000 ? "#b3261e" : "#8a3f00");
  };
  function spill() {
    const from = s.bottom + 0.4;
    bits.forEach((p, i) => {
      const x = (i - 2.5) * 0.52, to = 0.2 + (i % 3) * 0.14;
      p.visible = true;
      p.position.set(x * 0.4, from, 0.4);
      tween(560 + i * 90, (k) => p.position.set(x * (0.4 + 0.6 * k), from + (to - from) * k * k, 0.4 + 1.1 * k));
    });
  }
  const clear = () => bits.forEach((p) => (p.visible = false));
  function paste() {
    ctx.hint(false);
    if (split || n > 5000) return say("Ô đầy rồi. Chia ra hoặc xoá đi.");
    n += 3000; done = false; s.ph.pop(); paint();
    if (n > 5000) { spilled = true; snd("lock"); spill(); who.mood("em", "wow", "wow"); say("Quá 5 000: đuôi đoạn văn rụng mất!"); }
    else { snd("tap"); who.mood("em", "happy"); say("Vừa ô. Dán thêm đoạn nữa xem."); }
  }
  function run() {
    ctx.hint(false);
    if (!n) return say("Ô còn trống.");
    if (split) return say("Hai lần đều đã dịch.");
    done = n <= 5000; snd("send"); s.ph.pop(); paint();
    who.mood("em", done ? "happy" : "sad", done ? "" : "no");
    say(done ? "Đoạn này dịch đủ." : "Chỉ 5 000 kí tự đầu được dịch, thiếu đuôi!");
  }
  function halve() {
    ctx.hint(false);
    if (!spilled) return say("Đoạn còn ngắn, chưa cần chia.");
    split = true; n = 6000; clear(); snd("good"); s.ph.pop(); paint();
    who.mood("em", "happy", "love");
    say("Chia làm hai lần: dịch đủ cả đoạn!");
    if (!solved) { solved = true; ctx.done(); }
  }
  function reset() { n = 0; split = false; done = false; clear(); snd("flip"); paint(); who.mood("em", "think"); say("Ô trống. Dán lại nào."); }
  const hot = ctx.hot({ label: "Ô văn bản: dán thêm một đoạn", key: "paper", at: [0, 3, 0.2], w: 2.9, h: 1.8, tap: paste });
  return {
    title: "Dán quá dài", intro: "Bài văn dài ngoằng. Dán hết vào?", box: s.box, hots: [hot],
    layout(t) { s.layout(t); hot.at.splice(0, 3, 0, s.bottom + s.h * 0.56, 0.2); clear(); },
    tick: s.tick,
    enter() {
      n = 0; split = false; done = false; spilled = false; solved = false; clear();
      who.mood("em", "think", "ask"); paint();
      ctx.actions([{ key: "paste", text: "Dán đoạn", fn: paste }, { key: "run", text: "Dịch", fn: run }, { key: "half", text: "Chia 2 lần", fn: halve },
        { key: "clear", text: "Xoá", fn: reset }]);
      hot.el.classList.add("hint");
    },
    demo: { paste, run, halve, reset },
    get state() { return { n, split, done, spilled, solved }; },
  };
}

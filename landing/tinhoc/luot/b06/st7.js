/* Trạm 7: làm sticker của em. Tô từng điểm, chọn cỡ xuất và định dạng, cân xem nặng nhẹ. */
import { built, panel, puffs, squash, round } from "../core/kit-nha-may.js";
import { dome, screen } from "../b04/parts.js";
import { openSheet } from "../core/sheet.js";
import { el } from "../core/ui.js";
import { bytes } from "./cat.js";
import { COLORS, NAMES, CAT, SIZES, render, weigh } from "./sticker.js";

const P = 4.4, CELL = P / 8;

export function station7(ctx) {
  const { mat, group, snd, say } = ctx;
  const sent = /^p([0-5]{64})$/.exec(ctx.dare || "")?.[1];
  const frame = built(mat, (b) => b.box(0, 0, -0.14, P + 0.28, P + 0.28, 0.22, "#d9a35a", { r: 0.1 }));
  const board = panel(P, P, null, { px: 130 });
  frame.add(board);
  group.add(frame);
  const out = screen(4.4, 0.95);
  group.add(out);
  const pots = COLORS.map((c, i) => {
    const d = dome(mat, NAMES[i], c || "#7d93a3", 0.34);
    group.add(d.group);
    return d;
  });
  const spark = puffs(group, "#ffe27a", 30);
  let code = CAT, color = 2, size = 256, format = "png", painted = 0, solved = false, boardY = 3.6;
  function paint() {
    board.redraw((g, W, H) => {
      const s = W / 8;
      for (let i = 0; i < 64; i++) {
        const x = (i % 8) * s, y = Math.floor(i / 8) * s, v = +code[i];
        /* ô trống vẽ bàn cờ xám: nghĩa là trong suốt */
        if (v) { round(g, x + 2, y + 2, s - 4, s - 4, 8, COLORS[v]); continue; }
        for (let k = 0; k < 4; k++) {
          g.fillStyle = format === "jpeg" ? "#ffffff" : (k === 0 || k === 3 ? "#c9d4dc" : "#eef2f5");
          g.fillRect(x + 2 + (k % 2) * (s / 2 - 2), y + 2 + Math.floor(k / 2) * (s / 2 - 2), s / 2 - 2, s / 2 - 2);
        }
      }
    });
    out.show([`${size} × ${size} · ${bytes(weigh(code, size, format))}`, [format === "png" ? "PNG · nền trong" : "JPEG · nền trắng", "#8a3f00"]]);
    pots.forEach((d, i) => d.down(i === color));
    potHots.forEach((h, i) => h.el.setAttribute("aria-pressed", String(i === color)));
  }
  function set(i) {
    if (i < 0 || i > 63 || code[i] === String(color)) return;
    code = code.slice(0, i) + color + code.slice(i + 1);
    painted++;
    ctx.hint(false);
    ctx.save.st = code;
    ctx.persist();
    snd("paint", color);
    paint();
    say(color ? `Tô ${NAMES[color].toLowerCase()}. Cân đổi theo hình.` : "Tẩy đi: điểm này trong suốt.");
  }
  function pick(i) {
    color = i;
    snd("tick");
    squash(pots[i].group, 0.2);
    paint();
    say(i ? `Đang cầm màu ${NAMES[i].toLowerCase()}.` : "Đang cầm cục tẩy.");
  }
  function finish() {
    if (solved || !painted) return;
    solved = true;
    spark(0, boardY, 0.8);
    ctx.done();
  }
  function setFormat() {
    format = format === "png" ? "jpeg" : "png";
    snd("snap");
    paint();
    say(format === "png" ? "PNG: giữ nền trong, nét sắc." : "JPEG: mất nền trong, viền dễ nhoè.");
    buttons();
    finish();
  }
  function setSize() {
    size = SIZES[(SIZES.indexOf(size) + 1) % SIZES.length];
    snd("tick");
    paint();
    say(`Xuất ${size} × ${size} điểm ảnh.`);
    buttons();
  }
  function save() {
    const url = render(code, size, format).toDataURL("image/" + format, 0.6), name = "sticker-cua-to." + (format === "png" ? "png" : "jpg");
    openSheet("Sticker của em", (body) => body.append(
      el("img", { class: "preview sticker", src: url, alt: "Sticker em vừa tô" }),
      el("p", { text: `${size} × ${size} điểm · ${format.toUpperCase()} · ${bytes(weigh(code, size, format))}` }),
      el("div", { class: "acts" }, [el("a", { class: "act", href: url, download: name, text: "Tải về", "data-k": "download" })])));
    finish();
  }
  function buttons() {
    ctx.actions([
      { key: "size", text: `${size} px`, label: `Cỡ xuất ${size} điểm, chạm để đổi`, fn: setSize },
      { key: "fmt", text: format === "png" ? "PNG" : "JPEG", label: "Đổi định dạng", fn: setFormat },
      { key: "save", text: "Tải", label: "Tải sticker", fn: save },
      { key: "photo", text: "Ảnh 9:16", fn: () => { finish(); ctx.share?.go("photo"); } },
      { key: "dare", text: "Gửi bạn", fn: () => { finish(); ctx.share?.go("dare"); } },
    ]);
  }
  let cur = 27;
  const atPoint = (e) => {
    const [x, y] = ctx.world(e.clientX, e.clientY, 0);
    const i = Math.floor(x / CELL + 4), j = Math.floor((boardY - y) / CELL + 4);
    if (i >= 0 && i < 8 && j >= 0 && j < 8) set((cur = j * 8 + i));
  };
  const hot = ctx.hot({ label: "Bảng tô sticker: chạm hoặc miết để tô, phím mũi tên để dời, Enter để tô", key: "board", at: [0, boardY, 0], w: P, h: P,
    drag: atPoint, tap: (e) => (e.detail ? atPoint(e) : set(cur)) });
  hot.el.style.touchAction = "none";
  /* nét bút bắt đầu ngay từ điểm đặt tay, không đợi kéo xa */
  hot.el.addEventListener("pointerdown", atPoint);
  hot.el.addEventListener("keydown", (e) => {
    const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -8, ArrowDown: 8 }[e.key];
    if (!d) return;
    e.preventDefault(); e.stopPropagation();
    cur = (cur + d + 64) % 64;
    say(`Ô hàng ${Math.floor(cur / 8) + 1}, cột ${(cur % 8) + 1}.`);
  });
  const potHots = COLORS.map((c, i) => ctx.hot({ label: i ? "Màu " + NAMES[i] : "Cục tẩy", key: "pot" + i, at: [(i - 2.5) * 0.78, 0.5, 0.4], w: 0.76, h: 0.95, tap: () => pick(i) }));
  return {
    title: "Xưởng sticker", intro: sent ? "Bạn gửi em một sticker nè!" : "Tô thêm cho mèo. Rồi cân thử!",
    box: (t) => (t ? [-2.45, 0, 0.3, 2.45, 7.05, 0.3] : [-2.45, 1.2, 0.3, 7.3, 5.95, 0.3]),
    hots: [hot, ...potHots],
    layout(t) {
      boardY = t ? 3.6 : 3.55;
      frame.position.set(0, boardY, 0);
      hot.at = [0, boardY, 0];
      out.position.set(t ? 0 : 4.95, t ? 6.5 : 4.85, t ? 0.2 : 0);
      /* màn ngang: sáu hũ màu xếp hai hàng bên phải cho đủ chỗ chạm */
      pots.forEach((d, i) => {
        const at = t ? [(i - 2.5) * 0.78, 0.5, 0.4] : [3.55 + (i % 3) * 1.4, i < 3 ? 3.45 : 2.0, 0.4];
        d.group.position.set(...at);
        potHots[i].at = at;
        potHots[i].w = t ? 0.76 : 1.2;
      });
    },
    enter() {
      code = sent || (/^[0-5]{64}$/.test(ctx.save.st) ? ctx.save.st : CAT);
      color = 2; painted = 0; solved = false;
      paint();
      buttons();
      potHots[2].el.classList.add("hint");
    },
    demo: { set, pick, format: setFormat, size: setSize },
    get state() { return { code, color, size, format, painted, solved, sent: !!sent }; },
  };
}

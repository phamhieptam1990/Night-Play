/* Những gì hiện trên chiếc máy lớn giữa quầy: canvas 600x860. show(g, W, H, dữ liệu). Chữ nhỏ nhất 50px để điện thoại còn đọc được. */
import { wrap, para } from "../core/career-card.js";
import { BUTTONS, NEEDS, TASKS, ROLES } from "./rules.js";

const F = "ui-rounded, 'SF Pro Rounded', system-ui, sans-serif";
const INK = "#14243f";

function box(g, x, y, w, h, r, fill, edge) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fillStyle = fill;
  g.fill();
  if (edge) { g.lineWidth = 6; g.strokeStyle = edge; g.stroke(); }
}
function text(g, t, x, y, size, color = INK, max = 540, align = "center") {
  g.font = `900 ${size}px ${F}`;
  g.fillStyle = color;
  g.textAlign = align;
  g.textBaseline = "middle";
  g.fillText(t, x, y, max);
}
function head(g, title, color) {
  box(g, 0, 0, 600, 860, 0, "#fffaf0");
  box(g, 0, 0, 600, 130, 0, color);
  text(g, title, 300, 70, 62, "#fff");
}
const ICONS = { menu: "🍞", order: "🛒", out: "🚫", pay: "💵", game: "🎮" };
function appButton(g, id, y, h = 130) {
  box(g, 40, y, 520, h, 34, id === "game" ? "#ffe3ef" : "#e3f1ff", "#2456a6");
  text(g, ICONS[id], 115, y + h / 2 + 4, 62);
  text(g, BUTTONS[id], 360, y + h / 2, 60, INK, 330);
}

export const SCREENS = {
  hello(g) {
    head(g, "Căng tin", "#d63a6a");
    text(g, "📱", 300, 340, 210);
    text(g, "App của cô?", 300, 560, 72);
    text(g, "chưa có gì hết", 300, 650, 52, "#56627d");
  },
  /* sổ tay khảo sát: mỗi câu hỏi được một dòng ghi */
  ask(g, W, H, { asked }) {
    head(g, "Sổ khảo sát", "#d63a6a");
    for (let i = 0; i < 3; i++) {
      const y = 180 + i * 215, q = NEEDS.find((n) => n.id === asked[i]);
      box(g, 40, y, 520, 180, 30, asked[i] ? "#eafff0" : "#f1ede2", asked[i] ? "#12704a" : "#b9b09a");
      if (!asked[i]) { text(g, `câu ${i + 1}`, 300, y + 90, 56, "#6d6650"); continue; }
      text(g, q ? q.need : "Màu hồng", 300, y + 70, 60);
      text(g, q ? "cô cần" : "cho vui thôi", 300, y + 135, 50, q ? "#12704a" : "#7a4a00");
    }
  },
  spec(g, W, H, { asked }) {
    head(g, "App phải làm gì", "#2456a6");
    NEEDS.forEach((q, i) => {
      const y = 180 + i * 215, has = asked.includes(q.id);
      box(g, 40, y, 520, 180, 30, has ? "#eafff0" : "#fff2d0", has ? "#12704a" : "#9a5b00");
      text(g, has ? "✓" : "?", 110, y + 95, 90, has ? "#12704a" : "#9a5b00");
      text(g, has ? q.need : "chưa hỏi", 355, y + 95, 58, INK, 370);
    });
  },
  paper(g, W, H, { screen, bad }) {
    head(g, "Bản vẽ giấy", "#6b3fc4");
    for (let i = 0; i < 4; i++) {
      const y = 165 + i * 160;
      if (screen[i]) appButton(g, screen[i], y);
      else { g.setLineDash([18, 14]); box(g, 40, y, 520, 130, 34, "#f4efe0", "#8d846a"); g.setLineDash([]); }
    }
    if (bad !== undefined) {
      box(g, 40, 800 - 14, 520, 70, 22, bad ? "#fff2d0" : "#eafff0", bad ? "#9a5b00" : "#12704a");
      text(g, bad ? "! còn vướng" : "✓ cô ưng", 300, 822, 52);
    }
  },
  tasks(g, W, H, { roles, done }) {
    head(g, "Việc của nhóm", "#0e7c86");
    TASKS.forEach((t, i) => {
      const y = 170 + i * 220, who = roles[t.id], wrong = done && who !== t.who;
      box(g, 40, y, 520, 190, 30, !who ? "#f1ede2" : wrong ? "#fff2d0" : "#e3f1ff", !who ? "#b9b09a" : wrong ? "#9a5b00" : "#2456a6");
      text(g, t.short, 300, y + 62, 58);
      text(g, who ? `${done ? (wrong ? "! " : "✓ ") : ""}${ROLES[who].name}` : "chưa có người", 300, y + 138, 50, who ? "#174a9c" : "#6d6650", 480);
    });
  },
  app(g, W, H, { screen, extra }) {
    head(g, "Căng tin", "#d63a6a");
    const list = screen.length ? screen.filter((x) => x !== "game").slice(0, 3) : ["menu"];
    list.forEach((id, i) => appButton(g, id, 165 + i * 155));
    const y = 165 + list.length * 155;
    if (extra) { box(g, 40, y, 520, 130, 34, "#eafff0", "#12704a"); text(g, "🍧 Chè (mới)", 300, y + 68, 60); }
  },
  bug(g) {
    head(g, "Đang chạy thử", "#9a5b00");
    text(g, "🐞", 300, 290, 200);
    text(g, "Chưa ai đặt món", 300, 480, 58);
    text(g, "tổng ÷ 0 đơn", 300, 590, 72, "#a3143a");
    text(g, "lỗi chia cho 0!", 300, 710, 58, "#a3143a");
  },
  tested(g) {
    head(g, "Chạy thử xong", "#12704a");
    text(g, "✓", 300, 350, 300, "#12704a");
    text(g, "Khớp bản thiết kế", 300, 590, 58);
    text(g, "lỗi đã sửa", 300, 690, 52, "#56627d");
  },
  crash(g) {
    box(g, 0, 0, 600, 860, 0, "#33204f");
    text(g, "💥", 300, 280, 220);
    text(g, "Ứng dụng", 300, 480, 80, "#fff");
    text(g, "bị treo!", 300, 580, 80, "#fff");
    text(g, "Cả trường bấm một lúc", 300, 710, 50, "#ffd9e4");
  },
  report(g, W, H, { list }) {
    head(g, "Ngày đầu dùng", list.length ? "#9a5b00" : "#12704a");
    if (!list.length) {
      text(g, "🎉", 300, 330, 220);
      text(g, "Hàng ngắn hẳn!", 300, 560, 68);
      text(g, "cô cười tít", 300, 660, 54, "#56627d");
      return;
    }
    let y = 170;
    for (const p of list.slice(0, 3)) {
      g.font = `800 50px ${F}`;
      const n = wrap(g, p.t, 470).length, h = 70 + n * 60;
      box(g, 30, y, 540, h, 28, "#fff2d0", "#9a5b00");
      para(g, p.t, 300, y + 36, 490, 50, INK, 800);
      y += h + 24;
    }
    if (list.length > 3) text(g, `và ${list.length - 3} chuyện nữa`, 300, Math.min(830, y + 30), 50, "#56627d");
  },
  news(g) {
    head(g, "Một tháng sau", "#d63a6a");
    text(g, "🍧", 300, 360, 240);
    text(g, "Cô bán thêm chè!", 300, 590, 62);
    text(g, "app chưa có", 300, 690, 54, "#a3143a");
  },
  stale(g) {
    box(g, 0, 0, 600, 860, 0, "#d9d5cb");
    text(g, "🕸", 300, 330, 220);
    text(g, "App bỏ xó", 300, 560, 78);
    text(g, "món cũ, lỗi cũ", 300, 660, 52, "#47506a");
  },
  chain(g, W, H, { states }) {
    head(g, "Đường đã đi", "#2456a6");
    states.forEach((s, i) => {
      const y = 140 + i * 102;
      box(g, 30, y, 540, 90, 45, s.state === "ok" ? "#eafff0" : s.state === "warn" ? "#fff2d0" : "#f1ede2", s.state === "ok" ? "#12704a" : s.state === "warn" ? "#9a5b00" : "#8d846a");
      text(g, s.state === "ok" ? "✓" : s.state === "warn" ? "!" : String(i + 1), 90, y + 48, 56);
      text(g, s.name, 335, y + 48, 56, INK, 400);
    });
  },
  card(g, W, H, { card }) {
    box(g, 0, 0, 600, 860, 0, "#fffaf0");
    box(g, 0, 0, 600, 300, 0, card.color);
    text(g, "Thẻ vai gợi ý", 300, 70, 52, "#fff");
    para(g, card.name, 300, 135, 540, 66, "#fff", 900);
    let y = 350;
    for (const t of card.traits) y = para(g, "★ " + t, 300, y, 520, 56, "#174a9c", 900) + 40;
    text(g, "gợi ý cho vui", 300, 800, 50, "#6d5a20");
  },
};

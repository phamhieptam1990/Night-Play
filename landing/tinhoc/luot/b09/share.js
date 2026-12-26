/* Sản phẩm của em: ảnh dọc 9:16 (khiên + 3 quy tắc tự chọn) và link đố bạn một tình huống. */
import { openShare } from "../core/share.js";
import { openSheet } from "../core/sheet.js";
import { el } from "../core/ui.js";

const F = "ui-rounded, 'SF Pro Rounded', system-ui, sans-serif";

function wrap(g, text, width) {
  const lines = [""];
  for (const w of text.split(" ")) {
    const t = lines[lines.length - 1] ? lines[lines.length - 1] + " " + w : w;
    if (g.measureText(t).width > width && lines[lines.length - 1]) lines.push(w);
    else lines[lines.length - 1] = t;
  }
  return lines;
}
/* vẽ thẳng lên khổ 1080×1920 (w, h là khổ thật, k = tỉ lệ) */
function draw(g, w, h, rules) {
  const k = w / 1080, box = (x, y, bw, bh, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x * k, y * k, bw * k, bh * k, r * k); g.fill(); };
  const bg = g.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, "#0d0f2e"); bg.addColorStop(1, "#3a2a7a");
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);
  g.save();
  g.shadowColor = "rgba(90,240,200,.7)"; g.shadowBlur = 90 * k;
  box(130, 300, 820, 1440, 110, "#17182f");
  g.restore();
  box(160, 330, 760, 1380, 86, "#f3f0ff");
  box(420, 356, 240, 50, 25, "#17182f");
  g.save();
  g.translate(540 * k, 640 * k);
  g.scale(3.6 * k, 3.6 * k);
  g.fillStyle = "#38d9a9";
  g.fill(new Path2D("M0 -52l42 14v30c0 30-20 48-42 60-22-12-42-30-42-60v-30z"));
  g.strokeStyle = "#fff"; g.lineWidth = 9; g.lineCap = g.lineJoin = "round";
  g.stroke(new Path2D("M-18 0l13 14 25-28"));
  g.restore();
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = `800 ${56 * k}px ${F}`;
  let y = 920;
  rules.forEach((r) => {
    const lines = wrap(g, r, 620 * k), bh = 80 + lines.length * 68;
    box(200, y, 680, bh, 44, "#4a2fa0");
    g.fillStyle = "#fff";
    lines.forEach((l, i) => g.fillText(l, w / 2, (y + 74 + i * 68) * k));
    y += bh + 30;
  });
}

/* ảnh có cảnh 3D: phòng + em + khiên ở trên, ba miếng giáp thành ba dải chữ ở dưới */
function drawScene(g, w, h, stage, rules) {
  const k = w / 1080;
  g.drawImage(stage.renderer.domElement, 0, 0, w, h);
  const shade = g.createLinearGradient(0, 0, 0, h);
  [[0, "rgba(8,11,38,.85)"], [0.17, "rgba(8,11,38,0)"], [0.6, "rgba(8,11,38,0)"], [0.7, "rgba(8,11,38,.9)"], [1, "rgba(8,11,38,.96)"]]
    .forEach(([at, c]) => shade.addColorStop(at, c));
  g.fillStyle = shade;
  g.fillRect(0, 0, w, h);
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = `800 ${46 * k}px ${F}`;
  const items = rules.map((r) => wrap(g, r, 900 * k)), tall = (l) => 62 + l.length * 56;
  let y = 1790 - items.reduce((a, l) => a + tall(l) + 24, 0);
  items.forEach((lines) => {
    g.fillStyle = "#4a2fa0";
    g.beginPath();
    g.roundRect(60 * k, y * k, 960 * k, tall(lines) * k, 40 * k);
    g.fill();
    g.fillStyle = "#fff";
    lines.forEach((l, i) => g.fillText(l, w / 2, (y + 60 + i * 56) * k));
    y += tall(lines) + 24;
  });
}

export function setupShare(api) {
  let photo, dare;
  function shot() {
    const st = api.s3?.stage;
    const scene = st ? {
      stage: st,
      portrait: () => api.s3.freeze([-1.25, 0.15, -0.4, 1.95, 2.85, 0.9], { x: 0, y: 165, w: 540, h: 470 }),
      restore: () => api.s3.thaw(),
    } : {};
    openShare("photo", {
      ...scene, ready: true, sky: ["#0d0f2e", "#3a2a7a"], halo: "rgba(5,8,30,.9)", ink: "#cfd6ff", footer: "Cái điện thoại đêm nay · Tin học 10",
      file: "khien-cua-to", alt: "Ảnh dọc phòng ngủ ban đêm, em có khiên che máy, kèm ba quy tắc: " + api.rules().join("; "),
      lines: [{ text: "Điện thoại của tớ", color: "#fff", size: 92, y: 170 }, { text: "có giáp rồi", color: "#7ff0c0", size: 62, y: 260 }],
      draw: (g, w, h) => (st ? drawScene(g, w, h, st, api.rules()) : draw(g, w, h, api.rules())),
    });
  }
  function send() {
    openSheet("Đố bạn tình huống nào?", (body) => api.dares.forEach(([i, title]) => body.append(el("button", {
      type: "button", class: "act", "data-k": "dare" + i, text: title,
      on: { click: () => openShare("dare", {
        ready: true, link: `${location.origin}${location.pathname}#t=${i}`, dareTitle: "Đố bạn xử lí vụ này",
        dareText: `Bạn mở link sẽ gặp vụ "${title}" và tự chọn. Link chỉ chứa số thứ tự tình huống.`,
      }) },
    }))));
  }
  return {
    buttons(into) {
      photo = el("button", { type: "button", "data-k": "photo", text: "Ảnh 9:16", on: { click: () => (api.rules().length === 3 ? shot() : api.say("Chọn đủ 3 miếng đã.")) } });
      dare = el("button", { type: "button", class: "back", "data-k": "dare", text: "Đố bạn", on: { click: send } });
      into.append(photo, dare);
    },
    paint() {},
  };
}

/* Cảnh 1: dàn bốn khối vào tờ, khách lướt qua đọc được gì. Cảnh 2: Union và Difference làm dây cờ, bong bóng. */
import { el } from "../core/ui.js";
import { picture } from "../core/draw-render.js";
import { art } from "../core/draw-ui.js";
import { catDoc } from "../core/draw-cat.js";
import { makeDoc, obj } from "../core/draw-model.js";
import { part, flags, backdrop, THEMES, R, E, T, INK } from "../core/draw-flyer.js";
import { bool, loopsD } from "../core/draw-bool.js";

const BLOCKS = [["head", "Tiêu đề"], ["pic", "Hình sách"], ["txt", "Giờ, chỗ"], ["logo", "Logo mèo"], ["fog", "Hình mờ to"]];
/* bốn ô từ trên xuống: ô đầu to nhất, ô cuối nhỏ nhất */
const SLOTS = [[34, 90, 50], [82, 62, 36], [115, 58, 24], [137, 40, 20]];
function sheet(put) {
  const layers = [backdrop(THEMES[0]), flags(THEMES[0])];
  SLOTS.forEach(([y, w, h], i) => {
    const id = put[i];
    if (!id) {
      layers.push(R(50, y, 86, h, "#ffffff", { round: 0.2, stroke: INK, sw: 0.8 }), T(50, y, "ô " + (i + 1), 8, INK));
    } else if (id !== "fog") layers.push(part(id, 50, y, w, h));
  });
  const fog = put.indexOf("fog");
  if (fog >= 0) layers.push(E(50, SLOTS[fog][0] + 12, 98, 92, "rgba(150,170,195,.94)", { stroke: "#64748b", sw: 1 }));
  return makeDoc(100, 150, layers, "#ffffff");
}
function glance(put) {
  if (put.includes("fog")) return ["sad", "Mờ tịt, chẳng đọc được gì!", false];
  if (!put.length) return ["think", "Tờ trống trơn…", false];
  const first = { head: ["wow", "“Hội đổi sách”! Phải ghé thôi.", true], pic: ["think", "Sách… mà là chuyện gì?", false],
    txt: ["sad", "Toàn chữ nhỏ, lướt luôn.", false], logo: ["think", "Mèo xinh. Rồi sao nữa?", false] }[put[0]];
  return first;
}

export const layoutAct = {
  title: "Khách lướt qua hai giây",
  reset(S) { S.put = []; },
  render(api) {
    const S = api.S, [mood, words, ok] = glance(S.put), full = S.put.length === 4;
    const walker = el("div", { class: "walker" }, [picture(catDoc(mood), "Khách đi ngang"), el("p", { class: "bubble", text: words })]);
    const paper = art(sheet(S.put), "Tờ rơi: " + (S.put.length ? S.put.map((id) => BLOCKS.find((b) => b[0] === id)[1]).join(", ") + " từ trên xuống" : "còn trống"),
      full ? (ok ? "good" : "bad") : "");
    api.world.append(walker, paper);
    api.say(!S.put.length ? "Khách lướt 2 giây. Đặt gì lên đầu?" : !full ? "Đặt tiếp. Ô trên cùng to nhất."
      : ok ? "✓ Khối chính to, nằm trên đầu!" : S.put.includes("fog") ? "✕ Hình mờ che mất chữ." : "✕ Khách không biết sự kiện gì.");
    const toggle = (id) => () => {
      const i = S.put.indexOf(id);
      if (i >= 0) S.put.splice(i, 1);
      else if (S.put.length < 4) S.put.push(id);
      api.render();
    };
    api.bar(full ? "Chạm khối đã đặt để gỡ ra." : "Chạm khối: rơi vào ô " + (S.put.length + 1) + ".",
      BLOCKS.map(([id, name]) => ({ k: "b-" + id, label: name, on: S.put.includes(id), off: full && !S.put.includes(id), fn: toggle(id) })));
    if (full && ok) api.finish();
  },
};

/* hai bài ghép: a là hình dưới, b là hình trên */
const tri = (x) => [[x - 6, 58], [x, 40], [x + 6, 58]];
const oval = (cx, cy, rx, ry) => Array.from({ length: 36 }, (_, i) => [cx + rx * Math.cos((i / 36) * 2 * Math.PI), cy + ry * Math.sin((i / 36) * 2 * Math.PI)]);
const JOBS = [
  { name: "dây cờ", ask: "Cần dây cờ răng cưa.", want: "diff", a: [[5, 28], [95, 28], [95, 50], [5, 50]], b: [14, 32, 50, 68, 86].map(tri),
    bad: "✕ Union: tam giác dính vào, không ra răng cưa.", good: "✓ Difference: dải trừ tam giác ra răng cưa." },
  { name: "bong bóng", ask: "Cần một bong bóng liền một viền.", want: "union", a: oval(50, 32, 36, 22), b: [[[34, 46], [52, 50], [26, 68]]],
    bad: "✕ Difference: đuôi mất, oval bị khuyết.", good: "✓ Union: hai hình thành một bong bóng." },
];
function result(job, op) {
  let loops = [job.a];
  for (const b of job.b) {
    const next = [];
    if (op === "diff") for (const l of loops) next.push(...bool(l, b, "diff"));
    else next.push(...bool(loops[0], b, "union"));
    loops = next;
  }
  return loopsD(loops, 50, 40);
}
function boolDoc(job, op) {
  const P = (pts, fill, o) => obj("raw", { x: 50, y: 40, w: 90, h: 70, d: loopsD([pts], 50, 40), fill, stroke: INK, sw: 0.9, ...o });
  if (op) return makeDoc(100, 80, [obj("raw", { x: 50, y: 40, w: 90, h: 70, d: result(job, op), fill: "#2fb6a8", stroke: INK, sw: 1.4 })], "#ffffff");
  return makeDoc(100, 80, [P(job.a, "#2fb6a8"), ...job.b.map((b) => P(b, "rgba(255,207,61,.85)")),
    T(24, 14, "dưới: xanh", 6, "#0d5f57"), T(77, 74, "trên: vàng", 6, "#7a4a00")], "#ffffff");
}

export const boolAct = {
  title: "Đục và cộng hình",
  reset(S) { S.job = 0; S.op = ""; S.made = []; },
  render(api) {
    const S = api.S, done = S.job >= JOBS.length;
    if (done) {
      const layers = [backdrop(THEMES[0]), flags(THEMES[0], 50, 8), part("head", 50, 38, 84, 40), part("pic", 50, 92, 80, 56)];
      api.world.append(art(makeDoc(100, 130, layers, "#ffffff"), "Tờ rơi đã có dây cờ răng cưa", "good"));
      api.say("Dây cờ và bong bóng đã xong.");
      api.bar("Union gộp hình. Difference lấy hình dưới trừ hình trên.", [{ k: "back", label: "Ghép lại", tone: "back", fn: api.rewind }]);
      return api.finish();
    }
    const job = JOBS[S.job], ok = S.op === job.want;
    api.world.append(el("p", { class: "tag", text: job.ask }),
      art(boolDoc(job, S.op), !S.op ? "Hai hình chồng nhau: xanh ở dưới, vàng ở trên" : ok ? "Kết quả đúng ý: " + job.name : "Kết quả chưa đúng ý", !S.op ? "" : ok ? "good" : "bad"));
    api.say(!S.op ? "Chọn phép ghép cho " + job.name + "." : ok ? job.good : job.bad);
    const use = (op) => () => { S.op = op; op === job.want ? api.good() : api.bad(); api.render(); };
    api.bar(null, [{ k: "union", label: "Union (gộp)", on: S.op === "union", fn: use("union") },
      { k: "diff", label: "Difference (trừ)", on: S.op === "diff", fn: use("diff") },
      ...(S.op && !ok ? [{ k: "undo", label: "Tháo ra", tone: "back", fn: () => { S.op = ""; api.render(); } }] : []),
      ...(ok ? [{ k: "nextjob", label: S.job ? "Xong" : "Làm bong bóng", tone: "main", wide: true, fn: () => { S.job++; S.op = ""; api.render(); } }] : [])]);
  },
};

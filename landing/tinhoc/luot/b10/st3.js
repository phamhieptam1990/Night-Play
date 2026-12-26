/* Trạm 6: tủ kho học liệu ba ngăn, bài giảng chạy được, mốc 2002, lộ trình một cú chạm (gửi bạn). */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { built, tween, squash } from "../core/kit-nha-may.js";
import { base } from "../core/phone-kit.js";
import { putProp } from "../b11/prop.js";
import { library, route, SUBJECTS, LEGS } from "./draw.js";

/* tủ ba ngăn: ngăn đã mở thì kéo ra, có sách nhô lên */
function cabinet(ctx) {
  const g = new THREE.Group();
  g.add(built(ctx.mat, (b) => {
    b.box(0, 0.7, -0.12, 1.3, 1.4, 0.5, "#c9874e", { r: 0.08 });
    b.box(0, 1.46, -0.12, 1.42, 0.14, 0.6, "#e8ab6a", { r: 0.05 });
  }));
  const drawers = [0, 1, 2].map((i) => {
    const d = new THREE.Group();
    d.add(built(ctx.mat, (b) => {
      b.box(0, 0, 0, 1.14, 0.38, 0.14, ["#ffd65a", "#8fd0ff", "#8fe08a"][i], { r: 0.05 });
      b.box(0, 0, 0.1, 0.34, 0.07, 0.07, "#6a4326", { r: 0.02 });
      for (let k = 0; k <= i; k++) b.ball(-0.45 + k * 0.11, 0, 0.09, 0.035, "#1d2a55");
      for (let k = 0; k < 4; k++) b.box(-0.36 + k * 0.24, 0.22, -0.14, 0.16, 0.24, 0.12, ["#ff8a65", "#9b7ae8", "#5cc9a7", "#6a9bff"][k], { r: 0.03 });
    }));
    d.position.set(0, 1.12 - i * 0.42, 0.12);
    g.add(d);
    return d;
  });
  g.open = (n) => drawers.forEach((d, i) => {
    const from = d.position.z, to = i < n ? 0.55 : 0.12;
    if (from !== to) tween(260, (k) => (d.position.z = from + (to - from) * k));
  });
  return g;
}

export function stLibrary(ctx) {
  const { snd, say } = ctx, s = base(ctx, { cast: ["em", "ban"] }), who = s.cast;
  const cab = cabinet(ctx);
  ctx.group.add(cab);
  const dare = /^r-([012])$/.exec(ctx.dare || "");
  const ORDER = [2, 0, 3, 1];
  let path, view, subj, t, solved, guess, job = 0;
  function paint() {
    if (dare) {
      s.ph.show((c, W, H) => route(c, W, H, { n: guess, subj: +dare[1], hide: true }));
      return s.note(guess >= 4 ? "Đúng cả bốn chặng!" : "Chặng nào trước?", guess >= 4 ? "trang đã về" : "chạm đúng thứ tự", guess >= 4 ? "#0f6b55" : "#8a3f00");
    }
    if (view === "route") {
      s.ph.show((c, W, H) => route(c, W, H, { n: Math.floor(t * 4 + 0.001), subj }));
      return s.note("Một cú chạm", "đi qua bốn chặng", "#35508f");
    }
    s.ph.show((c, W, H) => library(c, W, H, { path, view, subj, t }));
    if (view === "mit") return s.note("Học liệu mở", "bắt đầu từ 2002", "#35508f");
    if (view === "play") return s.note("Bài giảng " + SUBJECTS[subj], t >= 1 ? "học xong, miễn phí" : "đang học trực tuyến", "#0f6b55");
    s.note("Kho học liệu của Bộ", path.length < 3 ? `mở ngăn cấp ${path.length + 1}` : "mở ảnh học liệu", "#0f6b55");
  }
  /* chạy một đoạn hoạt hình trên màn máy, bỏ dở nếu em bấm việc khác */
  function animate(ms, end) {
    const me = ++job, alive = ctx.token();
    let last = -1;
    tween(ms, (k) => {
      if (me !== job || !alive()) return;
      t = k;
      const step = Math.floor(k * 12);
      if (step !== last) { last = step; paint(); }
    }, (k) => k).then(() => { if (me === job && alive()) { t = 1; paint(); end?.(); } });
  }
  function choose(i) {
    ctx.hint(false);
    job++;
    path.push(i); snd("tap"); cab.open(path.length); squash(cab, 0.07); s.ph.pop();
    if (path.length === 3) { subj = i; say("Tới môn học rồi. Xem học liệu!"); } else say("Ngăn mở ra. Chọn tiếp.");
    paint(); buttons();
  }
  function open() { view = "desc"; job++; snd("flip"); s.ph.pop(); paint(); buttons(); say("Chạm ảnh học liệu: xem mô tả."); }
  function play() {
    ctx.hint(false);
    view = "play"; t = 0; snd("send"); buttons(); paint();
    say("Bài giảng chạy ngay trên mạng.");
    animate(2400, () => {
      who.mood("em", "happy", "love"); who.mood("ban", "happy", "love"); snd("good");
      say("Học liệu mở: miễn phí, học mọi lúc, mọi nơi.");
      if (!solved) { solved = true; ctx.done(); }
      buttons();
    });
  }
  function mit() { view = "mit"; job++; snd("tick"); s.ph.pop(); paint(); buttons(); say("Năm 2002, MIT mở bài giảng cho mọi người."); }
  function run() { view = "route"; t = 0; snd("send"); buttons(); paint(); say("Từ tên miền tới bài giảng."); animate(2600); }
  function again() { job++; path = []; view = "tree"; t = 0; cab.open(0); snd("flip"); who.mood("em", "think"); who.mood("ban", "happy"); paint(); buttons(); say("Đóng tủ. Mở lối khác."); }
  function leg(i) {
    if (i !== guess) { who.mood("em", "sad", "no"); snd("lock"); return say("Chưa tới lượt chặng đó."); }
    guess++; who.mood("em", "happy", "love"); snd("tap"); s.ph.pop(); paint(); buttons();
    if (guess >= 4) { snd("good"); say("Đúng lộ trình một cú chạm!"); ctx.done(); } else say("Đúng. Rồi sao nữa?");
  }
  function buttons() {
    if (dare) {
      return ctx.actions([
        ...ORDER.filter((i) => i >= guess).map((i) => ({ key: "leg" + i, text: LEGS[i][0], fn: () => leg(i) })),
        { key: "own", text: "Tới lượt tớ", fn: () => { location.hash = ""; } },
      ]);
    }
    if (solved && view !== "desc") {
      return ctx.actions([
        { key: "route", text: "Lộ trình", fn: run }, { key: "mit", text: "Từ bao giờ?", fn: mit }, { key: "photo", text: "Ảnh 9:16", fn: () => ctx.share?.go("photo") },
        { key: "dare", text: "Đố bạn", fn: () => ctx.share?.go("dare") }, { key: "again", text: "Mở lại", fn: again },
      ]);
    }
    if (view === "desc") return ctx.actions([{ key: "play", text: "Học trực tuyến", fn: play }, { key: "again", text: "Đóng tủ", fn: again }]);
    if (path.length < 3) {
      const names = path.length === 0 ? ["Mục lớn 1", "Mục lớn 2", "Mục lớn 3"] : path.length === 1 ? ["Nhánh 1", "Nhánh 2", "Nhánh 3"] : SUBJECTS;
      return ctx.actions(names.map((n, i) => ({ key: "c" + i, text: n, fn: () => choose(i) })));
    }
    ctx.actions([{ key: "open", text: "Mở học liệu", fn: open }, { key: "mit", text: "Từ bao giờ?", fn: mit }, { key: "again", text: "Đóng tủ", fn: again }]);
  }
  const hot = ctx.hot({ label: "Tủ học liệu: mở ngăn tiếp theo", key: "cab", at: [0, 1, 1], w: 1.2, h: 1.3,
    tap: () => (dare ? say("Chạm các chặng ở dưới nhé.") : path.length < 3 ? choose(path.length === 2 ? 0 : 1) : view === "desc" ? play() : open()) });
  const place = putProp(s, cab, hot, 0.75);
  return {
    title: "Tủ học liệu", intro: dare ? "Bạn đố: một cú chạm đi đâu?" : "Tìm một bài giảng miễn phí nhé!", box: s.box, hots: [hot],
    layout(tl) { s.layout(tl); place(); },
    tick: s.tick,
    leave() { job++; },
    enter() {
      job++; path = []; view = "tree"; t = 0; solved = false; guess = 0; subj = 0; cab.open(0);
      who.mood("em", "think", "ask"); who.mood("ban", "happy");
      buttons(); paint();
      if (!dare) hot.el.classList.add("hint");
    },
    demo: { choose, open, play, mit, run, again, leg },
    get state() { return { path: [...path], view, subj, t, solved, guess, dare: !!dare }; },
    get info() { return { subj }; },
  };
}

/* Trạm 1-3: tin giật gân, hai tầng luật/đạo đức, con dấu tên. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { built, tween } from "../core/kit-nha-may.js";
import { base } from "../core/phone-kit.js";
import { putProp } from "./prop.js";
import { news, post, CASES, song, RIGHTS, SEEN } from "./draw.js";

const tilt = (o, a) => tween(120, (k) => (o.rotation.z = a * k)).then(() => tween(220, (k) => (o.rotation.z = a * (1 - k))));

export function station1(ctx) {
  const { snd, say } = ctx, s = base(ctx, { cast: ["em", "ban"] }), who = s.cast;
  const glass = new THREE.Group();
  glass.add(built(ctx.mat, (b) => {
    b.torus(0, 0.34, 0, 0.36, 0.09, "#ffcf5c", { seg: 28 });
    b.cyl(0, 0.34, -0.03, 0.34, 0.34, 0.02, "#bfe9ff", { rx: Math.PI / 2, seg: 24 });
    b.cyl(0.36, -0.1, 0, 0.09, 0.11, 0.55, "#7a4a2a", { rz: 0.75 });
  }));
  ctx.group.add(glass);
  let lv = 0, fake = false, sent = false;
  const paint = () => {
    s.ph.show((c, W, H) => news(c, W, H, { lv, fake }));
    s.note("Người đã thấy: " + SEEN[lv], fake ? "tin này là bịa" : "thật hay bịa?", fake ? "#b3261e" : "#8a3f00");
  };
  async function send() {
    ctx.hint(false);
    if (lv >= 3) return say("Cả trăm người rồi. Thu lại không kịp.");
    lv++; sent = true; snd("send"); s.ph.pop(); paint();
    who.mood("ban", fake ? "sad" : "wow", fake ? "no" : "wow");
    who.mood("em", fake ? "sad" : "happy", fake ? "no" : "");
    say(fake ? "Biết bịa mà vẫn chia sẻ: vi phạm!" : ["", "Một nút: cả lớp đã thấy!", "Lan sang lớp khác rồi!", "Một nút chia sẻ. 300 người thấy!"][lv]);
  }
  function check() {
    ctx.hint(false);
    tilt(glass, 0.6);
    if (fake) return;
    fake = true; snd("good"); s.ph.pop(); paint();
    who.mood("em", sent ? "sad" : "happy", sent ? "no" : "love");
    who.mood("ban", sent ? "sad" : "happy", sent ? "" : "love");
    say(sent ? "Tin bịa! Chia sẻ tin sai là vi phạm." : "Soi nguồn: tin bịa! Đừng chuyển tiếp.");
    ctx.done();
  }
  function undo() {
    if (!sent && lv === 0) return say("Chưa gửi gì cả.");
    lv = 0; sent = false; snd("flip"); paint();
    who.mood("em", "think"); who.mood("ban", "happy");
    say("Tua được trong game thôi. Ngoài đời thì không.");
  }
  const hots = [
    ctx.hot({ label: "Kính lúp: soi nguồn tin", key: "glass", at: [1.95, 0.95, 0.5], w: 0.9, h: 1.1, tap: check }),
    ctx.hot({ label: "Tin nhắn: chuyển tiếp", key: "msg", at: [0, 4, 0.2], w: 2.8, h: 1.4, tap: send }),
  ];
  const place = putProp(s, glass, hots[0], 0.5);
  return {
    title: "Tin giật gân", intro: "Tin nóng tới nhóm lớp. Làm gì?", box: s.box, hots,
    layout(t) { s.layout(t); place(); hots[1].at.splice(0, 3, 0, s.bottom + s.h * 0.68, 0.2); },
    tick: s.tick,
    enter() {
      lv = 0; fake = false; sent = false; paint();
      who.mood("em", "think", "ask"); who.mood("ban", "happy");
      ctx.actions([{ key: "send", text: "Chuyển tiếp", fn: send }, { key: "check", text: "Soi nguồn", fn: check }, { key: "undo", text: "Tua lại", fn: undo }]);
      hots[0].el.classList.add("hint");
    },
    demo: { send, check, undo },
    get state() { return { lv, fake, seen: SEEN[lv] }; },
  };
}

export function station2(ctx) {
  const { snd, say } = ctx, s = base(ctx, { cast: ["em", "minh"] }), who = s.cast;
  const lever = new THREE.Group(), arm = new THREE.Group();
  lever.add(built(ctx.mat, (b) => b.box(0, 0, 0, 0.7, 0.45, 0.6, "#3d5a80", { r: 0.12 })));
  arm.add(built(ctx.mat, (b) => { b.cyl(0, 0.5, 0, 0.07, 0.07, 1.0, "#e9e4f5"); b.ball(0, 1.05, 0, 0.2, "#ff6f61", { glow: 0.3 }); }));
  lever.add(arm);
  ctx.group.add(lever);
  let st, seen = new Set(), solved = false;
  const paint = () => {
    s.ph.show((c, W, H) => post(c, W, H, st));
    s.note(CASES[st.n].name, st.law && st.moral ? (CASES[st.n].law[0] ? "lọt luật, vẫn sai" : "sai cả hai") : "kéo cần thử hai tầng");
    const to = st.moral ? -0.45 : st.law ? 0 : 0.45, from = arm.rotation.z;
    tween(260, (k) => (arm.rotation.z = from + (to - from) * k));
  };
  function pull() {
    ctx.hint(false);
    if (!st.law) { st.law = true; say("Tầng luật: " + CASES[st.n].law[1].toLowerCase() + "."); }
    else if (!st.moral) { st.moral = true; say("Tầng đạo đức: " + CASES[st.n].moral[1].toLowerCase() + "."); }
    else { st.law = st.moral = false; say("Nhấc cần lên. Thử lại."); }
    snd("lock");
    paint();
    who.mood("em", st.law ? "think" : "happy", st.moral ? "no" : "");
    if (st.law && st.moral) seen.add(st.n);
    if (!solved && seen.has(1)) { solved = true; snd("good"); say("Hợp luật vẫn có thể sai!"); ctx.done(); }
  }
  function publish() {
    ctx.hint(false);
    if (st.posted) return say("Đăng rồi. Kéo cần xem tầng nào chặn.");
    st.posted = true; snd("send"); s.ph.pop(); paint();
    who.mood("minh", "sad", "no"); who.mood("em", "wow", "wow");
    say(st.n ? "Minh đọc được, tắt máy luôn..." : "Ảnh thật, nhưng Minh rời nhóm!");
  }
  function other() {
    st = { n: 1 - st.n, posted: false, law: false, moral: false };
    snd("flip"); buttons(); paint();
    faces();
    say(st.n ? "Chuyện khác: khoe điểm lúc bạn buồn." : "Quay lại chuyện ảnh ngủ gật.");
  }
  const faces = () => { who.mood("minh", st.n ? "sad" : "happy"); who.mood("em", st.n ? "happy" : "think", st.n ? "" : "ask"); };
  const buttons = () => ctx.actions([
    { key: "post", text: "Đăng", fn: publish }, { key: "lever", text: "Kéo cần", fn: pull }, { key: "other", text: "Chuyện khác", fn: other },
  ]);
  const hot = ctx.hot({ label: "Cần gạt hai tầng luật và đạo đức", key: "arm", at: [0, 1, 1], w: 1, h: 1.4, tap: pull });
  const place = putProp(s, lever, hot, 0.7);
  return {
    title: "Luật và đạo đức", intro: "Ảnh bạn ngủ gật là thật. Đăng không?", box: s.box, hots: [hot],
    layout(t) { s.layout(t); place(0.25); },
    tick: s.tick,
    enter() {
      st = { n: 0, posted: false, law: false, moral: false }; seen = new Set(); solved = false;
      buttons(); paint(); faces();
      hot.el.classList.add("hint");
    },
    demo: { pull, publish, other },
    get state() { return { ...st, solved }; },
  };
}

export function station3(ctx) {
  const { snd, say } = ctx, s = base(ctx, { cast: ["em", "vy"] }), who = s.cast;
  const stamp = new THREE.Group(), seal = new THREE.Group();
  stamp.add(seal);
  seal.add(built(ctx.mat, (b) => {
    b.cyl(0, 0.1, 0, 0.38, 0.38, 0.2, "#c0261c", { seg: 22 });
    b.cyl(0, 0.45, 0, 0.14, 0.18, 0.5, "#8a5a3c");
    b.ball(0, 0.8, 0, 0.22, "#a8724a");
  }));
  ctx.group.add(stamp);
  let act = "", tried = new Set(), solved = false;
  const paint = () => {
    s.ph.show((c, W, H) => song(c, W, H, { act, live: true }));
    s.note(`Đã tìm ${tried.size}/3 quyền`, "gắn với người viết");
  };
  const WHICH = { erase: "sign", sign: "sign", name: "name", whole: "whole" };
  function run(k) {
    ctx.hint(false);
    act = k;
    s.ph.pop();
    who.mood("vy", k ? "sad" : "happy", k ? "no" : "love");
    who.mood("em", k ? "wow" : "happy");
    if (!k) { snd("flip"); paint(); return say("Trả lại nguyên vẹn. Vy cười rồi."); }
    snd("lock");
    tried.add(WHICH[k]);
    paint();
    say(`Đụng vào ${RIGHTS[WHICH[k]]} của Vy!`);
    if (!solved && tried.size === 3) { solved = true; snd("good"); say("Ba quyền nhân thân: tên, đứng tên, toàn vẹn!"); ctx.done(); }
  }
  async function press() {
    await tween(130, (k) => (seal.position.y = -0.3 * k));
    tween(220, (k) => (seal.position.y = -0.3 + 0.3 * k));
    run("sign");
  }
  const hot = ctx.hot({ label: "Con dấu: đóng tên em lên bài", key: "stamp", at: [0, 1, 1], w: 1, h: 1.3, tap: press });
  const place = putProp(s, stamp, hot, 0.55);
  return {
    title: "Con dấu tên", intro: "Bài hát của Vy. Thử nghịch xem!", box: s.box, hots: [hot],
    layout(t) { s.layout(t); place(); },
    tick: s.tick,
    enter() {
      act = ""; tried = new Set(); solved = false; paint();
      who.mood("vy", "happy"); who.mood("em", "think", "ask");
      ctx.actions([
        { key: "erase", text: "Xoá tên", fn: () => run("erase") }, { key: "name", text: "Đổi tên bài", fn: () => run("name") },
        { key: "whole", text: "Sửa lời", fn: () => run("whole") }, { key: "back", text: "Trả lại", fn: () => run("") },
      ]);
      hot.el.classList.add("hint");
    },
    demo: { run },
    get state() { return { act, tried: [...tried], solved }; },
  };
}

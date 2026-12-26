/* Trạm 4-6: bản sao đi đâu, một mã hai máy, xin phép và giấy phép của em. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { built, tween, textCrate, fly } from "../core/kit-nha-may.js";
import { base } from "../core/phone-kit.js";
import { putProp } from "./prop.js";
import { deal, DEALS, computers, chat, licence, LIC } from "./draw.js";

export function station4(ctx) {
  const { snd, say } = ctx, s = base(ctx, { cast: ["em", "vy"] }), who = s.cast;
  const jar = new THREE.Group();
  jar.add(built(ctx.mat, (b) => {
    b.cyl(0, 0.4, 0, 0.42, 0.34, 0.8, "#ff9fb8", { seg: 20 });
    b.torus(0, 0.82, 0, 0.36, 0.07, "#ffd65a", { rx: Math.PI / 2 });
  }));
  const tag = textCrate(ctx.mat, "Vy", { w: 0.62, h: 0.4, d: 0.1, color: "#fff5e6" });
  tag.position.set(0, 0.38, 0.45);
  jar.add(tag);
  const coins = Array.from({ length: 5 }, () => {
    const c = new THREE.Group();
    c.add(built(ctx.mat, (b) => b.cyl(0, 0, 0, 0.17, 0.17, 0.07, "#ffcf3f", { rx: Math.PI / 2, seg: 18 })));
    c.visible = false;
    ctx.group.add(c);
    return c;
  });
  ctx.group.add(jar);
  let kind = "", tried = new Set(), solved = false, got = 0;
  const paint = () => {
    s.ph.show((c, W, H) => deal(c, W, H, { kind }));
    s.note("Xu về hũ của Vy: " + got, "quyền tài sản", "#0f5a48");
  };
  function run(k) {
    ctx.hint(false);
    kind = k;
    const to = jar.position;
    const c = coins[got % 5];
    c.visible = true;
    c.position.set(0, s.bottom + s.h * 0.55, 0.6);
    who.mood("vy", "happy", "love"); who.mood("em", "happy");
    snd("coin");
    fly(c, [to.x, to.y + 0.9, to.z], 600, 0.9).then(() => (c.visible = false));
    got++;
    tried.add(k);
    s.ph.pop(); paint();
    say(`Xu chạy về Vy: ${DEALS[k][1]}.`);
    if (!solved && tried.size === 4) { solved = true; snd("good"); say("Quyền tài sản: chủ bài được hưởng lợi!"); ctx.done(); }
  }
  const hot = ctx.hot({ label: "Hũ xu của Vy", key: "jar", at: [0, 1, 1], w: 1, h: 1.1, tap: () => say("Vy là chủ bài: tiền từ bài hát thuộc về Vy.") });
  const place = putProp(s, jar, hot, 0.5);
  return {
    title: "Bản sao đi đâu", intro: "Có bản sao bài Vy. Đem làm gì?", box: s.box, hots: [hot],
    layout(t) { s.layout(t); place(); },
    tick: s.tick,
    enter() {
      kind = ""; tried = new Set(); solved = false; got = 0; coins.forEach((c) => (c.visible = false)); paint();
      who.mood("vy", "happy"); who.mood("em", "think", "ask");
      ctx.actions([["copy", "Sao đi bán"], ["rent", "Cho thuê"], ["remix", "Remix"], ["play", "Phát toàn trường"]]
        .map(([key, text]) => ({ key, text, fn: () => run(key) })));
    },
    demo: { run },
    get state() { return { kind, tried: [...tried], got, solved }; },
  };
}

export function station5(ctx) {
  const { snd, say } = ctx, s = base(ctx, { cast: ["em", "shop"] }), who = s.cast;
  const key = textCrate(ctx.mat, "MÃ", { w: 0.85, h: 0.6, d: 0.25, color: "#ffd65a" });
  ctx.group.add(key);
  let st, solved = false;
  const paint = () => {
    s.ph.show((c, W, H) => computers(c, W, H, st));
    s.note("Quyền dùng: " + st.keys + " máy", "bản quyền vẫn của hãng", "#0f5a48");
  };
  function install(i) {
    ctx.hint(false);
    if (st.m[i] === "run") return say("Máy này cài rồi.");
    if (i === 1 && st.m[0] === "off") return say("Cài máy 1 trước đã.");
    st.say = "";
    if (i === 1 && st.keys === 1) {
      st.m = ["lock", "run"]; snd("lock"); say("Một mã hai máy: máy 1 bị khoá!");
      who.mood("em", "sad", "no"); who.mood("shop", "think", "wow");
    } else {
      st.m[i] = "run"; snd("tap"); say(i ? "Hai quyền dùng, hai máy đều ổn." : "Máy 1 cài xong. Còn máy 2?");
    }
    s.ph.pop(); paint();
  }
  function excuse() {
    ctx.hint(false);
    st.say = "Cửa hàng: Không biết thì vẫn là dùng sai. Dừng lại và mua thêm quyền nhé.";
    snd("lock"); s.ph.pop(); paint();
    who.mood("em", "sad"); who.mood("shop", "think", "no");
    say("“Không biết mà” cũng không được!");
  }
  function crack() {
    ctx.hint(false);
    st.say = "Phá khoá, sao chép đĩa cài: cũng là dùng bản lậu.";
    snd("lock"); s.ph.pop(); paint();
    who.mood("em", "sad", "no"); who.mood("shop", "sad");
    say("Phá khoá là vi phạm bản quyền.");
  }
  function buy() {
    ctx.hint(false);
    if (st.keys > 1) return say("Đủ quyền cho hai máy rồi.");
    st.keys = 2; st.m = ["run", st.m[1] === "off" ? "off" : "run"]; st.say = "";
    snd("coin"); s.ph.pop(); paint();
    who.mood("em", "happy", "love"); who.mood("shop", "happy");
    say("Mua thêm quyền dùng: hai máy hợp lệ.");
    if (!solved) { solved = true; snd("good"); ctx.done(); }
  }
  const hot = ctx.hot({ label: "Mã cài: cài lên máy kế tiếp", key: "code", at: [0, 1, 1], w: 1.1, h: 0.9,
    tap: () => install(st.m[0] === "off" ? 0 : 1) });
  const place = putProp(s, key, hot, 0.5, 0.42);
  return {
    title: "Một mã hai máy", intro: "Mua một quyền dùng. Cài mấy máy?", box: s.box, hots: [hot],
    layout(t) { s.layout(t); place(); },
    tick: s.tick,
    enter() {
      st = { m: ["off", "off"], keys: 1, say: "" }; solved = false; paint();
      who.mood("em", "happy"); who.mood("shop", "happy");
      ctx.actions([
        { key: "m1", text: "Cài máy 1", fn: () => install(0) }, { key: "m2", text: "Cài máy 2", fn: () => install(1) },
        { key: "crack", text: "Phá khoá", fn: crack }, { key: "excuse", text: "Không biết mà!", fn: excuse },
        { key: "buy", text: "Mua thêm", fn: buy },
      ]);
      hot.el.classList.add("hint");
    },
    demo: { install, excuse, buy, crack },
    get state() { return { ...st, solved }; },
  };
}

export function station6(ctx) {
  const { snd, say } = ctx, s = base(ctx, { cast: ["em", "vy"] }), who = s.cast;
  const dare = /^l-([01]{3})$/.exec(ctx.dare || "");
  const secret = dare ? Object.fromEntries(LIC.map(([k], i) => [k, dare[1][i] === "1"])) : null;
  let step = 0, ok = {}, guess = {}, solved = false, lic = false;
  const paint = () => {
    if (secret) {
      const all = Object.keys(guess).length === 3;
      s.ph.show((c, W, H) => licence(c, W, H, { ok: secret, hide: !all }));
      return s.note("Giấy phép của bạn", all ? "giờ thì biết rồi" : "đoán xem được gì", "#0f5a48");
    }
    if (lic) {
      s.ph.show((c, W, H) => licence(c, W, H, { ok }));
      s.note("Bài của em", "em là người cho phép", "#0f5a48");
    } else {
      s.ph.show((c, W, H) => chat(c, W, H, { step }));
      s.note("Muốn dùng bài Vy", step < 2 ? "làm thế nào?" : step === 2 ? "nhớ ghi tên" : "đúng cách rồi!");
    }
  };
  function take() { who.mood("vy", "sad", "no"); who.mood("em", "think"); step = 1; snd("lock"); s.ph.pop(); paint(); buttons(); say("Chưa hỏi đã lấy: Vy giận rồi!"); }
  function ask() { who.mood("vy", "think", "ask"); who.mood("em", "happy"); step = 2; snd("send"); s.ph.pop(); paint(); buttons(); say("Vy đồng ý. Kèm điều kiện đó."); }
  function credit() {
    who.mood("vy", "happy", "love"); who.mood("em", "happy", "love");
    step = 3; snd("good"); s.ph.pop(); paint(); buttons();
    say("Được phép, ghi tên: dùng đúng cách!");
    if (!solved) { solved = true; ctx.done(); }
  }
  function mine() { who.mood("vy", "happy"); who.mood("em", "think", "ask"); lic = true; snd("flip"); buttons(); paint(); say("Giờ tới bài của em. Cho ai làm gì?"); }
  function toggle(k) { ok[k] = !ok[k]; who.mood("em", "happy"); who.mood("vy", ok[k] ? "happy" : "wow"); snd("tap"); buttons(); s.ph.pop(); paint();
    say(`${LIC.find((x) => x[0] === k)[1]}: ${ok[k] ? "được" : "không"}.`); }
  function answer(k, v) {
    if (secret[k] !== v) { who.mood("em", "sad", "no"); snd("lock"); return say("Chưa đúng. Bạn ấy chọn khác."); }
    guess[k] = v; who.mood("em", "happy", "love"); snd("tap"); buttons(); paint();
    if (Object.keys(guess).length === 3) { snd("good"); say("Đúng hết! Dùng đúng giấy phép của bạn nhé."); ctx.done(); }
    else say("Đúng. Câu tiếp!");
  }
  function buttons() {
    if (secret) {
      const next = LIC.find(([k]) => guess[k] === undefined);
      return ctx.actions([
        ...(next ? [{ key: "yes", text: next[1] + ": được", fn: () => answer(next[0], true) },
          { key: "no", text: next[1] + ": không", fn: () => answer(next[0], false) }] : []),
        { key: "own", text: "Tới lượt tớ", fn: () => { location.hash = ""; } },
      ]);
    }
    if (lic) {
      return ctx.actions([
        ...LIC.map(([k, label]) => ({ key: "l-" + k, text: label, fn: () => toggle(k) })),
        { key: "photo", text: "Ảnh 9:16", fn: () => ctx.share?.go("photo") }, { key: "dare", text: "Đố bạn", fn: () => ctx.share?.go("dare") },
      ]);
    }
    ctx.actions([
      ...(step < 2 ? [{ key: "take", text: "Lấy luôn", fn: take }, { key: "ask", text: "Xin phép", fn: ask }] : []),
      ...(step === 2 ? [{ key: "credit", text: "Ghi tên Vy", fn: credit }] : []),
      ...(step === 3 ? [{ key: "mine", text: "Bài của em", fn: mine }] : []),
    ]);
  }
  return {
    title: "Xin phép Vy", intro: secret ? "Bạn gửi giấy phép. Đoán xem!" : "Muốn dùng nhạc của Vy. Nhắn gì?", box: s.box, hots: [],
    layout: s.layout,
    tick: s.tick,
    enter() { who.mood("vy", "happy"); who.mood("em", "think", "ask"); step = 0; ok = { share: true, remix: false, sell: false }; guess = {}; solved = false; lic = false; buttons(); paint(); },
    demo: { take, ask, credit, mine, toggle, answer },
    get state() { return { step, lic, ok, solved, secret, guess }; },
    get info() { return { ok }; },
  };
}

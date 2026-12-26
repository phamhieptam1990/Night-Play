/* Trạm 6-7: vườn IoT tự báo tin, mạng nhà em (gửi bạn). */
import { netBase } from "../core/net-base.js";
import { homeScreen, DEV } from "./draw.js";

const num = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");

export function stIot(ctx) {
  const { snd, say } = ctx;
  const s = netBase(ctx, {
    nodes: [{ id: "cam", kind: "sensor", label: "Cảm biến đất" }, { id: "pump", kind: "pump", label: "Vòi tưới" }, { id: "rt", kind: "router", label: "Router" },
      { id: "hub", kind: "center", label: "Trung tâm" }],
    links: [["cam", "rt"], ["pump", "rt"], ["rt", "hub"]],
    pos: { tall: { cam: [0, 0.03], pump: [1, 0.03], rt: [0.5, 0.47], hub: [0.5, 1] }, wide: { cam: [0.02, 0.05], pump: [0.02, 0.95], rt: [0.45, 0.5], hub: [0.96, 0.5] } },
  });
  const STEPS = [30, 60, 10];
  let every = 30, net = true, run = null, solved = false, sent = 0, label = "";
  const per = (h) => (3600 * h) / every;
  function board() {
    if (run) return s.note(run.h === 1 ? "Sau 1 giờ" : "Sau 1 ngày", "đã gửi " + num(sent) + " lần", "#0f6b55");
    if (!net) return s.note("Mất mạng", "số đo kẹt ngoài vườn", "#8a1c10");
    s.note(label || `Cứ ${every} giây gửi 1 lần`, label ? "không ai phải đứng canh" : "tự đo, tự gửi", "#0f6b55");
  }
  function go(h) {
    ctx.hint(false);
    if (run) return;
    if (!net) { s.map.badge("cam", "no"); snd("lock"); return say("Mất mạng: phải ra vườn xem tận nơi."); }
    run = { h, t: 0, next: 0, n: per(h) };
    sent = 0;
    s.map.badge("pump", "");
    snd("send");
    say(h === 1 ? "Một giờ trôi vèo: xe chạy liên tục." : "Cả ngày lẫn đêm, không nghỉ.");
  }
  async function finish(r) {
    const alive = ctx.token();
    label = (r.h === 1 ? "1 giờ: " : "1 ngày: ") + num(r.n) + " lần";
    board(); snd("good");
    say("Đất khô: trung tâm tự bật vòi tưới.");
    const c = await s.map.send("hub", "pump", { text: "TƯỚI", color: "#6fd0ff", speed: 3.6 });
    if (!alive() || c.cleared || !c.ok) return;
    s.map.bump("pump"); s.map.badge("pump", "ok"); s.map.badge("cam", "love"); s.map.bump("cam"); snd("coin");
    if (r.h === 24 && every === 30 && !solved) { solved = true; say("Một ngày 2 880 lần, chẳng ai phải canh!"); ctx.done(); }
  }
  function period() {
    ctx.hint(false);
    if (run) return;
    every = STEPS[(STEPS.indexOf(every) + 1) % STEPS.length];
    label = ""; snd("tick"); buttons(); board();
    say(`Cứ ${every} giây một lần: 1 giờ ${num(per(1))} lần.`);
  }
  function plug() {
    net = !net;
    run = null;
    s.map.clear();
    s.map.link("rt", "hub", net ? "on" : "cut");
    s.map.badge("cam", net ? "" : "ask");
    s.map.badge("pump", "");
    snd(net ? "tap" : "lock"); buttons(); board();
    say(net ? "Có mạng: số đo tự về trung tâm." : "Đứt mạng: trung tâm không biết gì.");
  }
  const buttons = () => ctx.actions([
    { key: "per", text: `Mỗi ${every} giây`, label: "Đổi chu kì gửi", fn: period }, { key: "h1", text: "Chạy 1 giờ", fn: () => go(1) },
    { key: "h24", text: "Chạy 1 ngày", fn: () => go(24) }, { key: "net", text: net ? "Cắt mạng" : "Nối mạng", fn: plug },
  ]);
  const hots = [s.hot("cam", { label: "Cảm biến đất: chạy thử một giờ", tap: () => go(1) })];
  return {
    title: "Vườn tự báo tin", intro: "Vườn rau tự báo độ ẩm. Xem nhé!", box: s.box, hots,
    layout: s.layout,
    tick(dt) {
      if (run) {
        run.t += dt * (ctx.reduce ? 4 : 1);
        const k = Math.min(1, run.t / 3);
        sent = run.n * k;
        run.next -= dt;
        if (run.next <= 0 && k < 0.85) { run.next = every === 10 ? 0.22 : every === 30 ? 0.34 : 0.5; s.map.send("cam", "hub", { speed: 4.2 }).then((r) => r.ok && !r.cleared && s.map.bump("hub")); }
        board();
        if (k >= 1) { const r = run; run = null; finish(r); }
      }
      s.tick(dt);
    },
    leave() { run = null; s.map.clear(); },
    enter() {
      every = 30; net = true; run = null; solved = false; sent = 0; label = "";
      s.map.link("rt", "hub", "on");
      for (const k of ["cam", "pump", "hub"]) s.map.badge(k, "");
      buttons(); board();
      hots[0].el.classList.add("hint");
    },
    demo: { go, period, plug },
    get state() { return { every, net, running: !!run, sent: Math.round(sent), label, solved }; },
  };
}

export function stHome(ctx) {
  const { snd, say } = ctx;
  const ids = Object.keys(DEV);
  const s = netBase(ctx, {
    nodes: [...ids.map((id) => ({ id, kind: DEV[id][2], label: DEV[id][0] })), { id: "rt", kind: "router", label: "Router" }, { id: "net", kind: "cloud", label: "Internet" }],
    links: [...ids.map((id) => [id, "rt"]), ["rt", "net"]],
    pos: { tall: { phone: [0.02, 0.77], pc: [0.98, 0.77], tv: [0.02, 0.22], printer: [0.98, 0.22], cam: [0.5, 0.02], rt: [0.5, 0.5], net: [0.5, 1] },
      wide: { phone: [0.02, 0.95], tv: [0.02, 0.05], pc: [0.26, 0.05], printer: [0.26, 0.95], cam: [0.66, 0.05], rt: [0.5, 0.55], net: [0.97, 0.7] } },
  });
  const m = /^h-([01]{5})$/.exec(ctx.dare || "");
  const secret = m ? new Set(ids.filter((_, i) => m[1][i] === "1")) : null;
  let have = new Set(), miss = new Set(), solved = false, clock = 0, turn = 0;
  function paint(k) {
    const on = have.has(k);
    s.map.link(k, "rt", on ? "on" : "plan");
    s.map.relabel(k, on ? DEV[k][0] : "+ " + DEV[k][0]);
    s.map.badge(k, on ? (secret ? "love" : "") : miss.has(k) ? "no" : "");
    s.map.N.get(k).body.scale.setScalar(on ? 1 : 0.75);
  }
  function board() {
    if (secret) {
      const done = [...secret].every((k) => have.has(k));
      return s.note(done ? "Đúng mạng nhà bạn!" : "Nhà bạn có gì?", done ? "giờ thì biết rồi" : `tìm ${[...secret].filter((k) => have.has(k)).length}/${secret.size} món`, "#0f6b55");
    }
    s.note("Mạng nhà em", have.size ? `${have.size} món vào mạng` : "chạm món nhà em có", have.size ? "#0f6b55" : "#8a3f00");
  }
  function toggle(k) {
    ctx.hint(false);
    if (secret) {
      if (have.has(k)) return;
      if (!secret.has(k)) { miss.add(k); paint(k); snd("lock"); return say("Nhà bạn ấy không nối món này."); }
      have.add(k); paint(k); snd("tap"); board();
      if ([...secret].every((x) => have.has(x))) { snd("good"); say("Đoán trúng cả mạng nhà bạn!"); ctx.done(); } else say("Đúng! Còn nữa.");
      return;
    }
    if (have.has(k)) have.delete(k); else have.add(k);
    paint(k); s.map.bump(k); snd("tap"); board(); buttons();
    say(have.has(k) ? DEV[k][0] + " đã vào mạng qua router." : "Bỏ " + DEV[k][0].toLowerCase() + " ra.");
    if (!solved && have.size >= 3) { solved = true; snd("good"); say("Mạng nhà em chạy rồi: gói tin vòng khắp!"); ctx.done(); }
  }
  function all() { for (const k of ids) if (!have.has(k)) toggle(k); }
  const buttons = () => ctx.actions(secret
    ? [{ key: "own", text: "Tới lượt tớ", fn: () => { location.hash = ""; } }]
    : [{ key: "all", text: "Thêm đủ", fn: all }, { key: "photo", text: "Ảnh 9:16", fn: () => ctx.share?.go("photo") }, { key: "dare", text: "Đố bạn", fn: () => ctx.share?.go("dare") }]);
  const hots = ids.map((k) => s.hot(k, { label: DEV[k][0] + ": thêm vào mạng hoặc bỏ ra", tap: () => toggle(k) }));
  return {
    title: "Mạng nhà em", intro: secret ? "Bạn gửi mạng nhà. Đoán xem!" : "Nhà em nối những món nào?", box: s.box, hots,
    layout: s.layout,
    tick(dt) {
      clock -= dt;
      if (clock <= 0 && have.size) {
        clock = 1.1;
        const list = [...have], from = list[turn % list.length], to = turn % 2 || list.length < 2 ? "net" : list[(turn + 1) % list.length];
        turn++;
        if (s.map.cars.length < 4) s.map.send(from, to, { speed: 2.2 });
      }
      s.tick(dt);
    },
    leave: () => s.map.clear(),
    enter() {
      have = new Set(); miss = new Set(); solved = false; clock = 0.5; turn = 0;
      ids.forEach(paint); buttons(); board();
      hots[0].el.classList.add("hint");
    },
    demo: { toggle, all },
    get state() { return { have: ids.filter((k) => have.has(k)), miss: [...miss], solved, secret: secret && [...secret] }; },
    get info() { return { have }; },
  };
}

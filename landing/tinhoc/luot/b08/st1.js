/* Trạm 1-3: dùng chung máy in, LAN qua switch, ra Internet qua router. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { panel, round, fit, tween } from "../core/kit-nha-may.js";
import { netBase } from "../core/net-base.js";
import { model } from "../core/net-models.js";

const WHO = { a: "An", b: "Bình" };

/* tờ giấy in chui ra khỏi máy in */
function paper() {
  const p = panel(0.6, 0.7, null);
  p.visible = false;
  p.print = (name) => {
    p.redraw((c, W, H) => {
      round(c, 0, 0, W, H, 8, "#ffffff");
      c.strokeStyle = "#4b5a86"; c.lineWidth = 6; c.strokeRect(3, 3, W - 6, H - 6);
      fit(c, "bản của", W / 2, H * 0.3, W * 0.86, H * 0.2, "#1d2a55");
      fit(c, name, W / 2, H * 0.62, W * 0.86, H * 0.3, "#b3261e");
    });
    p.visible = true;
  };
  return p;
}

export function stShare(ctx) {
  const { snd, say } = ctx;
  const s = netBase(ctx, {
    nodes: [{ id: "a", kind: "pc", label: "Máy An" }, { id: "b", kind: "pc", label: "Máy Bình", color: "#e85d9a" }, { id: "pr", kind: "printer", label: "Máy in" }],
    links: [["a", "pr"], ["b", "pr"], ["a", "b"]],
    pos: { tall: { a: [0.02, 0.1], b: [0.98, 0.1], pr: [0.5, 0.82] }, wide: { a: [0.12, 0.2], b: [0.88, 0.2], pr: [0.5, 0.95] } },
  });
  const sheet = paper();
  ctx.group.add(sheet);
  let cab, printed, file, solved;
  const count = () => (cab.a ? 1 : 0) + (cab.b ? 1 : 0);
  function board() {
    const n = (printed.a ? 1 : 0) + (printed.b ? 1 : 0);
    s.note("Dùng chung máy in", n === 2 ? "cả hai máy đều in được" : count() ? `${count()} máy đã nối` : "chưa máy nào nối", n === 2 ? "#0f6b55" : "#8a3f00");
  }
  function wire() {
    s.map.link("a", "pr", cab.a ? "on" : "plan");
    s.map.link("b", "pr", cab.b ? "on" : "plan");
    s.map.link("a", "b", cab.a && cab.b ? "on" : "plan");
    buttons();
    board();
  }
  function plug(k) {
    ctx.hint(false);
    cab[k] = !cab[k];
    snd(cab[k] ? "tap" : "flip");
    s.map.bump(k);
    s.map.badge(k, "");
    wire();
    say(cab[k] ? `Dây nối máy ${WHO[k]} tới máy in rồi.` : `Rút dây máy ${WHO[k]}.`);
  }
  async function print(k) {
    ctx.hint(false);
    const on = ctx.token();
    snd("send");
    s.map.badge("pr", "");
    const r = await s.map.send(k, "pr", { text: "IN", color: k === "a" ? "#ffb238" : "#ff8fb0" });
    if (!on() || r.cleared) return;
    if (!r.ok) { s.map.badge(k, "no"); snd("lock"); return say(`Máy ${WHO[k]} chưa nối: lệnh in kẹt lại.`); }
    printed[k] = true;
    snd("good");
    s.map.badge("pr", "ok");
    s.map.badge(k, "love");
    s.map.bump("pr");
    const [x, y] = s.map.N.get("pr").pos;
    sheet.print(WHO[k]);
    sheet.position.set(x + 0.2, y + 0.2, 0.55);
    tween(420, (t) => sheet.position.set(x + 0.2 + 0.55 * t, y + 0.2 + 0.45 * t, 0.55 + 0.6 * t));
    board();
    say(printed.a && printed.b ? "Hai máy, một máy in: dùng chung!" : `Máy in chạy cho ${WHO[k]}. Thử máy kia.`);
    win();
  }
  async function send() {
    ctx.hint(false);
    const on = ctx.token();
    snd("send");
    const r = await s.map.send("a", "b", { text: "TỆP" });
    if (!on() || r.cleared) return;
    if (!r.ok) { s.map.badge("a", "no"); return say("Chưa nối: tệp không đi được."); }
    file = true;
    snd("good");
    s.map.badge("b", "wow");
    say("Bình nhận được tệp: trao đổi dữ liệu!");
    win();
  }
  function win() {
    if (!solved && printed.a && printed.b && file) { solved = true; say("Nối mạng để chia sẻ: tệp và máy in."); ctx.done(); }
  }
  const buttons = () => ctx.actions([
    { key: "ca", text: cab.a ? "Rút dây An" : "Nối An", fn: () => plug("a") }, { key: "cb", text: cab.b ? "Rút dây Bình" : "Nối Bình", fn: () => plug("b") },
    { key: "pa", text: "An in", fn: () => print("a") }, { key: "pb", text: "Bình in", fn: () => print("b") }, { key: "file", text: "Gửi tệp", fn: send },
  ]);
  const hots = [s.hot("a", { label: "Máy An: nối hoặc rút dây", tap: () => plug("a") }), s.hot("b", { label: "Máy Bình: nối hoặc rút dây", tap: () => plug("b") })];
  return {
    title: "Chung một máy in", intro: "Hai máy, một máy in. Làm sao?", box: s.box, hots,
    layout(t) { s.layout(t); sheet.visible = false; },
    tick: s.tick,
    leave: () => s.map.clear(),
    enter() {
      cab = { a: false, b: false }; printed = { a: false, b: false }; file = false; solved = false; sheet.visible = false;
      for (const id of ["a", "b", "pr"]) s.map.badge(id, "");
      wire();
      hots[0].el.classList.add("hint");
    },
    demo: { plug, print, send },
    get state() { return { cab, printed, file, solved }; },
  };
}

export function stLan(ctx) {
  const { snd, say } = ctx;
  const NAME = { a: "Máy An", b: "Máy Bình", pr: "Máy in", sw: "Switch", rt: "Router" };
  const s = netBase(ctx, {
    nodes: [{ id: "a", kind: "pc", label: "Máy An" }, { id: "b", kind: "pc", label: "Máy Bình", color: "#e85d9a" },
      { id: "sw", kind: "switch", label: "Switch" }, { id: "pr", kind: "printer", label: "Máy in" }, { id: "rt", kind: "router", label: "Router|chưa nối" }],
    links: [["a", "sw"], ["b", "sw"], ["pr", "sw"], ["sw", "rt"]],
    pos: { tall: { a: [0, 0.06], b: [1, 0.06], sw: [0.5, 0.47], pr: [0.08, 0.93], rt: [0.92, 0.93] },
      wide: { a: [0.02, 0.05], b: [0.02, 0.95], sw: [0.38, 0.5], pr: [0.7, 0.95], rt: [0.98, 0.15] } },
  });
  let pick = "", on = true, sent = 0, solved = false, visited = [];
  const board = () => s.note("LAN: mạng trong nhà", !on ? "switch tắt: cả nhà đứt" : sent ? `xe đã giao ${sent} tin` : "chạm nơi gửi, rồi nơi nhận", on ? "#0f6b55" : "#8a1c10");
  async function go(from, to) {
    ctx.hint(false);
    const alive = ctx.token();
    snd("send");
    visited = [];
    const r = await s.map.send(from, to, { onHop: (id) => { visited.push(id); if (id === "sw") s.map.bump("sw"); } });
    if (!alive() || r.cleared) return;
    if (!r.ok) {
      s.map.badge(to, "no"); snd("lock");
      return say(!on ? "Switch tắt: xe không tới nơi." : "Router chưa nối: chuyện cảnh sau.");
    }
    sent++; snd("good"); s.map.badge(to, "love"); board();
    say("Xe chỉ ghé switch, không ra ngoài: LAN.");
    if (!solved) { solved = true; ctx.done(); }
  }
  function tap(id) {
    for (const k in NAME) s.map.badge(k, "");
    if (!pick) {
      if (id === "sw") return say("Switch chỉ chuyển tin. Chọn một máy.");
      pick = id; snd("tick"); s.map.badge(id, "from");
      return say(`Từ ${NAME[id]}. Chạm nơi nhận.`);
    }
    const from = pick;
    pick = "";
    if (id === from) return say("Bỏ chọn rồi.");
    go(from, id);
  }
  function plug() {
    on = !on;
    for (const k in NAME) s.map.badge(k, "");
    s.map.power("sw", on);
    s.map.badge("sw", on ? "" : "no");
    s.map.relabel("sw", on ? "Switch" : "Switch|TẮT");
    snd(on ? "tap" : "lock"); buttons(); board();
    say(on ? "Switch chạy lại rồi." : "Rút switch: các máy không nói được nhau.");
  }
  const buttons = () => ctx.actions([
    { key: "ab", text: "An → Bình", fn: () => go("a", "b") }, { key: "ap", text: "An → máy in", fn: () => go("a", "pr") },
    { key: "sw", text: on ? "Rút switch" : "Cắm switch", fn: plug },
  ]);
  const hots = ["a", "b", "pr", "sw", "rt"].map((id) => s.hot(id, { label: NAME[id] + ": chọn nơi gửi, nơi nhận", tap: () => tap(id) }));
  return {
    title: "Trong nhà: LAN", intro: "Gửi tin trong nhà. Xe đi đâu?", box: s.box, hots,
    layout: s.layout,
    tick: s.tick,
    leave: () => s.map.clear(),
    enter() {
      pick = ""; on = true; sent = 0; solved = false; visited = [];
      s.map.power("sw", true); s.map.relabel("sw", "Switch"); s.map.link("sw", "rt", "plan");
      for (const k in NAME) s.map.badge(k, "");
      buttons(); board();
      hots[0].el.classList.add("hint");
    },
    demo: { go, plug, tap },
    get state() { return { on, sent, solved, pick, visited }; },
  };
}

export function stWan(ctx) {
  const { snd, say } = ctx;
  const s = netBase(ctx, {
    nodes: [{ id: "a", kind: "pc", label: "Máy An" }, { id: "sw", kind: "switch", label: "Switch" }, { id: "rt", kind: "router", label: "Cửa nhà" },
      { id: "net", kind: "cloud", label: "Internet" }, { id: "far", kind: "pc", label: "Bạn ở xa", color: "#5cb85c" }],
    links: [["a", "sw"], ["sw", "rt"], ["rt", "net"], ["net", "far"]],
    pos: { tall: { a: [0, 0], sw: [0.72, 0.13], rt: [0.18, 0.47], net: [0.82, 0.68], far: [0.18, 1] },
      wide: { a: [0, 0.2], sw: [0.23, 0.85], rt: [0.48, 0.2], net: [0.73, 0.85], far: [1, 0.2] } },
  });
  const fence = new THREE.Group();
  fence.add(model(ctx.mat, "gate"));
  fence.position.z = 0.3;
  s.map.N.get("rt").g.add(fence);
  let router = false, tried = false, got = false, busy = false;
  const board = () => s.note("Muốn gửi ra ngoài nhà", got ? "router dẫn tin ra Internet" : router ? "router đã lắp, gửi đi!" : tried ? "kẹt ở cửa nhà" : "bạn ở tận xa", got ? "#0f6b55" : "#8a3f00");
  function set(v) {
    router = v;
    fence.visible = !v;
    s.map.N.get("rt").body.visible = v;
    s.map.relabel("rt", v ? "Router" : "Cửa nhà");
    s.map.link("rt", "net", v ? "on" : "plan");
    s.map.badge("rt", "");
  }
  async function send() {
    ctx.hint(false);
    if (busy) return;
    busy = true;
    const alive = ctx.token();
    snd("send");
    s.map.badge("far", "");
    if (!router) {
      const r = await s.map.send("a", "rt");
      if (!alive() || r.cleared) return;
      tried = true; snd("lock"); s.map.badge("rt", "no"); board();
      say("Switch không đưa tin ra ngoài. Kẹt ở cửa!");
      const back = await s.map.send("rt", "a", { text: "↩" });
      if (!alive() || back.cleared) return;
      busy = false;
      return;
    }
    const r = await s.map.send("a", "far", { speed: 3.2 });
    if (!alive() || r.cleared) return;
    busy = false;
    if (!r.ok) return say("Đường chưa thông.");
    snd("good"); s.map.badge("far", "love");
    const first = !got;
    got = true; board();
    say("Qua router ra Internet, tới bạn ở xa!");
    if (first) ctx.done();
  }
  function install() {
    ctx.hint(false);
    set(!router);
    snd(router ? "tap" : "flip");
    s.map.bump("rt");
    buttons(); board();
    say(router ? "Router nối nhà em với mạng bên ngoài." : "Tháo router: chỉ còn LAN.");
  }
  const owner = () => { s.map.badge("net", "ask"); s.map.bump("net"); say("Internet nối rất nhiều mạng. Không ai làm chủ riêng."); };
  const buttons = () => ctx.actions([
    { key: "go", text: "Gửi đi xa", fn: send }, { key: "rt", text: router ? "Tháo router" : "Lắp router", fn: install }, { key: "own", text: "Ai làm chủ?", fn: owner },
  ]);
  const hots = [s.hot("rt", { label: "Cửa nhà: lắp hoặc tháo router", tap: install }), s.hot("net", { label: "Đám mây Internet: ai làm chủ?", tap: owner }),
    s.hot("a", { label: "Máy An: gửi tin đi xa", tap: send })];
  return {
    title: "Gửi đi xa", intro: "Bạn ở thành phố khác. Gửi thử!", box: s.box, hots,
    layout: s.layout,
    tick: s.tick,
    leave: () => s.map.clear(),
    enter() {
      tried = false; got = false; busy = false; set(false);
      for (const k of ["a", "sw", "net", "far"]) s.map.badge(k, "");
      buttons(); board();
      hots[2].el.classList.add("hint");
    },
    demo: { send, install, owner },
    get state() { return { router, tried, got }; },
  };
}

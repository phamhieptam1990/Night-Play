/* Trạm 4-5: cắt một router (đường dự phòng), ba kiểu thuê trên đám mây. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { built, squash } from "../core/kit-nha-may.js";
import { netBase } from "../core/net-base.js";

export function stCut(ctx) {
  const { snd, say } = ctx;
  const s = netBase(ctx, {
    nodes: [{ id: "a", kind: "pc", label: "Máy An" }, { id: "sw", kind: "switch", label: "Switch" }, { id: "r1", kind: "router", label: "Router 1" },
      { id: "r2", kind: "router", label: "Router 2", color: "#35b0a0" }, { id: "net", kind: "cloud", label: "Internet" }],
    links: [["a", "sw"], ["sw", "r1"], ["sw", "r2"], ["r1", "net"], ["r2", "net"]],
    pos: { tall: { a: [0.04, 0], sw: [0.56, 0.24], r1: [0, 0.62], r2: [1, 0.62], net: [0.5, 1] },
      wide: { a: [0, 0.35], sw: [0.25, 0.35], r1: [0.57, 1], r2: [0.57, 0], net: [0.95, 0.5] } },
  });
  let up, solved, clock, got, via, uturn;
  const board = () => {
    const none = !up.r1 && !up.r2, one = !up.r1 || !up.r2;
    s.note(none ? "Hết đường: xe đứng chờ" : one ? "Đi vòng qua " + (up.r1 ? "Router 1" : "Router 2") : "Hai đường ra Internet",
      none ? "nối lại một router" : one ? "mạng vẫn thông" : "thử cắt một router", none ? "#8a1c10" : "#0f6b55");
  };
  async function send() {
    const alive = ctx.token();
    const r = await s.map.send("a", "net", { stay: true, speed: 1.9 });
    if (!alive() || r.cleared || !r.ok) return;
    got++;
    via = r.trail.includes("r2") ? "r2" : "r1";
    if (r.turned) uturn = true;
    s.map.bump("net");
    if (!solved && !up.r1 && via === "r2") { solved = true; snd("good"); say("Đứt Router 1, xe vòng qua Router 2!"); ctx.done(); }
  }
  function set(k, v) {
    up[k] = v;
    s.map.power(k, v);
    s.map.badge(k, v ? "" : "no");
    s.map.relabel(k, (k === "r1" ? "Router 1" : "Router 2") + (v ? "" : "|ĐỨT"));
  }
  function cut(k) {
    ctx.hint(false);
    set(k, !up[k]);
    snd(up[k] ? "tap" : "lock");
    buttons(); board();
    if (!up.r1 && !up.r2) say("Đứt cả hai: tin dồn lại, chờ đường.");
    else if (!up[k]) say("Cắt rồi! Xe quay đầu tìm đường khác.");
    else say("Nối lại: thêm một đường dự phòng.");
  }
  function reset() { set("r1", true); set("r2", true); snd("tap"); buttons(); board(); say("Đủ hai đường rồi."); }
  const why = () => say("Có đường dự phòng, một chỗ hỏng mạng vẫn chạy.");
  const buttons = () => ctx.actions([
    { key: "c1", text: up.r1 ? "Cắt Router 1" : "Nối Router 1", fn: () => cut("r1") },
    { key: "c2", text: up.r2 ? "Cắt Router 2" : "Nối Router 2", fn: () => cut("r2") },
    { key: "send", text: "Gửi thêm xe", fn: () => { ctx.hint(false); snd("send"); send(); } },
  ]);
  /* vuốt ngang qua router cũng là cắt */
  const swipe = (k) => {
    const h = s.hot(k, { label: (k === "r1" ? "Router 1" : "Router 2") + ": chạm hoặc vuốt để cắt, chạm lại để nối", tap: () => cut(k) });
    let from = null;
    h.el.addEventListener("pointerdown", (e) => { from = [e.clientX, e.clientY]; h.el.setPointerCapture(e.pointerId); });
    h.el.addEventListener("pointerup", (e) => {
      if (from && Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 30 && up[k]) cut(k);
      from = null;
    });
    return h;
  };
  const hots = [swipe("r1"), swipe("r2"), s.hot("net", { label: "Internet: vì sao cần đường dự phòng?", tap: why })];
  return {
    title: "Cắt một router", intro: "Rút một router. Cả nhà mất mạng?", box: s.box, hots,
    layout: s.layout,
    tick(dt) {
      clock -= dt;
      if (clock <= 0) { clock = 1.5; if (s.map.cars.length < 5) send(); }
      s.tick(dt);
    },
    leave: () => s.map.clear(),
    enter() {
      up = { r1: true, r2: true }; solved = false; clock = 0.3; got = 0; via = ""; uturn = false;
      set("r1", true); set("r2", true);
      buttons(); board();
      hots[0].el.classList.add("hint");
    },
    demo: { cut, send, reset },
    get state() { return { up, solved, got, via, uturn, cars: s.map.cars.length, heading: s.map.cars.map((c) => c.next) }; },
  };
}

const OFFER = {
  iaas: { name: "IaaS", label: "IaaS|máy trần", rent: "thuê phần cứng", eg: "máy chủ, ổ lưu; tự cài hết", say: "IaaS: nhận máy trần, tự cài phần mềm." },
  paas: { name: "PaaS", label: "PaaS|bếp sẵn", rent: "thuê nền tảng", eg: "công cụ viết ứng dụng, quản trị CSDL", say: "PaaS: bếp có sẵn, tự nấu ứng dụng." },
  saas: { name: "SaaS", label: "SaaS|món sẵn", rent: "thuê phần mềm", eg: "soạn văn bản, họp trực tuyến", say: "SaaS: món dọn sẵn, mở ra dùng ngay." },
};

export function stCloud(ctx) {
  const { snd, say } = ctx;
  const s = netBase(ctx, {
    nodes: [{ id: "net", kind: "cloud", label: "Đám mây" }, { id: "iaas", kind: "server", label: OFFER.iaas.label }, { id: "paas", kind: "stove", label: OFFER.paas.label },
      { id: "saas", kind: "dish", label: OFFER.saas.label }, { id: "me", kind: "shop", label: "Quán của em" }],
    links: [["net", "iaas"], ["net", "paas"], ["net", "saas"], ["iaas", "me"], ["paas", "me"], ["saas", "me"]],
    pos: { tall: { net: [0.5, 1], iaas: [0, 0.6], paas: [0.5, 0.45], saas: [1, 0.6], me: [0.3, 0] },
      wide: { net: [0.5, 1], iaas: [0.1, 0.55], paas: [0.5, 0.42], saas: [0.9, 0.55], me: [0.28, 0] } },
  });
  /* chồng xu cạnh quán: cao theo mức dùng */
  const stack = new THREE.Group();
  const coins = Array.from({ length: 6 }, (_, i) => {
    const m = built(ctx.mat, (b) => { b.cyl(0, 0, 0, 0.24, 0.24, 0.085, "#ffd23f", { seg: 20, glow: 0.25 }); b.cyl(0, 0.048, 0, 0.14, 0.14, 0.012, "#e0a81e"); });
    m.position.y = i * 0.11;
    stack.add(m);
    return m;
  });
  stack.rotation.x = 0.25;
  ctx.group.add(stack);
  let tried = new Set(), use = 2, busy = false, more = false, less = false, solved = false, last = "";
  const paintCoins = () => coins.forEach((c, i) => (c.visible = i < use));
  function board() {
    if (!last) return s.note("Mở quán: thuê gì?", "chạm một kiểu thuê", "#8a3f00");
    s.note(OFFER[last].name + ": " + OFFER[last].rent, OFFER[last].eg, "#0f6b55");
  }
  function win() {
    if (solved || tried.size < 3 || !more || !less) return;
    solved = true; snd("good"); say("Trả theo mức dùng: linh hoạt, tiết kiệm!"); ctx.done();
  }
  async function rent(k) {
    ctx.hint(false);
    if (busy) return;
    busy = true;
    const alive = ctx.token();
    last = k; tried.add(k); board(); snd("send");
    for (const id of ["iaas", "paas", "saas"]) s.map.badge(id, id === k ? "ok" : "");
    s.map.bump(k);
    say(OFFER[k].say);
    const r = await s.map.send("net", k, { speed: 3.4 });
    if (!alive() || r.cleared) return;
    const r2 = await s.map.send(k, "me", { speed: 3.4 });
    if (!alive() || r2.cleared) return;
    busy = false;
    s.map.bump("me"); s.map.badge("me", "love"); snd("coin");
    win();
  }
  function load(d) {
    ctx.hint(false);
    use = Math.max(1, Math.min(6, use + d * 2));
    if (d > 0) more = true; else less = true;
    paintCoins(); squash(stack, 0.2); snd("coin");
    s.note("Trả theo mức dùng", d > 0 ? "đông khách: tốn thêm xu" : "vắng khách: tốn ít xu", "#8a3f00");
    say(d > 0 ? "Dùng nhiều, trả nhiều. Thuê thêm được ngay." : "Dùng ít, trả ít. Không phải mua máy.");
    win();
  }
  const buttons = () => ctx.actions([
    ...Object.keys(OFFER).map((k) => ({ key: k, text: OFFER[k].name, fn: () => rent(k) })),
    { key: "more", text: "Đông khách", fn: () => load(1) }, { key: "less", text: "Vắng khách", fn: () => load(-1) },
  ]);
  const hots = Object.keys(OFFER).map((k) => s.hot(k, { label: `${OFFER[k].name}: ${OFFER[k].rent}`, tap: () => rent(k) }));
  return {
    title: "Thuê trên mây", intro: "Mở quán, không mua máy. Thuê!", box: s.box, hots,
    layout(t) {
      s.layout(t);
      const [x, y] = s.map.N.get("me").pos;
      stack.position.set(x + 1.15, y - 0.45, 0.6);
    },
    tick: s.tick,
    leave: () => s.map.clear(),
    enter() {
      tried = new Set(); use = 2; busy = false; more = false; less = false; solved = false; last = "";
      for (const id of ["iaas", "paas", "saas", "me"]) s.map.badge(id, "");
      paintCoins(); buttons(); board();
      hots[0].el.classList.add("hint");
    },
    demo: { rent, load },
    get state() { return { tried: [...tried], use, more, less, solved }; },
  };
}

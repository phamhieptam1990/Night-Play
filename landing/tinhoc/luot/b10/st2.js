/* Trạm 3-5: gõ tên miền hỏi DNS; có số IP mới xin được trang; tắt DNS thì chỉ còn gõ số. */
import { panel, round, fit, squash } from "../core/kit-nha-may.js";
import { netBase } from "../core/net-base.js";

/* dải địa chỉ dành riêng cho tài liệu, không phải máy thật */
export const IP = "203.0.113.10";

const NODES = () => [{ id: "me", kind: "pc", label: "Máy em" }, { id: "rt", kind: "router", label: "Router" }, { id: "dns", kind: "book", label: "DNS|danh bạ" },
  { id: "web", kind: "server", label: "Máy chủ web" }];
const LINKS = [["me", "rt"], ["rt", "dns"], ["rt", "web"]];
const POS = { tall: { me: [0.12, 0.04], rt: [0.5, 0.45], dns: [0.05, 0.9], web: [0.95, 0.9] }, wide: { me: [0.04, 0.2], rt: [0.36, 0.5], dns: [0.66, 0.98], web: [0.97, 0.45] } };
const LAND = { land: "#ffe6bf", rim: "#e8ab6a" };

/* tờ trang web đang ghép từng mảng */
function sheet(ctx) {
  const p = panel(1.3, 1.34, null);
  ctx.group.add(p);
  p.draw = (n) => p.redraw((c, W, H) => {
    round(c, 0, 0, W, H, 22, "#1d2a55");
    round(c, 8, 8, W - 16, H - 16, 16, "#ffffff");
    fit(c, n >= 3 ? "✓ Trang đã về" : n ? `Đang về ${n}/3` : "Trang trống", W / 2, H * 0.12, W * 0.86, H * 0.13, "#1d2a55");
    const part = [["#2f7a5a", 0.24, 0.16], ["#ffd65a", 0.44, 0.28], ["#6a9bff", 0.76, 0.16]];
    part.forEach(([col, y, h], i) => {
      if (i < n) round(c, W * 0.08, H * y, W * 0.84, H * h, 10, col);
      else { c.setLineDash([10, 10]); c.lineWidth = 4; c.strokeStyle = "#8a93b8"; c.strokeRect(W * 0.08, H * y, W * 0.84, H * h); c.setLineDash([]); }
    });
    if (n >= 2) fit(c, "Bài giảng", W / 2, H * 0.58, W * 0.7, H * 0.13, "#1d2a55");
  });
  p.place = (s) => {
    const [x, y] = s.world(s.mode === "wide" ? 0.2 : 0.86, s.mode === "wide" ? 0.95 : 0.1);
    p.position.set(x, y, 0.55);
    p.scale.setScalar(s.mode === "tall" ? 1 : 0.82);
  };
  return p;
}

/* thanh địa chỉ cạnh máy em: gõ tới đâu hiện tới đó */
function addressBar(ctx) {
  const p = panel(1.9, 0.54, null);
  ctx.group.add(p);
  p.draw = (str) => p.redraw((c, W, H) => {
    round(c, 0, 0, W, H, H / 2, "#1d2a55");
    round(c, 6, 6, W - 12, H - 12, H / 2, "#ffffff");
    fit(c, str || "gõ ở đây_", W / 2, H / 2 + 2, W * 0.86, H * 0.5, str ? "#1d2a55" : "#5a6385");
  });
  p.place = (s) => {
    const [x, y] = s.world(s.mode === "wide" ? 0.19 : 0.78, s.mode === "wide" ? 0.9 : 0.06);
    p.position.set(x, y, 0.55);
    p.scale.setScalar(s.mode === "tall" ? 1 : 0.85);
  };
  return p;
}

export function stName(ctx) {
  const { snd, say } = ctx, s = netBase(ctx, { nodes: NODES(), links: LINKS, pos: POS, ...LAND }), bar = addressBar(ctx);
  let typed, ip, busy, solved, url;
  const name = () => typed.join("");
  function board() {
    bar.draw(url ? "https://igiaoduc.vn" : ip ? IP : name());
    if (url) return s.note("https://igiaoduc.vn", "URL: địa chỉ đầy đủ của trang", "#35508f");
    if (ip) return s.note(IP, "số IP (ví dụ) của igiaoduc.vn", "#0f6b55");
    s.note(name() || "gõ tên miền...", name() === "igiaoduc.vn" ? "bấm Đi" : "ghép hai mảnh", "#8a3f00");
  }
  function type(part) {
    ctx.hint(false);
    url = false;
    if (busy || ip) return;
    if (part === "igiaoduc" && !typed.length) typed.push(part);
    else if (part === ".vn" && typed.length === 1) typed.push(part);
    else { board(); return say(typed.length ? "Ghép thêm đuôi .vn." : "Tên trước, đuôi .vn sau."); }
    snd("tap"); board();
    say(typed.length === 2 ? "Đủ tên miền rồi. Đi!" : "Thêm đuôi nữa.");
  }
  async function ask() {
    ctx.hint(false);
    url = false;
    if (busy) return;
    if (name() !== "igiaoduc.vn") { board(); return say("Gõ cho đủ tên miền đã."); }
    busy = true; ip = false;
    const alive = ctx.token();
    s.map.badge("dns", ""); s.map.badge("me", "");
    snd("send"); board();
    say("Máy chưa biết số. Hỏi DNS trước!");
    const r = await s.map.send("me", "dns", { text: "tên?" });
    if (!alive() || r.cleared) return;
    s.map.bump("dns"); snd("flip"); s.map.badge("dns", "ok");
    const back = await s.map.send("dns", "me", { text: "IP", color: "#6fd0ff" });
    if (!alive() || back.cleared) return;
    busy = false; ip = true; board(); s.map.badge("me", "love"); snd("good");
    say("DNS lật danh bạ: tên đổi thành số IP.");
    if (!solved) { solved = true; ctx.done(); }
  }
  function peek() { url = !url; snd("tick"); board(); say(url ? "Tên miền nằm trong URL của trang." : "Tên dễ nhớ hơn dãy số."); }
  function clear() { if (busy) return; typed = []; ip = false; url = false; s.map.badge("dns", ""); s.map.badge("me", ""); snd("flip"); board(); say("Gõ lại từ đầu."); }
  const buttons = () => ctx.actions([
    { key: "t1", text: "igiaoduc", fn: () => type("igiaoduc") }, { key: "t2", text: ".vn", fn: () => type(".vn") }, { key: "go", text: "Đi", fn: ask },
    { key: "url", text: "Soi URL", fn: peek }, { key: "clear", text: "Xoá", fn: clear },
  ]);
  const hots = [s.hot("dns", { label: "DNS: hỏi số IP của tên đã gõ", tap: ask })];
  return {
    title: "Gõ tên, hỏi số", intro: "Gõ tên trang. Máy lại hỏi số?", box: s.box, hots,
    layout(t) { s.layout(t); bar.place(s); },
    tick: s.tick,
    leave: () => s.map.clear(),
    enter() {
      typed = []; ip = false; busy = false; solved = false; url = false;
      s.map.badge("dns", ""); s.map.badge("me", "");
      buttons(); board();
    },
    demo: { type, ask, peek, clear },
    get state() { return { typed: name(), ip, url, solved }; },
  };
}

/* xin trang tại địa chỉ IP: một xe đi, ba xe mang ba mảnh về */
async function fetchPage(ctx, s, page, set) {
  const alive = ctx.token();
  set(0);
  const r = await s.map.send("me", "web", { text: "xin", speed: 3.2 });
  if (!alive() || r.cleared || !r.ok) return false;
  s.map.bump("web"); ctx.snd("flip");
  let got = 0;
  const parts = [1, 2, 3].map((k) => new Promise((done) => setTimeout(done, ctx.reduce ? 0 : (k - 1) * 260))
    .then(() => (alive() ? s.map.send("web", "me", { text: String(k), color: "#6fd0ff", speed: 3.4 }) : { cleared: true }))
    .then((b) => { if (alive() && !b.cleared && b.ok) { set(++got); ctx.snd("tick"); squash(page, 0.14); } }));
  await Promise.all(parts);
  return alive() && got === 3;
}

export function stPage(ctx) {
  const { snd, say } = ctx, s = netBase(ctx, { nodes: NODES(), links: LINKS, pos: POS, ...LAND }), page = sheet(ctx);
  let ip, busy, solved, parts;
  const board = () => s.note(ip ? "Đã có số: " + IP : "Chưa có số IP", parts >= 3 ? "trang hiện đủ" : ip ? "giờ xin trang" : "xin trang thử xem", ip ? "#0f6b55" : "#8a1c10");
  const set = (n) => { parts = n; page.draw(n); board(); };
  async function lookup() {
    ctx.hint(false);
    if (busy) return;
    if (ip) return say("Có số rồi. Xin trang thôi.");
    busy = true;
    const alive = ctx.token();
    snd("send");
    const r = await s.map.send("me", "dns", { text: "tên?", speed: 3.2 });
    if (!alive() || r.cleared) return;
    s.map.bump("dns");
    const b = await s.map.send("dns", "me", { text: "IP", color: "#6fd0ff", speed: 3.2 });
    if (!alive() || b.cleared) return;
    busy = false; ip = true; snd("good"); board();
    say("Có số IP rồi. Giờ xin trang!");
  }
  async function ask() {
    ctx.hint(false);
    if (busy) return;
    busy = true;
    const alive = ctx.token();
    s.map.badge("me", ""); s.map.badge("web", "");
    snd("send");
    if (!ip) {
      const r = await s.map.send("me", "rt", { text: "?" });
      if (!alive() || r.cleared) return;
      s.map.badge("rt", "ask"); snd("lock");
      say("Chưa có số, router không biết gửi đâu.");
      await s.map.send("rt", "me", { text: "↩" });
      if (!alive()) return;
      busy = false;
      return;
    }
    s.map.badge("rt", "");
    const ok = await fetchPage(ctx, s, page, set);
    if (!alive()) return;
    busy = false;
    if (!ok) return;
    s.map.badge("web", "ok"); snd("good");
    say("Máy chủ gửi trang về từng mảng.");
    if (!solved) { solved = true; ctx.done(); }
  }
  function forget() { if (busy) return; ip = false; set(0); s.map.badge("web", ""); snd("flip"); say("Quên số rồi. Lại hỏi DNS."); }
  const buttons = () => ctx.actions([{ key: "dns", text: "Hỏi DNS", fn: lookup }, { key: "web", text: "Xin trang", fn: ask }, { key: "clear", text: "Quên số", fn: forget }]);
  const hots = [s.hot("web", { label: "Máy chủ web: xin trang", tap: ask }), s.hot("dns", { label: "DNS: hỏi số IP", tap: lookup })];
  return {
    title: "Có số mới xin trang", intro: "Xin trang web từ máy chủ nào!", box: s.box, hots,
    layout(t) { s.layout(t); page.place(s); },
    tick: s.tick,
    leave: () => s.map.clear(),
    enter() {
      ip = false; busy = false; solved = false;
      for (const k of ["me", "rt", "web"]) s.map.badge(k, "");
      set(0); buttons();
      hots[0].el.classList.add("hint");
    },
    demo: { lookup, ask, forget },
    get state() { return { ip, parts, busy, solved }; },
  };
}

export function stNoDns(ctx) {
  const { snd, say } = ctx, s = netBase(ctx, { nodes: NODES(), links: LINKS, pos: POS, ...LAND }), page = sheet(ctx);
  let on, busy, seen, solved, parts, last;
  function board() {
    if (on) return s.note("DNS đang bật", "thử tắt đi xem", "#35508f");
    if (last === "name") return s.note("Gõ tên: kẹt", "không ai đổi tên ra số", "#b3261e");
    if (last === "ip") return s.note("Gõ số: vẫn tới", "máy chủ vẫn chạy", "#0f6b55");
    s.note("DNS đã TẮT", "gõ tên hay gõ số?", "#8a1c10");
  }
  const set = (n) => { parts = n; page.draw(n); };
  function power() {
    ctx.hint(false);
    if (busy) return;
    on = !on; last = "";
    s.map.power("dns", on, { quiet: true });
    s.map.badge("dns", on ? "" : "no");
    s.map.relabel("dns", on ? "DNS|danh bạ" : "DNS|TẮT");
    set(0); snd(on ? "tap" : "lock"); buttons(); board();
    say(on ? "Danh bạ mở lại." : "Danh bạ đóng cửa. Giờ sao?");
  }
  async function go(how) {
    ctx.hint(false);
    if (busy) return;
    busy = true;
    const alive = ctx.token();
    s.map.badge("me", ""); set(0); snd("send");
    if (how === "name") {
      const first = await s.map.send("me", on ? "dns" : "rt", { text: "tên?", speed: 3 });
      if (!alive() || first.cleared) return;
      if (!on) {
        s.map.badge("rt", "ask"); snd("lock"); last = "name"; seen.add("name"); board();
        say("Không hỏi được DNS: tên chưa ra số.");
        await s.map.send("rt", "me", { text: "↩" });
        if (!alive()) return;
        s.map.badge("rt", ""); s.map.badge("me", "no");
      } else {
        const b = await s.map.send("dns", "me", { text: "IP", color: "#6fd0ff", speed: 3 });
        if (!alive() || b.cleared || !(await fetchPage(ctx, s, page, set))) return;
        say("Có DNS: gõ tên là tới.");
      }
    } else {
      if (!(await fetchPage(ctx, s, page, set))) return;
      snd("good"); last = "ip"; if (!on) seen.add("ip"); board(); s.map.badge("me", "love");
      say(on ? "Gõ thẳng số cũng tới." : "Không cần DNS: số IP vẫn dẫn tới!");
    }
    busy = false;
    if (!solved && seen.has("name") && seen.has("ip")) { solved = true; ctx.done(); say("DNS chỉ đổi tên thành số IP."); }
  }
  const buttons = () => ctx.actions([
    { key: "power", text: on ? "Tắt DNS" : "Bật DNS", fn: power }, { key: "name", text: "Gõ tên", fn: () => go("name") }, { key: "ip", text: "Gõ số IP", fn: () => go("ip") },
  ]);
  const hots = [s.hot("dns", { label: "DNS: tắt hoặc bật", tap: power })];
  return {
    title: "Tắt DNS", intro: "Danh bạ tắt đèn. Còn lên mạng được?", box: s.box, hots,
    layout(t) { s.layout(t); page.place(s); },
    tick: s.tick,
    leave: () => s.map.clear(),
    enter() {
      on = true; busy = false; seen = new Set(); solved = false; last = "";
      s.map.power("dns", true); s.map.relabel("dns", "DNS|danh bạ");
      for (const k of ["me", "rt", "dns"]) s.map.badge(k, "");
      set(0); buttons(); board();
      hots[0].el.classList.add("hint");
    },
    demo: { power, go },
    get state() { return { on, parts, busy, seen: [...seen], solved }; },
  };
}

/* Trạm 1-2: lắp linh kiện, giữ nút nguồn và chọn hệ điều hành. */
import { rig, draggable, holdable, glide } from "./kit.js";
import { PART, power } from "./props.js";
import { back, off, pick, os } from "./draw.js";
import { tween } from "../core/kit-nha-may.js";

const DOES = { pin: "Pin cấp điện cho cả máy.", cam: "Camera để chụp ảnh, quay phim.", loa: "Loa phát ra âm thanh.", sim: "SIM nối mạng di động." };
const NAME = { pin: "Pin", cam: "Camera", loa: "Loa", sim: "SIM" };

export function station1(ctx) {
  const { snd, say } = ctx, s = rig(ctx, { props: 4 });
  let got = {}, solved = false;
  const paint = () => {
    const n = Object.keys(got).length;
    s.ph.show((c, W, H) => back(c, W, H, { got }));
    s.note(n === 4 ? "Máy sống lại!" : "0 byte trống", n === 4 ? "đủ bốn linh kiện" : `đã lắp ${n}/4 món`, n === 4 ? "#0f6b55" : "#8a3f00");
  };
  const items = Object.keys(PART).map((id) => {
    const obj = PART[id](ctx.mat);
    ctx.group.add(obj);
    const d = draggable(ctx, s, obj, { key: id, label: `${NAME[id]}: kéo vào máy, hoặc chạm để lắp`, h: 1.15, tap: () => put(id), drop: () => put(id) });
    return { id, obj, d };
  });
  function put(id) {
    const it = items.find((x) => x.id === id);
    if (got[id]) return;
    ctx.hint(false);
    got[id] = true;
    it.d.hot.el.hidden = true;
    const [fx, fy] = { cam: [0.27, 0.3], loa: [0.73, 0.3], pin: [0.3, 0.68], sim: [0.73, 0.68] }[id];
    glide(it.obj, s.at(fx, fy), 260).then(() => { it.obj.visible = false; s.ph.pop(); paint(); });
    snd(id === "loa" ? "coin" : "lock");
    say(got.pin ? DOES[id] : `${NAME[id]} vào chỗ. Mà chưa có điện...`);
    if (!solved && Object.keys(got).length === 4) { solved = true; snd("good"); say("Đủ bốn món: mỗi linh kiện một việc!"); ctx.done(); }
  }
  return {
    title: "Lắp máy", intro: "Máy đầy, 0 byte trống! Mở nắp ra xem.", box: s.box, hots: [],
    layout(t) { s.layout(t); items.forEach((it, i) => it.d.home(s.slot(i, 4), -0.12)); },
    enter() {
      got = {}; solved = false;
      items.forEach((it, i) => { it.obj.visible = true; it.d.hot.el.hidden = false; it.d.home(s.slot(i, 4), -0.12); });
      items[0].d.hot.el.classList.add("hint");
      paint();
      ctx.actions([]);
    },
    demo: { put },
    get state() { return { got: Object.keys(got), solved }; },
  };
}

export function station2(ctx) {
  const { snd, say } = ctx, s = rig(ctx, { props: 1 });
  const btn = power(ctx.mat);
  ctx.group.add(btn);
  let name = "", view = "off", seen = new Set(), solved = false, live = 0, charge = 0;
  const paint = () => {
    s.ph.show((c, W, H) => (view === "off" || view === "boot" ? off(c, W, H, { p: charge, boot: view === "boot" }) : view === "pick" ? pick(c, W, H) : os(c, W, H, { name, view })));
    if (view === "off") s.note("Nút nguồn (nút khoá)", "giữ để bật máy");
    else if (view === "boot") s.note("Hệ điều hành", "đang thức dậy");
    else if (view === "pick") s.note("Chọn hệ điều hành", "iOS hay Android?");
    else s.note(name, "hệ điều hành chạy ứng dụng", "#0f6b55");
  };
  const press = (k) => tween(140, (t) => (btn.userData.cap.position.z = -0.1 * t * k));
  async function boot() {
    ctx.hint(false);
    if (view === "lock") { view = "home"; snd("tap"); paint(); return say("Mở khoá: về lại màn hình chính."); }
    if (view !== "off") return lock();
    const ok = ctx.token(), me = ++live;
    view = "boot"; snd("send"); paint(); say("Đang khởi động...");
    await tween(900, () => {});
    if (!ok() || me !== live) return;
    view = "pick"; buttons(); paint(); say("Chọn hệ cho máy này.");
  }
  function lock() {
    if (view === "off" || view === "boot" || view === "pick") return say("Giữ lâu hơn một chút.");
    view = view === "lock" ? "home" : "lock";
    snd("lock"); paint();
    say(view === "lock" ? "Bấm nhanh: khoá, tắt màn hình." : "Mở khoá rồi.");
  }
  const pow = ctx.hot({ label: "Nút nguồn: giữ để bật, bấm nhanh để khoá", key: "power", at: [0, 0, 0], w: 1.25, h: 1.25 });
  holdable(pow, {
    long: () => { charge = 0; press(0); boot(); },
    short: () => { press(0); lock(); },
    start: () => { press(1); if (view === "off") { charge = 0.5; paint(); } },
    cancel: () => { press(0); if (view === "off") { charge = 0; paint(); } },
  });
  const hot = ctx.hot({ label: "Màn hình máy", key: "lcd", at: [0, 3, 0.3], w: 2.4, h: 1.6, tap: tapScreen });
  function tapScreen() {
    if (view === "home") return nav("open");
    if (view === "off") return say("Máy tắt. Giữ nút nguồn đỏ.");
    if (view === "lock") return boot();
  }
  function choose(n) {
    ctx.hint(false);
    name = n; view = "home"; snd("good"); s.ph.pop(); buttons(); paint();
    say(n === "iOS" ? "iOS: Apple. Lùi, tổng quan bằng vuốt." : "Android: có nút Quay lại, Tổng quan.");
    check();
  }
  function nav(k) {
    ctx.hint(false);
    if (view === "lock") view = "home";
    if (k === "open") { view = "app"; say("Hệ điều hành mở ứng dụng Lịch."); }
    else if (k === "back") {
      if (view === "home") return say("Đang ở màn chính rồi. Mở app trước.");
      view = "home"; seen.add("back"); say("Quay lại: về màn trước đó.");
    } else { view = "recent"; seen.add("recent"); say("Tổng quan: các app đang mở."); }
    snd("flip"); s.ph.pop(); paint(); check();
  }
  function check() {
    if (solved || !name || seen.size < 2) return;
    solved = true; snd("good"); say("Hệ điều hành điều khiển máy, chạy app!"); ctx.done();
  }
  function buttons() {
    if (view === "off" || view === "boot") return ctx.actions([]);
    if (view === "pick") return ctx.actions([{ key: "ios", text: "iOS", fn: () => choose("iOS") }, { key: "android", text: "Android", fn: () => choose("Android") }]);
    ctx.actions([
      { key: "open", text: "Mở app", fn: () => nav("open") }, { key: "back", text: "Quay lại", fn: () => nav("back") },
      { key: "recent", text: "Tổng quan", fn: () => nav("recent") },
      { key: "swap", text: "Đổi hệ", fn: () => { view = "pick"; buttons(); paint(); say("Chọn lại hệ điều hành."); } },
    ]);
  }
  return {
    title: "Bật máy", intro: "Giữ nút đỏ để đánh thức máy.", box: s.box, hots: [],
    layout(t) {
      s.layout(t);
      const p = s.slot(0, 1);
      btn.position.set(p[0], p[1] + 0.1, p[2]);
      pow.at.splice(0, 3, p[0], p[1] + 0.1, p[2]);
      s.put(hot, 0.5, 0.45, 0.8, 0.5);
    },
    enter() {
      name = ""; view = "off"; seen = new Set(); solved = false; charge = 0; live++;
      buttons(); paint();
      pow.el.classList.add("hint");
    },
    demo: { boot, choose, nav, lock },
    get state() { return { name, view, seen: [...seen], solved }; },
  };
}

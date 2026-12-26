/* Trạm 5-6: sao lưu lên đám mây rồi làm rơi máy; xếp màn hình chính theo ba nhóm. */
import { rig, draggable, glide } from "./kit.js";
import { tile } from "./props.js";
import { gallery, CELL, screen, BINS, BINY, WALL, icon, APP_NAME } from "./draw.js";
import { tween, squash, round } from "../core/kit-nha-may.js";
import { realPhone } from "./st2.js";

export function station5(ctx) {
  const { snd, say } = ctx, s = rig(ctx, { h: 4.5 });
  let sel = [], up = [], mode = "pick", solved = false, on = false, y0 = 0;
  const cells = [0, 1, 2, 3, 4, 5].map((i) => {
    const h = ctx.hot({
      label: `Ảnh ${i + 1}: chọn, rồi vuốt lên mây`, key: "pic" + i, at: [0, 0, 0], w: 0.9, h: 0.9, tap: () => toggle(i),
      drag() {},
      drop(e, cancel) { if (!cancel && y0 - e.clientY > 50) { if (!sel.includes(i)) sel.push(i); push(); } },
    });
    h.el.addEventListener("pointerdown", (e) => (y0 = e.clientY));
    return h;
  });
  const paint = () => {
    s.ph.show((c, W, H) => gallery(c, W, H, { sel, up, mode }));
    if (mode === "broken") s.note("Máy hỏng", "ảnh trong máy đi theo", "#8a1c10");
    else if (mode === "new") s.note("Sao lưu", up.length ? `${up.length} ảnh còn nguyên` : "chưa đẩy ảnh nào", up.length ? "#0f6b55" : "#8a1c10");
    else s.note("Trên mây: " + up.length + " ảnh", mode === "login" ? "đăng nhập để lấy về" : "sao lưu = thêm một bản", "#8a3f00");
    cells.forEach((h) => (h.el.hidden = !on || mode !== "pick"));
  };
  function toggle(i) {
    ctx.hint(false);
    sel = sel.includes(i) ? sel.filter((k) => k !== i) : [...sel, i];
    snd("tick"); paint();
    say(sel.length ? `Chọn ${sel.length} ảnh. Vuốt lên mây!` : "Bỏ chọn rồi.");
  }
  function push() {
    ctx.hint(false);
    const fresh = sel.filter((i) => !up.includes(i));
    if (!fresh.length) return say(sel.length ? "Mấy ảnh này trên mây rồi." : "Chọn ảnh trước đã.");
    up = [...up, ...fresh]; sel = []; snd("send"); squash(s.ph.group, 0.08); paint();
    say(`Đẩy ${fresh.length} ảnh lên đám mây.`);
  }
  async function fall() {
    if (mode !== "pick") return;
    ctx.hint(false);
    const ok = ctx.token(), g = s.ph.group, y = g.position.y;
    mode = "falling"; buttons(); cells.forEach((h) => (h.el.hidden = true));
    say("Ối! Tuột tay!");
    await tween(460, (k) => { g.rotation.z = -0.5 * k; g.position.y = y - 1.1 * k; });
    if (!ok()) return;
    mode = "broken"; snd("lock"); paint();
    await tween(360, (k) => { g.rotation.z = -0.5 + 0.34 * k; g.position.y = y - 1.1 + 0.8 * k; });
    if (!ok()) return;
    buttons(); say("Máy vỡ rồi. Ảnh có mất hết?");
  }
  function fresh() {
    const g = s.ph.group;
    g.rotation.z = 0; s.layout(ctx.tall);
    mode = "login"; snd("flip"); squash(g, 0.1); buttons(); paint(); say("Máy mới tinh. Đăng nhập tài khoản.");
  }
  function login() {
    mode = "new"; snd("send"); s.ph.pop(); buttons(); paint();
    if (!up.length) return say("Chưa sao lưu nên mất ảnh. Làm lại nhé.");
    snd("good"); say("Ảnh đã đẩy lên mây vẫn còn!");
    if (!solved) { solved = true; ctx.done(); }
  }
  function again() {
    sel = []; up = []; mode = "pick"; snd("flip"); buttons(); paint(); say("Ảnh về lại. Chọn rồi đẩy lên mây.");
  }
  function buttons() {
    ctx.actions(mode === "pick" ? [{ key: "push", text: "Đẩy lên mây", fn: push }, { key: "fall", text: "Làm rơi máy", fn: fall }]
      : mode === "broken" ? [{ key: "fresh", text: "Máy mới", fn: fresh }]
        : mode === "login" ? [{ key: "login", text: "Đăng nhập", fn: login }]
          : mode === "new" ? [{ key: "again", text: "Thử lại", fn: again }] : []);
  }
  return {
    title: "Lên mây", intro: "Máy chật ảnh. Gửi lên mây trước!", box: s.box, hots: cells,
    layout(t) {
      ctx.tall = t;
      s.layout(t); s.ph.group.rotation.z = 0;
      cells.forEach((h, i) => s.put(h, CELL(i)[0], CELL(i)[1], 0.26, 0.2));
    },
    leave() { on = false; },
    enter() {
      on = true; sel = []; up = []; mode = "pick"; solved = false; s.ph.group.rotation.z = 0; buttons(); paint();
      cells[0].el.classList.add("hint");
    },
    demo: { toggle, push, fall, fresh, login, again },
    get state() { return { sel: [...sel], up: [...up], mode, solved }; },
  };
}

const QUEUE = ["cam", "zoom", "od", "clock", "meet", "gd"];
const HOME_OF = { cam: "cs", clock: "cs", zoom: "ht", meet: "ht", od: "dm", gd: "dm" };
const WHY = { cs: "có sẵn trong máy", ht: "để học trực tuyến", dm: "để lưu trên đám mây" };

export function station6(ctx) {
  const { snd, say } = ctx, s = rig(ctx, { h: 4.5, props: 1 });
  const dare = /^w-([012])$/.exec(ctx.dare || "");
  const card = tile();
  ctx.group.add(card);
  let placed = {}, wall = 0, solved = false, on = false;
  const now = () => QUEUE.find((a) => !placed[a]) || "";
  const chip = draggable(ctx, s, card, {
    key: "app", label: "Ứng dụng đang cầm: kéo vào đúng nhóm", w: 1.2, h: 1.2,
    tap: () => say(`${APP_NAME(now())}: chạm một nhóm trên máy.`),
    drop: (x, y) => drop(BINS.reduce((best, b, i) => (Math.abs(s.at(0, BINY(i))[1] - y) < Math.abs(s.at(0, BINY(best))[1] - y) ? i : best), 0)),
  });
  const zones = BINS.map(([id, name], i) => ctx.hot({ label: "Nhóm " + name, key: "z-" + id, at: [0, 0, 0], w: 3, h: 1, tap: () => drop(i) }));
  const paint = () => {
    const a = now();
    s.ph.show((c, W, H) => screen(c, W, H, { placed, wall, now: a }));
    s.note(a ? "Ba nhóm ứng dụng" : "Màn hình gọn gàng", a ? `còn ${QUEUE.length - Object.keys(placed).length} app` : "của riêng em", a ? "#8a3f00" : "#0f6b55");
    card.visible = !!a;
    chip.hot.el.hidden = !on || !a;
    if (!a) return;
    card.userData.face.redraw((c, W, H) => { round(c, 0, 0, W, H, W * 0.22, "#fff"); icon(c, a, W / 2, H * 0.4, W * 0.56); });
    squash(card, 0.15);
  };
  function drop(i) {
    ctx.hint(false);
    const a = now(), [bin, name] = BINS[i];
    if (!a) return say("Đủ sáu app rồi. Đổi nền cho chất đi!");
    if (HOME_OF[a] !== bin) {
      chip.back(); snd("flip");
      return say(`${APP_NAME(a)} ${WHY[HOME_OF[a]]}, chưa hợp ${name}.`);
    }
    placed[a] = bin; snd("tap"); s.ph.pop(); chip.back(); paint();
    say(`${APP_NAME(a)}: ${WHY[bin]}.`);
    if (!now()) {
      buttons(); snd("good");
      say(dare ? "Xếp gọn hết rồi!" : "Gọn rồi! Gửi bạn xem.");
      if (!solved) { solved = true; ctx.done(); }
    }
  }
  function paintWall() { wall = (wall + 1) % WALL.length; snd("flip"); s.ph.pop(); paint(); say(`Nền ${WALL[wall][1]}.`); }
  function again() { placed = {}; snd("flip"); chip.back(); buttons(); paint(); say("Xếp lại từ đầu."); }
  function buttons() {
    ctx.actions(now() ? [{ key: "real", text: "Thử máy thật", fn: realPhone }] : [
      { key: "wall", text: "Đổi nền", fn: paintWall }, { key: "photo", text: "Ảnh 9:16", fn: () => ctx.share?.go("photo") },
      { key: "dare", text: "Đố bạn", fn: () => ctx.share?.go("dare") }, { key: "again", text: "Xếp lại", fn: again },
    ]);
  }
  return {
    title: "Màn hình của tớ", intro: dare ? "Bạn gửi thử thách: xếp gọn 6 app!" : "Xếp 6 app vào ba nhóm nhé.", box: s.box, hots: zones,
    layout(t) {
      s.layout(t);
      chip.home(s.slot(0, 1));
      zones.forEach((z, i) => s.put(z, 0.5, BINY(i), 0.9, 0.22));
    },
    leave() { on = false; },
    enter() {
      on = true; placed = {}; wall = dare ? +dare[1] : 0; solved = false; buttons(); chip.home(s.slot(0, 1)); paint();
      chip.hot.el.classList.add("hint");
    },
    demo: { drop, paintWall, again },
    get state() { return { placed: { ...placed }, now: now(), wall, solved }; },
    get info() { return { placed, wall }; },
  };
}

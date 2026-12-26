/* Trạm 3-4: chụp mèo bằng app có sẵn, đi theo cây thư mục tìm ảnh. */
import { rig, glide } from "./kit.js";
import { cat } from "./props.js";
import { camera, files, TREE, ROW } from "./draw.js";
import { squash, tween } from "../core/kit-nha-may.js";
import { openSheet } from "../core/sheet.js";
import { el } from "../core/ui.js";

export function station3(ctx) {
  const { snd, say } = ctx, s = rig(ctx, { props: 1 });
  const pet = cat(ctx.mat);
  ctx.group.add(pet);
  let mode = "home", pose = 0, n = 0, shared = false, solved = false;
  const paint = () => {
    s.ph.show((c, W, H) => camera(c, W, H, { mode, pose, n, shared }));
    s.note("Máy ảnh: app có sẵn", n ? `đã chụp ${n} ảnh` : "không cần cài thêm", n ? "#0f6b55" : "#8a3f00");
  };
  function open() {
    ctx.hint(false);
    mode = "view"; snd("tap"); s.ph.pop(); buttons(); paint();
    say("Mèo vào khung rồi. Chụp đi!");
  }
  function shoot() {
    ctx.hint(false);
    if (mode !== "view") return open();
    n++; mode = "shot"; shared = false; snd("lock"); snd("send");
    squash(s.ph.group, 0.1); buttons(); paint();
    say("Tách! Ảnh bay vào đâu đó rồi.");
    if (!solved) { solved = true; ctx.done(); }
  }
  function see() {
    if (!n) return say("Chưa có ảnh. Chụp một tấm đã.");
    mode = "pic"; snd("flip"); buttons(); paint(); say("Xem ảnh: tệp mới nhất đây.");
  }
  function drop() {
    if (!n) return say("Không còn gì để xoá.");
    n--; mode = n ? "pic" : "home"; shared = false; snd("lock"); buttons(); paint(); say("Đã xoá một ảnh thử.");
  }
  function share() {
    if (!n) return say("Chụp đã rồi mới gửi được.");
    mode = "pic"; shared = true; snd("send"); s.ph.pop(); buttons(); paint(); say("Chia sẻ: ảnh đi sang máy bạn.");
  }
  function pose2() {
    pose++; snd("coin"); squash(pet, 0.25); if (mode === "view") paint(); say("Meo! Đổi dáng.");
  }
  function buttons() {
    ctx.actions(mode === "home" ? [{ key: "open", text: "Mở Máy ảnh", fn: open }]
      : mode === "view" ? [{ key: "shoot", text: "Chụp", fn: shoot }, { key: "pet", text: "Gọi mèo", fn: pose2 }]
        : [{ key: "again", text: "Chụp nữa", fn: open }, { key: "see", text: "Xem", fn: see }, { key: "del", text: "Xoá", fn: drop }, { key: "give", text: "Chia sẻ", fn: share }]);
  }
  const icon = ctx.hot({ label: "Màn hình: mở Máy ảnh và chụp", key: "screen", at: [0, 3, 0.3], w: 1.4, h: 1.4, tap: () => (mode === "view" ? shoot() : open()) });
  const meo = ctx.hot({ label: "Chú mèo: chạm để đổi dáng", key: "cat", at: [0, 1, 1], w: 1.1, h: 1.2, tap: pose2 });
  const place = () => {
    const p = s.slot(0, 1);
    pet.position.set(p[0], p[1] - 0.25, p[2]);
    meo.at.splice(0, 3, p[0], p[1] + 0.05, p[2]);
    if (mode === "home") s.put(icon, 0.3, 0.32, 0.34, 0.24);
    else if (mode === "view") s.put(icon, 0.5, 0.87, 0.34, 0.2);
    else s.put(icon, 0.5, 0.44, 0.7, 0.45);
  };
  return {
    title: "Chụp mèo", intro: "Mèo tạo dáng kìa. Chụp thế nào?", box: s.box, hots: [icon, meo],
    layout(t) { s.layout(t); place(); },
    tick: (dt, t) => { if (!ctx.reduce) pet.rotation.z = Math.sin(t * 1.6) * 0.05; place(); },
    enter() {
      mode = "home"; pose = 0; n = 0; shared = false; solved = false;
      buttons(); paint();
      icon.el.classList.add("hint");
    },
    demo: { open, shoot, see, drop, share },
    get state() { return { mode, n, shared, solved }; },
  };
}

function realPhone() {
  openSheet("Thử trên máy thật", (body) => {
    body.append(el("p", { text: "Không chấm điểm. Làm với ảnh của chính em:" }),
      el("ol", { class: "todo" }, ["Mở Máy ảnh, chụp một tấm.", "Mở ứng dụng Tệp (quản lí tệp).",
        "Vào Bộ nhớ trong, rồi DCIM, rồi Camera.", "Chạm giữ để chọn ảnh, chia sẻ lên đám mây."].map((t) => el("li", { text: t }))),
      el("p", { class: "hint", text: "Mỗi máy đặt tên hơi khác. iPhone xem ảnh trong app Ảnh, app Tệp không hiện thư mục DCIM." }));
  });
}

export function station4(ctx) {
  const { snd, say } = ctx, s = rig(ctx, { h: 4.5 });
  let path = ["root"], solved = false;
  const rows = [0, 1, 2].map((i) => ctx.hot({ label: "Mục " + (i + 1), key: "row" + i, at: [0, 0, 0], w: 3, h: 0.8, tap: () => open(i) }));
  const paint = () => {
    const here = path.at(-1);
    s.ph.show((c, W, H) => files(c, W, H, { path }));
    const trail = path.map((k) => (k === "root" ? "Gốc" : TREE[k][0])).join(" › ");
    s.note(here === "photo" ? "Đường tới ảnh" : "Cây thư mục", here === "root" ? "bắt đầu từ thư mục gốc" : trail, here === "photo" ? "#0f6b55" : "#8a3f00");
    const list = TREE[here][1];
    rows.forEach((r, i) => {
      r.off = !list[i];
      r.el.hidden = r.off || !on;
      if (list[i]) r.el.setAttribute("aria-label", list[i][1]);
    });
  };
  let on = false;
  function open(i) {
    const item = TREE[path.at(-1)][1][i];
    if (!item) return;
    ctx.hint(false);
    const [k, label] = item;
    if (k === "f") { snd("tick"); return say(`${label}: không phải ảnh mèo.`); }
    path.push(k); snd("flip"); s.ph.pop(); paint();
    say({ dcim: "DCIM: nhà của ảnh và video chụp.", camera: "Camera: ảnh máy em tự chụp.", photo: "Gốc, DCIM, Camera: thấy ảnh mèo!",
      down: "Download: đồ tải về. Lùi lại nhé.",
      music: "Music: toàn nhạc. Lùi lại nhé.", shots: "Screenshots: ảnh chụp màn hình." }[k]);
    if (k === "photo" && !solved) { solved = true; snd("good"); ctx.done(); }
  }
  function up() {
    if (path.length < 2) return say("Đây là thư mục gốc, trên cùng rồi.");
    path.pop(); snd("flip"); paint(); say("Lùi lên một tầng.");
  }
  return {
    title: "Đi tìm ảnh", intro: "Ảnh mèo đâu? Mở từng thư mục.", box: s.box, hots: rows,
    layout(t) { s.layout(t); rows.forEach((r, i) => s.put(r, 0.5, ROW(i), 0.88, 0.17)); },
    leave() { on = false; },
    enter() {
      on = true; path = ["root"]; solved = false; paint();
      rows[0].el.classList.add("hint");
      ctx.actions([{ key: "up", text: "Lùi lại", fn: up }, { key: "real", text: "Thử máy thật", fn: realPhone }]);
    },
    demo: { open, up },
    get state() { return { path: [...path], solved }; },
  };
}
export { realPhone };

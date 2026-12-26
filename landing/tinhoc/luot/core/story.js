/* Khung chuyện trên chiếc điện thoại giả: tin nhắn hiện dần, chọn thì hậu quả xảy ra ngay, tua lại thoải mái. Kiểu: story.css.
   Trang cần sẵn #phone > #feed + #replies, #who, #appn, #side > #tag và #cap (xem docs/TINHOC-CORE-KIT.md). */
import { $, el, say } from "./ui.js";
import { sfx, buzz } from "./sound.js";

export const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const wait = (ms) => new Promise((r) => setTimeout(r, reduce ? 0 : ms));

function bubble(m) {
  if (m.from === "files") return el("ul", { class: "files m sys" }, m.list.map((f) => el("li", { text: f })));
  if (["app", "wifi", "profile"].includes(m.from)) {
    return el("div", { class: `m big-m ${m.from}` }, [el("b", { text: m.name }), el("span", { text: m.text })]);
  }
  const d = el("div", { class: "m " + m.from });
  if (m.name) d.append(el("small", { text: m.name }));
  if (m.link) d.append(el("span", { class: "lnk", text: m.link }));
  else if (m.file) d.append(el("span", { class: "att", text: m.file }));
  else if (m.dots) d.append(el("span", { class: "typed", "aria-label": "Mật khẩu bị che" }), el("span", { text: m.dots }));
  else d.append(m.text);
  return d;
}

/* scenes: [{ title, app, who, vig, intro, msgs, choices, final? }]; lựa chọn { label, k: "bad"|"good"|"more", cap, add, vig?, tag?, art?, next?, stay? }.
   draw(vig, state, variant): vẽ và phát tiếng cho cảnh. ping(tinCủaEm). solved(i): chọn đúng. intro(i, sc): câu dẫn.
   extras(i): [{ label, key, fn }] thêm cạnh nút tua lại. final(sc): cảnh cuối tự dựng vào feed/replies. */
export function createStory({ scenes, draw, ping = () => {}, solved = () => {}, intro = (i, sc) => sc.intro, extras = () => [], final }) {
  const phone = $("#phone"), feed = $("#feed"), replies = $("#replies"), side = $("#side"), tag = $("#tag");
  let cur = 0, job = 0;

  async function push(m, me) {
    const d = bubble(m);
    feed.append(d);
    ping(m.from === "me");
    feed.scrollTop = feed.scrollHeight;
    const t = d.querySelector(".typed");
    /* "gõ" mật khẩu giả: chỉ là chấm tròn, không có ô nhập nào */
    for (let k = 1; t && k <= 8 && me === job; k++) {
      t.textContent = "•".repeat(k);
      sfx.tick();
      await wait(90);
    }
  }
  function picture(kind, state, label, variant = "") {
    draw(kind, state, variant);
    side.classList.toggle("live", state !== "idle");
    document.body.classList.toggle("live", state !== "idle");
    tag.hidden = !label;
    tag.textContent = label || "";
  }
  /* có chuyện thì máy thu gọn: chỉ giữ những tin còn hiện TRỌN, tin cũ vẫn đọc được bằng trình đọc màn hình */
  function trim() {
    const kids = [...feed.children];
    kids.forEach((k) => k.classList.remove("sr"));
    document.body.classList.remove("tight");
    const last = document.body.classList.contains("final"), live = document.body.classList.contains("live") && !last;
    for (let i = 0; live && i < kids.length - 1 && feed.scrollHeight > feed.clientHeight + 1; i++) kids[i].classList.add("sr");
    /* đang chờ chọn mà không đủ chỗ (chữ to, máy thấp): máy lấn hết chỗ của cảnh, khỏi cắt ngang dòng nào */
    if (!live && !last && feed.scrollHeight > feed.clientHeight + 2) document.body.classList.add("tight");
    if (!last) feed.scrollTop = live ? feed.scrollHeight : 0;
    fade();
  }
  function fade() { feed.classList.toggle("over", feed.scrollHeight - feed.scrollTop - feed.clientHeight > 4); }
  feed.addEventListener("scroll", fade, { passive: true });
  addEventListener("resize", () => requestAnimationFrame(trim));

  function reply(label, fn, cls, key) {
    return el("button", { type: "button", class: cls || "", "data-k": key, text: label, on: { click: fn } });
  }
  function options(list) {
    replies.textContent = "";
    list.forEach((c, n) => replies.append(reply(c.label, () => choose(c, list), "", "c" + n)));
  }
  async function choose(c, list) {
    const me = ++job, sc = scenes[cur], i = cur, held = replies.contains(document.activeElement);
    replies.textContent = "";
    phone.classList.remove("hit", "bad", "good");
    sfx.clack(1);
    for (const m of c.add) {
      await push(m, me);
      await wait(420);
      if (me !== job) return;
    }
    const state = c.vig || (c.k === "more" ? "idle" : c.k);
    picture(sc.vig, state, c.tag, c.art);
    say(c.cap);
    if (c.k === "bad") {
      phone.classList.add("hit", "bad");
      buzz(20);
    } else if (c.k === "good") {
      phone.classList.add("good");
      solved(i);
    }
    if (c.next) options(c.next);
    else if (c.stay) options(list);
    if (!c.stay) {
      replies.append(reply("Tua lại, chọn khác", rewind, "back", "back"));
      for (const x of extras(i)) replies.append(reply(x.label, x.fn, "back", x.key));
    }
    if (held) replies.querySelector("button")?.focus({ preventScroll: true });
    trim();
  }
  function rewind() {
    sfx.swoosh();
    const held = replies.contains(document.activeElement);
    set(cur);
    feed.classList.add("rewind");
    if (held) replies.querySelector("button")?.focus({ preventScroll: true });
  }
  function set(i) {
    const me = ++job, sc = scenes[i];
    cur = i;
    phone.classList.remove("hit", "bad", "good");
    feed.classList.remove("rewind");
    feed.textContent = "";
    $("#who").textContent = sc.who;
    $("#appn").textContent = sc.app;
    document.body.classList.toggle("final", !!sc.final);
    if (sc.final) return final(sc);
    say(intro(i, sc));
    picture(sc.vig, "idle", "");
    sc.msgs.forEach((m) => push(m, me));
    options(sc.choices);
    trim();
  }
  /* máy trượt lên khi sang cảnh mới */
  function enter() {
    if (!reduce) phone.animate([{ transform: "translateY(40px) rotateX(14deg)", opacity: 0.2 }, {}], { duration: 420, easing: "cubic-bezier(.2,.9,.3,1)" });
  }
  /* vuốt ngay trên máy cũng lật cảnh, trừ khi đang cuộn nội dung. Dùng sự kiện chạm: vùng pan-y vẫn báo đủ (pointer thì bị huỷ) */
  function swipe({ up, down, sideways }) {
    let from = null;
    phone.addEventListener("touchstart", (e) => {
      const box = e.target.closest("#feed, #replies"), t = e.changedTouches[0];
      from = box && box.scrollHeight > box.clientHeight + 2 ? null : [t.clientX, t.clientY];
    }, { passive: true });
    phone.addEventListener("touchend", (e) => {
      if (!from) return;
      const t = e.changedTouches[0], dx = t.clientX - from[0], dy = t.clientY - from[1];
      from = null;
      if (Math.abs(dy) > 60 && Math.abs(dy) > Math.abs(dx) * 1.4) (dy < 0 ? up : down)();
      else if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.6) sideways();
    });
  }
  /* cancel: ngắt chuỗi tin đang chạy (khi mở sổ tay mượn cảnh) */
  return { set, enter, picture, trim, rewind, swipe, cancel: () => job++, feed, replies, side, phone };
}

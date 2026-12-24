/* Bài 9: truyện trên một chiếc điện thoại. Chọn thì hậu quả xảy ra ngay; tua lại thoải mái; không tính điểm. */
import { createPager } from "../core/pager.js";
import { $, el, say, announce } from "../core/ui.js";
import { sfx, buzz } from "../core/sound.js";
import { SCENES, RULES } from "./scenes.js";
import { vignette } from "./art.js";
import { setupShare } from "./share.js";
import { initAudio, cue, ping, stopCue, audioState } from "./audio.js";
import { lessonBook } from "./sotay.js";
import { newBook } from "./so/index.js";

const KEY = "th-luot-b09";
const DARES = [0, 1, 2, 5];
let save = { i: 0, done: {}, rules: [] };
try { Object.assign(save, JSON.parse(localStorage.getItem(KEY))); } catch (e) {}
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const wait = (ms) => new Promise((r) => setTimeout(r, reduce ? 0 : ms));

const phone = $("#phone"), feed = $("#feed"), replies = $("#replies"), side = $("#side"), view = $("#view"), tag = $("#tag");
/* cảnh 3D; máy không có WebGL (hoặc ?flat=1) thì dùng cảnh vẽ phẳng cũ */
let s3 = null;
try {
  if (/[?&]flat=1/.test(location.search)) throw new Error("flat");
  s3 = (await import("./d3/scene.js")).createScene($("#gl"));
} catch (e) {
  document.body.classList.add("flat");
  $("#gl").remove();
}
const hash = /#t=(\d)$/.exec(location.hash), dare = hash && DARES.includes(+hash[1]) ? +hash[1] : null;
let cur = dare ?? Math.min(SCENES.length - 1, save.i | 0), job = 0, pager = null;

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
/* tên bản tiếng khớp với cảnh đang diễn */
const ART = { phish: "look", worm: "call", trojan: "store", virus: "custom", wifi: "4g", stranger: "check", bully: "mom" };
function sound(kind, state, variant) {
  if (kind === "shield") return state === "good" ? cue("shield-good", reduce) : save.rules.length ? cue("armor") : stopCue();
  if (state === "idle") return stopCue();
  if (state === "bad") return cue(kind + "-bad", reduce);
  const v = ["quick", "full", "custom"].includes(state) ? state : variant || ART[kind];
  cue(`${kind}-${v}`, reduce);
}
function picture(kind, state, label, variant = "") {
  sound(kind, state, variant);
  side.classList.toggle("live", state !== "idle");
  document.body.classList.toggle("live", state !== "idle");
  tag.hidden = !label;
  tag.textContent = label || "";
  if (s3) s3.show(kind, state, variant, save.rules.length);
  else { view.textContent = ""; view.append(vignette(kind, state)); }
}
/* có chuyện thì máy thu gọn: chỉ giữ những tin còn hiện TRỌN, tin cũ vẫn đọc được bằng trình đọc màn hình */
function trim() {
  const kids = [...feed.children];
  kids.forEach((k) => k.classList.remove("sr"));
  document.body.classList.remove("tight");
  const final = document.body.classList.contains("final"), live = document.body.classList.contains("live") && !final;
  for (let i = 0; live && i < kids.length - 1 && feed.scrollHeight > feed.clientHeight + 1; i++) kids[i].classList.add("sr");
  /* đang chờ chọn mà không đủ chỗ (chữ to, máy thấp): máy lấn hết chỗ của cảnh, khỏi cắt ngang dòng nào */
  if (!live && !final && feed.scrollHeight > feed.clientHeight + 2) document.body.classList.add("tight");
  if (!final) feed.scrollTop = live ? feed.scrollHeight : 0;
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
  const me = ++job, sc = SCENES[cur], i = cur, held = replies.contains(document.activeElement);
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
    save.done[i] = 1;
    persist();
    pager.call(true);
  }
  if (c.next) options(c.next);
  else if (c.stay) options(list);
  if (!c.stay) {
    replies.append(reply("Tua lại, chọn khác", rewind, "back", "back"));
    if (i === dare) replies.append(reply("Tới lượt tớ", () => { location.hash = ""; }, "back", "own"));
  }
  if (held) replies.querySelector("button")?.focus({ preventScroll: true });
  trim();
}
function rewind() {
  sfx.swoosh();
  const held = replies.contains(document.activeElement);
  setScene(cur);
  feed.classList.add("rewind");
  if (held) replies.querySelector("button")?.focus({ preventScroll: true });
}

/* cảnh cuối: chọn 3 miếng giáp rồi khoe */
function final() {
  const box = el("div", { class: "rules", role: "group", "aria-label": "Chọn 3 miếng giáp" });
  const paint = () => {
    [...box.children].forEach((b, n) => b.setAttribute("aria-checked", String(save.rules.includes(n))));
    const full = save.rules.length === 3;
    picture("shield", full ? "good" : "idle", full ? "Máy em có giáp rồi" : "");
    say(full ? "Ngầu. Giờ đố bạn đi." : `Chọn thêm ${3 - save.rules.length} miếng nữa.`);
    share.paint();
  };
  RULES.forEach((r, n) => box.append(el("button", {
    type: "button", role: "checkbox", "data-k": "rule" + n, text: r,
    on: { click: () => {
      const at = save.rules.indexOf(n);
      if (at >= 0) save.rules.splice(at, 1);
      else save.rules = [...save.rules, n].slice(-3);
      persist();
      sfx.tick();
      paint();
    } },
  })));
  feed.append(box);
  replies.textContent = "";
  share.buttons(replies);
  paint();
  feed.scrollTop = 0;
  requestAnimationFrame(trim);
}

function setScene(i) {
  const me = ++job, sc = SCENES[i];
  phone.classList.remove("hit", "bad", "good");
  feed.classList.remove("rewind");
  feed.textContent = "";
  $("#who").textContent = sc.who;
  $("#appn").textContent = sc.app;
  document.body.classList.toggle("final", !!sc.final);
  if (sc.final) return final();
  say(i === dare ? "Bạn đố: gặp cái này thì sao?" : sc.intro);
  picture(sc.vig, "idle", "");
  sc.msgs.forEach((m) => push(m, me));
  options(sc.choices);
  trim();
}
function show(i, quiet) {
  cur = i;
  save.i = i;
  persist();
  pager?.call(false);
  setScene(i);
  if (!quiet && !reduce) {
    phone.animate([{ transform: "translateY(40px) rotateX(14deg)", opacity: 0.2 }, {}], { duration: 420, easing: "cubic-bezier(.2,.9,.3,1)" });
  }
  document.documentElement.dataset.floor = i + 1;
}

const share = setupShare({ s3, rules: () => save.rules.map((n) => RULES[n]), say, dares: DARES.map((i) => [i, SCENES[i].title]) });

/* sổ tay: ẩn điện thoại, đặt cảnh nhỏ vào chỗ trống; chạm cảnh để chạy lại hậu quả */
let page = null;
function peek(p, pane) {
  page = p;
  job++;
  Object.assign(side.style, { left: pane.x + "px", top: pane.y + "px", width: pane.w + "px", height: pane.h + "px" });
  picture(p.vig || SCENES[cur].vig, p.state || "bad", "");
  side.classList.add("live");
  s3?.snap();
}
function unpeek() {
  page = null;
  side.removeAttribute("style");
  setScene(cur);
}
side.addEventListener("click", () => {
  if (!page) return;
  picture(page.vig || SCENES[cur].vig, page.state || "bad", "");
  side.classList.add("live");
  sfx.tick();
});
/* có 3D: sổ mới tràn cảnh; bản vẽ phẳng giữ sổ cũ */
const book = s3 ? newBook(s3.stage) : lessonBook({
  show: peek, hide: unpeek,
  play(kind, state) { picture(kind, state, ""); side.classList.add("live"); },
});
/* trang sổ ứng với cảnh đang đứng */
const PAGE_OF = s3 ? ["phish", "worm", "trojan", "virus", "wifi", "phish", "bully", "shield"] : [5, 3, 4, 2, 7, 5, 6, 8];
book.from(() => PAGE_OF[cur]);

pager = createPager({
  count: SCENES.length, start: cur, titles: SCENES.map((s) => s.title),
  onChange: show,
  onDrag: (dy) => { $("#phonewrap").style.transform = dy ? `translateY(${dy * 0.25}px)` : ""; },
  onEnd: () => book.open(0),
  onSide: () => book.open(PAGE_OF[cur]),
});
/* vuốt ngay trên máy cũng lật cảnh, trừ khi đang cuộn nội dung. Dùng sự kiện chạm: vùng pan-y vẫn báo đủ (pointer thì bị huỷ) */
let from = null;
phone.addEventListener("touchstart", (e) => {
  const box = e.target.closest("#feed, #replies"), t = e.changedTouches[0];
  from = box && box.scrollHeight > box.clientHeight + 2 ? null : [t.clientX, t.clientY];
}, { passive: true });
phone.addEventListener("touchend", (e) => {
  if (!from) return;
  const t = e.changedTouches[0], dx = t.clientX - from[0], dy = t.clientY - from[1];
  from = null;
  if (Math.abs(dy) > 60 && Math.abs(dy) > Math.abs(dx) * 1.4) pager.go(cur + (dy < 0 ? 1 : -1));
  else if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.6) book.open(PAGE_OF[cur]);
});
addEventListener("hashchange", () => location.reload());
initAudio();
s3?.mount(side);
show(cur, true);
document.fonts?.ready.then(trim);
announce("Cảnh " + (cur + 1) + ": " + SCENES[cur].title);
window.__luot = { audio: audioState, pager, book, save, stats: s3?.stats || {}, s3, get floor() { return cur; }, ready: true };

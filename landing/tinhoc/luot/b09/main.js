/* Bài 9: truyện trên một chiếc điện thoại. Chọn thì hậu quả xảy ra ngay; tua lại thoải mái; không tính điểm. */
import { createPager } from "../core/pager.js";
import { $, el, say, announce } from "../core/ui.js";
import { sfx } from "../core/sound.js";
import { createStory, reduce } from "../core/story.js";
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
const side = $("#side"), view = $("#view");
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
let cur = dare ?? Math.min(SCENES.length - 1, save.i | 0), pager = null;

/* tên bản tiếng khớp với cảnh đang diễn */
const ART = { phish: "look", worm: "call", trojan: "store", virus: "custom", wifi: "4g", stranger: "check", bully: "mom" };
function sound(kind, state, variant) {
  if (kind === "shield") return state === "good" ? cue("shield-good", reduce) : save.rules.length ? cue("armor") : stopCue();
  if (state === "idle") return stopCue();
  if (state === "bad") return cue(kind + "-bad", reduce);
  const v = ["quick", "full", "custom"].includes(state) ? state : variant || ART[kind];
  cue(`${kind}-${v}`, reduce);
}
function draw(kind, state, variant) {
  sound(kind, state, variant);
  if (s3) s3.show(kind, state, variant, save.rules.length);
  else { view.textContent = ""; view.append(vignette(kind, state)); }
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

const story = createStory({
  scenes: SCENES, draw, ping, final,
  intro: (i, sc) => (i === dare ? "Bạn đố: gặp cái này thì sao?" : sc.intro),
  solved(i) { save.done[i] = 1; persist(); pager.call(true); },
  extras: (i) => (i === dare ? [{ label: "Tới lượt tớ", key: "own", fn: () => { location.hash = ""; } }] : []),
});
const { picture, trim, feed, replies } = story;
function show(i, quiet) {
  cur = i;
  save.i = i;
  persist();
  pager?.call(false);
  story.set(i);
  if (!quiet) story.enter();
  document.documentElement.dataset.floor = i + 1;
}

const share = setupShare({ s3, rules: () => save.rules.map((n) => RULES[n]), say, dares: DARES.map((i) => [i, SCENES[i].title]) });

/* sổ tay: ẩn điện thoại, đặt cảnh nhỏ vào chỗ trống; chạm cảnh để chạy lại hậu quả */
let page = null;
function peek(p, pane) {
  page = p;
  story.cancel();
  Object.assign(side.style, { left: pane.x + "px", top: pane.y + "px", width: pane.w + "px", height: pane.h + "px" });
  picture(p.vig || SCENES[cur].vig, p.state || "bad", "");
  side.classList.add("live");
  s3?.snap();
}
function unpeek() {
  page = null;
  side.removeAttribute("style");
  story.set(cur);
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
story.swipe({ up: () => pager.go(cur + 1), down: () => pager.go(cur - 1), sideways: () => book.open(PAGE_OF[cur]) });
addEventListener("hashchange", () => location.reload());
initAudio();
s3?.mount(side);
show(cur, true);
document.fonts?.ready.then(trim);
announce("Cảnh " + (cur + 1) + ": " + SCENES[cur].title);
window.__luot = { audio: audioState, pager, book, save, stats: s3?.stats || {}, s3, get floor() { return cur; }, ready: true };

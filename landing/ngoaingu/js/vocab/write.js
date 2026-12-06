/* Dạy cách viết (pha 1: xem hoạt hình thứ tự nét). JA: nét kana/chữ Hán từ data/strokes (KanjiVG, CC BY-SA 3.0);
   KO: dựng âm tiết từ jamo (strokes-ko.js); EN: đánh vần từng chữ cái. Trả về phần tử để gắn vào thẻ từ. */
import * as Speech from "../learn/speech.js";
import { syllable, toPath } from "./strokes-ko.js";
const NS = "http://www.w3.org/2000/svg",
  cache = new Map();
const el = (tag, cls, txt) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt != null) e.textContent = txt;
  return e;
};
const sv = (tag, attrs) => {
  const e = document.createElementNS(NS, tag);
  Object.keys(attrs || {}).forEach((k) => e.setAttribute(k, attrs[k]));
  return e;
};
const LETTER = "ay bee see dee ee eff jee aitch eye jay kay el em en oh pee cue ar ess tee you vee double-you ex why zee".split(" ");
function jaShard(ch) {
  const k = (ch.codePointAt(0) >> 8).toString(16);
  if (!cache.has(k))
    cache.set(
      k,
      fetch("/ngoaingu/data/strokes/" + k + ".json")
        .then((r) => (r.ok ? r.json() : {}))
        .catch(() => ({})),
    );
  return cache.get(k);
}
/* danh sách "chữ" cần dạy viết: {ch, d:[nét], parts:[chỉ số bộ phận mỗi nét], sub, box} */
async function itemsOf(e) {
  const chars = Array.from(e.w || "").slice(0, 8),
    out = [];
  for (const ch of chars) {
    if (e.lang === "ja" && /[ぁ-ヿ㐀-鿿]/.test(ch)) {
      const d = (await jaShard(ch))[ch];
      out.push({ ch, d: d || [], parts: (d || []).map(() => 0), sub: "", box: 109 });
    } else if (e.lang === "ko" && /[가-힣]/.test(ch)) {
      const s = syllable(ch),
        d = [],
        parts = [];
      s.parts.forEach((p, i) => p.strokes.forEach((st) => (d.push(toPath(st)), parts.push(i))));
      out.push({ ch, d, parts, sub: s.parts.map((p) => p.j).join(" + "), box: 100 });
    }
  }
  return out;
}
/* khung vẽ một chữ: lưới + nét mờ + nét hoạt hình; trả {svg, play, step, reset} */
function stage(it, tick) {
  const svg = sv("svg", { viewBox: "0 0 " + it.box + " " + it.box, class: "vw-svg", role: "img", "aria-label": it.ch });
  const m = it.box / 2;
  svg.append(
    sv("rect", { x: 1, y: 1, width: it.box - 2, height: it.box - 2, class: "vw-frame" }),
    sv("line", { x1: m, y1: 1, x2: m, y2: it.box - 1, class: "vw-grid" }),
    sv("line", { x1: 1, y1: m, x2: it.box - 1, y2: m, class: "vw-grid" }),
  );
  const ghost = it.d.map((d) => sv("path", { d, class: "vw-ghost" })),
    live = it.d.map((d, i) => sv("path", { d, class: "vw-live p" + (it.parts[i] % 3) })),
    nums = it.d.map((d, i) => {
      const g = sv("g", { class: "vw-num" }),
        p = d.match(/-?[\d.]+/g) || ["0", "0"];
      g.append(sv("circle", { cx: +p[0], cy: +p[1], r: it.box / 22 }), sv("text", { x: +p[0], y: +p[1] }));
      g.lastChild.textContent = i + 1;
      return g;
    });
  svg.append(...ghost, ...live, ...nums);
  let n = 0,
    timer = 0;
  const lens = live.map((p) => (p.getTotalLength ? p.getTotalLength() : 60));
  const hide = (i) => {
    live[i].style.transition = "none";
    live[i].style.strokeDasharray = lens[i];
    live[i].style.strokeDashoffset = lens[i];
    nums[i].classList.remove("on");
  };
  const draw = (i, done) => {
    const dur = Math.max(260, Math.min(900, lens[i] * 14));
    live[i].getBoundingClientRect();
    live[i].style.transition = "stroke-dashoffset " + dur + "ms ease-in-out";
    live[i].style.strokeDashoffset = 0;
    nums[i].classList.add("on");
    tick();
    timer = setTimeout(done, dur + 140);
  };
  const api = {
    svg,
    count: it.d.length,
    reset() {
      clearTimeout(timer);
      n = 0;
      live.forEach((_, i) => hide(i));
    },
    step() {
      if (n >= live.length) return false;
      clearTimeout(timer);
      draw(n++, () => {});
      return true;
    },
    play(onEnd) {
      api.reset();
      const go = () => {
        if (n >= live.length) return onEnd && onEnd();
        draw(n++, go);
      };
      requestAnimationFrame(go);
    },
    pos: () => n,
  };
  api.reset();
  return api;
}
function spell(e, t) {
  const box = el("div", "vw-spell"),
    row = el("div", "vw-letters"),
    letters = Array.from(e.w).filter((c) => /[a-zA-Z]/.test(c));
  const tiles = letters.map((c) => {
    const b = el("button", "vw-let");
    b.type = "button";
    b.append(el("b", "", c.toUpperCase()), el("small", "", c.toLowerCase()));
    b.onclick = () => Speech.speak(LETTER[c.toLowerCase().charCodeAt(0) - 97].replace("-", " "), "en");
    row.appendChild(b);
    return b;
  });
  const go = el("button", "vw-btn go", "▶ " + t("v.spell"));
  go.type = "button";
  go.onclick = () => {
    tiles.forEach((b) => b.classList.remove("on"));
    tiles.forEach((b, i) =>
      setTimeout(() => {
        tiles.forEach((x) => x.classList.toggle("on", x === b));
        Speech.speak(LETTER[letters[i].toLowerCase().charCodeAt(0) - 97].replace("-", " "), "en", { force: true });
        if (i === tiles.length - 1) setTimeout(() => b.classList.remove("on"), 900);
      }, i * 900),
    );
  };
  box.append(row, go);
  return box;
}
export async function writePanel(e, t) {
  const wrap = el("section", "vw");
  wrap.setAttribute("aria-label", t("v.write"));
  if (e.lang === "en") {
    wrap.appendChild(spell(e, t));
    return wrap;
  }
  const items = await itemsOf(e);
  if (!items.length || items.every((i) => !i.d.length)) {
    wrap.appendChild(el("p", "vw-none", t("v.writeNone")));
    return wrap;
  }
  const tabs = el("div", "vw-tabs"),
    host = el("div", "vw-host"),
    info = el("div", "vw-info"),
    bar = el("div", "vw-bar");
  const rep = el("button", "vw-btn go", "▶ " + t("v.replay")),
    nxt = el("button", "vw-btn", t("v.nextStroke") + " →");
  rep.type = nxt.type = "button";
  let cur = null;
  const upd = () => (info.textContent = cur ? t("v.strokeOf", { a: cur.pos(), b: cur.count }) + (cur.sub ? " · " + cur.sub : "") : "");
  function show(i) {
    const it = items[i];
    [...tabs.children].forEach((b, k) => b.classList.toggle("on", k === i));
    if (cur) cur.reset();
    cur = it.d.length ? stage(it, upd) : null;
    cur && (cur.sub = it.sub);
    host.replaceChildren(cur ? cur.svg : el("p", "vw-none", t("v.writeNone")));
    upd();
    if (cur) cur.play(upd);
    rep.disabled = nxt.disabled = !cur;
  }
  items.forEach((it, i) => {
    const b = el("button", "vw-tab", it.ch);
    b.type = "button";
    b.lang = e.lang;
    b.onclick = () => show(i);
    tabs.appendChild(b);
  });
  rep.onclick = () => cur && (cur.play(upd), upd());
  nxt.onclick = () => {
    if (!cur) return;
    if (cur.pos() >= cur.count) cur.reset();
    cur.step();
    upd();
  };
  bar.append(rep, nxt);
  wrap.append(tabs, host, info, bar);
  setTimeout(() => show(0), 0);
  return wrap;
}

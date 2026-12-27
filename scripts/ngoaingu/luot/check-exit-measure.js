// Phép đo chạy TRONG trang cho check-exit.js: trả danh sách lỗi của nút thoát, #book, #snd (hoặc nút đóng sổ khi {book:true}).
module.exports = function measure({ book } = {}) {
  const out = [], vw = innerWidth, vh = innerHeight;
  const name = (e) => (e.id ? "#" + e.id : e.dataset?.k ? "[" + e.dataset.k + "]" : e.tagName.toLowerCase() + "." + String(e.className?.baseVal ?? e.className).split(" ")[0]);
  const shown = (e) => {
    if (!e?.getClientRects().length) return false;
    for (let a = e; a; a = a.parentElement) {
      const s = getComputedStyle(a);
      if (s.visibility === "hidden" || s.display === "none" || (+s.opacity < 0.05 && a.id !== "cap")) return false;
    }
    return true;
  };
  /* khung nhìn thấy được: cắt theo tổ tiên cuộn và mép màn */
  const clip = (e, r) => {
    let l = Math.max(0, r.left), t = Math.max(0, r.top), R = Math.min(vw, r.right), B = Math.min(vh, r.bottom);
    for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) {
      const s = getComputedStyle(a);
      if (s.overflowX === "visible" && s.overflowY === "visible") continue;
      const q = a.getBoundingClientRect();
      l = Math.max(l, q.left); t = Math.max(t, q.top); R = Math.min(R, q.right); B = Math.min(B, q.bottom);
    }
    return R - l > 1 && B - t > 1 ? { left: l, top: t, right: R, bottom: B } : null;
  };
  const ve = document.querySelector("#ve-ds");
  const mine = [];
  if (book) {
    if (ve && ve.getClientRects().length) out.push("sổ mở mà nút thoát còn hiện");
    const x = [...document.querySelectorAll('[data-k="so-close"], [data-k="bk-close"]')].find(shown);
    if (x) mine.push(["nút đóng sổ", x, "tl"]);
    else out.push("không thấy nút đóng sổ");
    const snd = document.querySelector("#snd");
    if (shown(snd)) mine.push(["#snd", snd]);
  } else {
    for (const [sel, corner] of [["#ve-ds", "tl"], ["#book", "bl"], ["#snd"]]) {
      const e = document.querySelector(sel);
      if (shown(e)) mine.push([sel, e, corner]);
      else if (!(sel === "#book" && document.querySelector("#flat"))) out.push("không hiện " + sel);
    }
  }
  const hit = (e, x, y) => { const t = document.elementFromPoint(x, y); return t === e || e.contains(t) ? "" : t ? name(t) : "ngoài màn"; };
  for (const [label, e, corner] of mine) {
    const r = e.getBoundingClientRect(), cx = r.x + r.width / 2, cy = r.y + r.height / 2, dx = r.width / 2 - 3, dy = r.height / 2 - 3;
    if (Math.min(r.width, r.height) < 43.9) out.push(`${label} nhỏ ${r.width.toFixed(1)}x${r.height.toFixed(1)}`);
    if (r.left < 0 || r.top < 0 || r.right > vw || r.bottom > vh) out.push(`${label} ra ngoài màn`);
    if (corner === "tl" && (r.left > 20 || r.top > 20)) out.push(`${label} không ở góc trên trái`);
    if (corner === "bl" && (r.left > 20 || vh - r.bottom > 24)) out.push(`${label} không ở góc dưới trái`);
    for (const [x, y] of [[cx, cy], [cx - dx, cy], [cx + dx, cy], [cx, cy - dy], [cx, cy + dy]]) {
      const by = hit(e, x, y);
      if (by) { out.push(`${label} bị ${by} che`); break; }
    }
    /* nền đặc đủ tối: tính trường hợp xấu nhất là cảnh trắng phía sau */
    const s = getComputedStyle(e), c = s.backgroundColor.match(/[\d.]+/g).map(Number), a = c[3] ?? 1;
    const lum = (v) => { const f = (n) => { n /= 255; return n <= 0.03928 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(v[0]) + 0.7152 * f(v[1]) + 0.0722 * f(v[2]); };
    const bg = c.slice(0, 3).map((v) => v * a + 255 * (1 - a)), fg = s.color.match(/[\d.]+/g).slice(0, 3).map(Number);
    const ratio = (Math.max(lum(fg), lum(bg)) + 0.05) / (Math.min(lum(fg), lum(bg)) + 0.05);
    if (ratio < 4.5) out.push(`${label} biểu tượng/nền ${ratio.toFixed(2)}`);
    if (e.id === "ve-ds" && (a < 1 || s.boxShadow === "none")) out.push("#ve-ds nền chưa đặc hoặc thiếu viền");
  }
  /* mọi thứ nhìn thấy khác: nút, chữ, khung có nền/viền */
  const others = [];
  const add = (e, r) => { const c = clip(e, r); if (c) others.push([e, c]); };
  const skip = "#gl, #swipe, #shop, #room, .sr, #print, script, style, #live, .hot, .so-spot";
  for (const e of document.body.querySelectorAll("*")) {
    if (e.closest(skip) || e.closest("svg") && e.tagName !== "svg") continue;
    const control = e.matches("button, a[href], input, summary, [role=button], #nav");
    if (!control) {
      const s = getComputedStyle(e), r = e.getBoundingClientRect();
      const painted = !/rgba\(.*, 0\)|transparent/.test(s.backgroundColor) || parseFloat(s.borderTopWidth) > 0 || /IMG|CANVAS|svg/.test(e.tagName);
      if (!painted || r.width * r.height > vw * vh * 0.45 || r.width < 4 || r.height < 4) continue;
    }
    if (!shown(e)) continue;
    /* hình vẽ: đo từng nét thật, khung svg thường rộng hơn hình nhiều */
    if (e.tagName === "svg") for (const g of e.querySelectorAll("path, circle, rect, ellipse, line, polygon, polyline, text")) add(e, g.getBoundingClientRect());
    else add(e, e.getBoundingClientRect());
  }
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode()); ) {
    const e = n.parentElement;
    if (!n.textContent.trim() || e.closest(skip + ", svg") || !shown(e)) continue;
    const g = document.createRange();
    g.selectNodeContents(n);
    for (const r of g.getClientRects()) add(e, r);
  }
  for (const [label, me] of mine) {
    const a = me.getBoundingClientRect();
    const hits = new Set();
    for (const [e, r] of others) {
      if (e === me || me.contains(e) || e.contains(me)) continue;
      if (Math.min(a.right, r.right) - Math.max(a.left, r.left) > 1 && Math.min(a.bottom, r.bottom) - Math.max(a.top, r.top) > 1) hits.add(name(e));
    }
    if (hits.size) out.push(`${label} đè ${[...hits].slice(0, 3).join(", ")}`);
    for (const h of document.querySelectorAll("#hots .hot, .so-spot")) {
      if (h.hidden || !shown(h)) continue;
      const r = h.getBoundingClientRect(), t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
      if (t && (t === me || me.contains(t))) out.push(`${label} che vật chạm ${name(h)}`);
    }
  }
  return out;
};

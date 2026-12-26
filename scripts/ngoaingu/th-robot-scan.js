/* Phần "quét" của check-tinhoc-robot.js: đo mọi tab của một bài. */
const W = (ms) => new Promise((r) => setTimeout(r, ms));

/* chạy trong trang: chữ rác + nút bị đè + lời linh vật che */
function measure() {
  const out = [], play = document.querySelector(".th-play");
  const bad = play.innerText.match(/\[object[^\]]*\]|\bundefined\b|\bNaN\b/);
  /* "undefined"/"NaN" có thể là nội dung bài Python: bỏ qua khối mã */
  if (bad) {
    const hit = [...play.querySelectorAll("*")].find((e) => !e.children.length && e.textContent.includes(bad[0]) && e.getClientRects().length);
    if (!hit || !hit.closest("pre,code,.pr-code,.pr-out,.tr-code,textarea")) out.push({ kind: "CHỮ-RÁC", msg: bad[0] + " ở " + (hit && (hit.className.baseVal ?? hit.className)) });
  }
  const st = document.createElement("style");
  /* svg rỗng phủ lên (lớp vẽ dây) không tính; chỉ nét/khối SVG thật sự vẽ mới tính là đè */
  st.textContent = "*{pointer-events:auto!important}svg{pointer-events:none!important}svg *{pointer-events:visiblePainted!important}";
  document.head.append(st);
  const name = (e) => ((e && (e.className.baseVal ?? e.className)) || (e && e.tagName) || "?").toString().slice(0, 40);
  const shown = (e) => e.getClientRects().length && !e.closest("[hidden],.sr") && getComputedStyle(e).visibility !== "hidden" && +getComputedStyle(e).opacity > 0.05;
  const clipped = (e, x, y) => {
    for (let n = e.parentElement; n; n = n.parentElement) {
      const o = getComputedStyle(n);
      if (o.overflow === "visible") continue;
      const r = n.getBoundingClientRect();
      if (x < r.left || x > r.right || y < r.top || y > r.bottom) return true;
    }
    return x < 0 || y < 0 || x > innerWidth || y > innerHeight;
  };
  const say = play.querySelector(".th-bubble"), covered = new Map();
  [...document.querySelectorAll(".th-play button, .th-play [role=button], .th-play select, .th-play input")].filter(shown).forEach((e) => {
    const r = e.getBoundingClientRect();
    if (r.width < 8) return;
    for (const [fx, fy] of [[0.5, 0.5], [0.5, 0.25], [0.5, 0.75], [0.2, 0.5], [0.8, 0.5]]) {
      const x = r.left + r.width * fx, y = r.top + r.height * fy;
      if (clipped(e, x, y)) continue;
      const t = document.elementFromPoint(x, y);
      /* cỡ chữ 3-4 cả bài cuộn được (có đệm đáy): nút linh vật nổi đè lên nội dung đang cuộn dở không tính */
      if (t && t.closest("#m-dict-btn") && /^[34]$/.test(document.documentElement.getAttribute("data-ng-fs") || "")) continue;
      if (t && t !== e && !e.contains(t) && !t.contains(e) && !(t.closest("label") && t.closest("label").contains(e))) {
        const by = say && (say === t || say.contains(t)) ? "lời linh vật" : name(t);
        covered.set(name(e) + " bị đè bởi " + by, 1);
        break;
      }
    }
  });
  covered.forEach((_, k) => out.push({ kind: "BỊ-ĐÈ", msg: k }));
  if (say && say.textContent && shown(say)) {
    const s = say.getBoundingClientRect();
    const leaf = [...play.querySelectorAll(".th-sbox *, .th-ask *")].filter((e) => shown(e) && (e.tagName === "svg" || (!e.ownerSVGElement && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()))));
    const hit = leaf.find((e) => {
      const r = e.getBoundingClientRect(), x = (Math.max(r.left, s.left) + Math.min(r.right, s.right)) / 2, y = (Math.max(r.top, s.top) + Math.min(r.bottom, s.bottom)) / 2;
      return Math.min(r.right, s.right) - Math.max(r.left, s.left) > 4 && Math.min(r.bottom, s.bottom) - Math.max(r.top, s.top) > 4 && !clipped(e, x, y);
    });
    if (hit) out.push({ kind: "SAY-CHE", msg: "lời linh vật che " + name(hit) + " “" + hit.textContent.trim().slice(0, 24) + "”" });
  }
  st.remove();
  return out;
}

/* tương phản chữ/icon của nút đang chọn: màu chữ (computed) so với nền thật lấy từ ảnh chụp khi giấu chữ */
async function contrast(pg) {
  const list = await pg.evaluate(() => {
    const q = ".th-play :is([aria-checked=true],[aria-selected=true],[aria-current=true],[aria-current=step],[aria-pressed=true],.on,.sel)";
    return [...document.querySelectorAll(q)].filter((e) => /^(BUTTON|LABEL)$/.test(e.tagName) || /button|radio|tab|checkbox|switch/.test(e.getAttribute("role") || "")).map((e, i) => {
      if (!e.getClientRects().length || e.closest("[hidden],.sr")) return null;
      const leaves = [e, ...e.querySelectorAll("*")].filter((n) => n.getClientRects().length && !n.closest(".sr") && [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim()));
      const parts = leaves.map((n) => {
        const cs = getComputedStyle(n), rg = document.createRange();
        const tn = [...n.childNodes].find((c) => c.nodeType === 3 && c.textContent.trim());
        rg.selectNodeContents(tn);
        const r = rg.getBoundingClientRect();
        if (r.width < 3 || parseFloat(cs.fontSize) < 2) return null;
        const x = r.left + r.width / 2, y = r.top + r.height / 2, t = document.elementFromPoint(x, y);
        if (!t || !(e === t || e.contains(t))) return null;
        return { x: r.left, y: r.top, w: r.width, h: r.height, c: cs.color, text: tn.textContent.trim().slice(0, 16) };
      }).filter(Boolean);
      e.setAttribute("data-rb-sel", i);
      return parts.length ? { cls: (e.className || e.tagName).toString().slice(0, 30), parts } : null;
    }).filter(Boolean);
  });
  if (!list.length) return [];
  const st = await pg.addStyleTag({ content: "[data-rb-sel],[data-rb-sel] *,[data-rb-sel]::after,[data-rb-sel] *::after{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;text-decoration-color:transparent!important;transition:none!important}" });
  await W(60);
  const png = await pg.screenshot({ encoding: "base64" });
  await st.evaluate((n) => n.remove());
  return pg.evaluate(async (png, list) => {
    const img = new Image();
    img.src = "data:image/png;base64," + png;
    await img.decode();
    const cv = document.createElement("canvas");
    cv.width = img.width; cv.height = img.height;
    const g = cv.getContext("2d", { willReadFrequently: true });
    g.drawImage(img, 0, 0);
    const one = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const rgba = (c) => { one.clearRect(0, 0, 1, 1); one.fillStyle = c; one.fillRect(0, 0, 1, 1); return one.getImageData(0, 0, 1, 1).data; };
    const lum = (c) => [0, 1, 2].map((i) => { const v = c[i] / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
    const out = [];
    list.forEach((e) => e.parts.forEach((p) => {
      const d = g.getImageData(Math.max(0, p.x), Math.max(0, p.y), Math.max(1, Math.round(p.w)), Math.max(1, Math.round(p.h))).data, ls = [];
      for (let i = 0; i < d.length; i += 4) ls.push(lum([d[i], d[i + 1], d[i + 2]]));
      ls.sort((a, b) => a - b);
      const bg = ls[ls.length >> 1], f = rgba(p.c), a = f[3] / 255;
      const fg = lum(f) * a + bg * (1 - a), cr = (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05);
      if (cr < 4.5) out.push({ kind: "TƯƠNG-PHẢN", msg: e.cls + " “" + p.text + "” " + cr.toFixed(2) + ":1" });
    }));
    document.querySelectorAll("[data-rb-sel]").forEach((n) => n.removeAttribute("data-rb-sel"));
    return out;
  }, png, list);
}

exports.scan = async (pg, shot) => {
  const n = await pg.evaluate(() => document.querySelectorAll(".th-tabs .thw-tab").length || 1), out = [];
  for (let i = 0; i < n; i++) {
    await pg.evaluate((i) => { const t = document.querySelectorAll(".th-tabs .thw-tab")[i]; t && t.click(); }, i);
    await W(350);
    /* bật lời linh vật (nút gợi ý) rồi đo ngay */
    await pg.evaluate(() => document.querySelector('.th-hintb[aria-label="Gợi ý"]').click());
    await W(350);
    if (shot) await pg.screenshot({ path: `${shot}-t${i}.png` });
    const seen = new Set();
    for (const x of [...(await pg.evaluate(measure)), ...(await contrast(pg))]) {
      if (!seen.has(x.kind + x.msg)) out.push({ ...x, tab: i });
      seen.add(x.kind + x.msg);
    }
  }
  return out;
};

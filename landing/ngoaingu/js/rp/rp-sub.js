/* Phụ đề karaoke của màn gọi học thử: tách từ, đồng bộ từ đang đọc với giọng (boundary charIndex nếu có, không thì ước lượng theo tốc độ đọc
   và hiệu chỉnh khi onend), phân trang theo CÂU (câu dài chia 2–3 dòng/trang). Phần DOM ở rp-sub-view.js. Logic thuần test bằng Node: scripts/ngoaingu/test-rp-sub.js
   API: const s = create(el); s.startSpeak(text, {rate, lang}) -> hooks {start, boundary(ev), end, skip}; s.appendText(d); s.setText(full, {replace});
   s.finish(); s.halt(); s.clear(); s.think(on). */
import { createView, createLive } from "./rp-sub-view.js";

const CJK = /[぀-ヿ㐀-鿿豈-﫿＀-￯]/;
const KANA_SMALL = /^[぀-ゟ]{1,2}$/;
const len = (s) => [...s].length;
/* Tách từ: [{t, s, e, sp}] — s/e là vị trí trong chuỗi gốc (khớp charIndex của boundary), sp = có khoảng trắng sau. Dấu câu dính vào từ trước. */
export function tokenize(text, lang) {
  text = String(text || "");
  const out = [];
  const seg = typeof Intl !== "undefined" && Intl.Segmenter;
  if (seg && lang !== "ko" && (lang === "ja" || CJK.test(text))) {
    for (const s of new Intl.Segmenter(lang === "ja" ? "ja" : lang || "en", { granularity: "word" }).segment(text)) {
      const g = s.segment,
        last = out[out.length - 1];
      if (/^\s+$/.test(g)) {
        if (last) last.sp = true;
        continue;
      }
      if (last && !last.sp && (!s.isWordLike || KANA_SMALL.test(g))) {   // dấu câu / trợ từ ngắn (は が を…) dính vào từ trước cho đỡ nhảy
        last.t += g;
        last.e = s.index + g.length;
        continue;
      }
      out.push({ t: g, s: s.index, e: s.index + g.length, sp: false });
    }
    return out;
  }
  const re = /\S+/g;
  let m;
  while ((m = re.exec(text))) out.push({ t: m[0], s: m.index, e: m.index + m[0].length, sp: true });
  if (out.length) out[out.length - 1].sp = false;
  return out;
}
const wlen = (w) => len(w.t) + (w.sp ? 1 : 0);
const SOFT = /[,;:，、—–-]["')”’]*$/;
const HARD = /[.!?。！？…]["')”’」』]*$/;
/* Chia một câu thành các trang ≤ max ký tự, độ dài đều nhau, ưu tiên ngắt sau dấu phẩy. Trả [[từ, đến)] theo chỉ số từ. */
export function chunk(words, max) {
  const n = words.length;
  let total = 0;
  for (const w of words) total += wlen(w);
  if (!n || total <= max) return [[0, n]];
  const target = total / Math.ceil(total / max),
    out = [];
  let a = 0,
    cur = 0,
    left = total;
  for (let i = 0; i < n; i++) {
    const wl = wlen(words[i]);
    if (i > a) {
      const prev = words[i - 1].t,
        over = cur + wl > max,
        soft = SOFT.test(prev) && cur >= target * 0.6,
        full = cur >= target * 0.95 && left > target * 0.35;
      if (over || soft || full) {
        out.push([a, i]);
        a = i;
        cur = 0;
      }
    }
    cur += wl;
    left -= wl;
  }
  out.push([a, n]);
  return out;
}
export const pageOf = (chunks, i) => {
  for (let p = 0; p < chunks.length; p++) if (i < chunks[p][1]) return p;
  return chunks.length - 1;
};
/* Thời điểm bắt đầu mỗi từ (ms): ký tự/giây theo ngôn ngữ × rate; k = hệ số hiệu chỉnh thời lượng (học từ onend).
   Dấu câu thêm khoảng nghỉ. */
export const CPS = { en: 14, ja: 7.5, ko: 8.5 };
export function timeline(words, lang, rate, k) {
  const cps = ((CPS[lang] || CPS.en) * (rate || 1)) / (k || 1),
    at = [];
  let t = 0;
  for (const w of words) {
    at.push(t);
    let c = wlen(w);
    if (HARD.test(w.t)) c += 6;
    else if (SOFT.test(w.t)) c += 3.5;
    t += (Math.max(c, 1.5) / cps) * 1000;
  }
  return { at, total: t };
}
/* từ đang đọc tại thời điểm ms (-1 = chưa tới từ nào) */
export function wordAt(at, ms) {
  let lo = 0,
    hi = at.length - 1,
    r = -1;
  while (lo <= hi) {
    const m = (lo + hi) >> 1;
    if (at[m] <= ms) (r = m), (lo = m + 1);
    else hi = m - 1;
  }
  return r;
}
/* charIndex của sự kiện boundary -> chỉ số từ (từ cuối cùng bắt đầu ≤ charIndex) */
export function wordAtChar(words, ci) {
  let lo = 0,
    hi = words.length - 1,
    r = 0;
  while (lo <= hi) {
    const m = (lo + hi) >> 1;
    if (words[m].s <= ci) (r = m), (lo = m + 1);
    else hi = m - 1;
  }
  return r;
}
/* hiệu chỉnh: thực tế/ước lượng, đi nửa bước (căn bậc hai) để không dao động; giới hạn 0.5–2.2 */
export const calibrate = (k, actual, est) => (est > 0 && actual > 0 ? Math.min(2.2, Math.max(0.5, k * Math.sqrt(Math.min(2, Math.max(0.5, actual / est))))) : k);

const LEAD = 60,   // tô sáng sớm một chút cho khớp tai
  BD_STALL = 900,   // giọng đã báo boundary nhưng im quá chừng này ms: coi như hết boundary, chạy ước lượng tiếp
  TAIL = 260,   // phụ đề ảo (không có giọng) giữ thêm chút sau từ cuối
  GAP = 140,
  START_WAIT = 6000,   // giọng thật chưa onstart sau chừng này ms: chạy ước lượng (tránh đứng im mãi); trước đó phụ đề CHỜ giọng, không chạy trước
  PREVIEW = 1600;   // stream có chữ mà giọng chưa đọc sau chừng này ms: hiện trước câu đầu

/* Giao diện tiếng Việt, lượt trả lời có cả tiếng Việt lẫn tiếng Anh: câu tiếng Anh là câu người học cần nói theo → tô nổi (không áp cho lượt toàn tiếng Anh) */
const VIX = /[ăâđêôơưáàảãạấầẩẫậắằẳẵặéèẻẽẹếềểễệíìỉĩịóòỏõọốồổỗộớờởỡợúùủũụứừửữựýỳỷỹỵ]/i;
export const accent = (text, lang, reply) =>
  lang === "en" && typeof document !== "undefined" && document.documentElement.lang !== "en" && !VIX.test(text) && /[a-z]{3,}/i.test(text) && VIX.test(reply || "");

/* Mô hình không đụng DOM. view: { cap(lang), page(words, base, how, karaoke), mark(i), rest(), leave(how) }.
   env: { raf, caf, now, set, clear, micro } (mặc định của trình duyệt) — test truyền đồng hồ giả. */
export function createModel(view, env) {
  const E = env || {
    raf: (f) => requestAnimationFrame(f),
    caf: (id) => cancelAnimationFrame(id),
    now: () => performance.now(),
    set: (f, ms) => setTimeout(f, ms),
    clear: (id) => clearTimeout(id),
    micro: (f) => Promise.resolve().then(f),
  };
  let cur = null,
    vq = [],
    k = 1,
    loop = 0,
    closed = false,
    swap = false,
    restT = 0,
    prevT = 0,
    buf = "",
    lang0 = "en";
  const job = (text, o) => {
    const lang = (o && o.lang) || lang0,
      words = tokenize(text, lang);
    if (accent(text, lang, buf)) words.forEach((w) => (w.hl = true));   // câu tiếng Anh trong lượt trộn Việt + Anh: tô nổi màu (rp-fs.css .rps-t.hl)
    return { text: String(text || "").trim(), lang, words, rate: (o && o.rate) || 1, virtual: false, bd: false, started: false,
      t0: 0, off: 0, idx: -1, tgt: -1, page: -1, chunks: null, tl: null, done: false, dead: false, preview: false };
  };
  function show(j, p, how) {
    j.page = p;
    const [a, b] = j.chunks[p];
    view.page(j.words.slice(a, b), a, how, true);
    if (view.vi) view.vi(j.text);   // dòng dịch tiếng Việt dưới trang (rp-vi-sub.js)
  }
  function setIdx(j, i, back) {
    i = Math.min(Math.max(i, -1), j.words.length - 1);
    if (i <= j.idx && !back) return;
    j.idx = i;
    const p = pageOf(j.chunks, Math.max(i, 0));
    if (p !== j.page) show(j, p, "flow");
    view.mark(i);
  }
  function tick() {
    loop = 0;
    const j = cur;
    if (!j || j.done) return;
    const now = E.now();
    if (j.bd) {   // boundary: áp chỉ số mới nhất; giọng ngừng báo từ quá BD_STALL ms (đoạn đọc bằng giọng máy chủ không có boundary) thì quay lại ước lượng, không đứng im
      setIdx(j, j.tgt);
      if (now - j.lastB >= BD_STALL) setIdx(j, wordAt(j.tl.at, now - j.t0 + LEAD));
      return (loop = E.raf(tick));   // vòng lặp chạy tiếp để phát hiện giọng ngừng báo
    }
    if (j.off && now - j.t0 < j.off) return (loop = E.raf(tick));   // câu thật chưa started: giữ nguyên (chưa tô từ nào), chờ giọng
    const ms = now - j.t0 - j.off + LEAD;
    setIdx(j, wordAt(j.tl.at, ms));
    if (j.virtual && ms > j.tl.total + TAIL) return end(j, false);
    loop = E.raf(tick);
  }
  const kick = () => cur && !cur.done && !loop && (loop = E.raf(tick));
  const stopLoop = () => (loop && E.caf(loop), (loop = 0));
  function play(j) {
    E.clear(restT);
    E.clear(prevT);
    const adopt = cur && cur.preview && !cur.done && cur.text === j.text && cur.lang === j.lang;   // câu xem trước trùng câu sắp đọc: giữ chữ, chỉ chạy lại tô sáng
    if (cur && cur !== j) cur.done = true;
    stopLoop();
    j.chunks = adopt ? cur.chunks : chunk(j.words, view.cap(j.lang));
    j.tl = timeline(j.words, j.lang, j.rate * (j.virtual ? 1.1 : 1), k);
    j.t0 = E.now();
    j.off = j.virtual || j.started || j.preview ? 0 : START_WAIT;
    cur = j;
    if (adopt) (j.page = 0), setIdx(j, -1, true);
    else show(j, 0, swap ? "swap" : "next");
    swap = false;
    kick();
  }
  function end(j, real) {
    if (j !== cur || j.done) return;
    stopLoop();
    if (real && !j.bd && j.started && j.words.length >= 4) k = calibrate(k, E.now() - j.t0, j.tl.total);
    j.done = true;
    setIdx(j, j.words.length - 1);
    view.mark(j.words.length);   // tất cả đã đọc
    if (vq.length) E.set(() => !vq[0]?.dead && vq.length && play(vq.shift()), GAP);
    else if (closed) restT = E.set(() => cur === j && view.rest(), 420);
  }
  function enqueue(j) {
    if (j.dead) return;
    if (!j.virtual) {
      vq = [];
      return play(j);
    }
    if (cur && cur.virtual && !cur.done && !cur.preview) vq.push(j);
    else play(j);
  }
  const api = {
    k: () => k,
    get current() {
      return cur;
    },
    /* giọng bắt đầu đọc một câu. Trả hooks: start (onstart), boundary(ev), end (onend), skip (máy không đọc được -> chạy phụ đề ảo theo tốc độ đọc) */
    startSpeak(text, o) {
      const j = job(text, o);
      closed = false;
      E.micro(() => enqueue(j));
      return {
        start() {
          if (j.started) return;
          j.started = true;
          j.off = 0;
          if (j === cur && !j.bd) j.t0 = E.now() - (j.idx >= 0 ? j.tl.at[j.idx] : 0);   // giọng thật bắt đầu: tính từ từ 0 (hoặc giữ từ đang sáng nếu đã chạy ước lượng do chờ quá lâu), không lùi
        },
        /* đoạn thứ 2+ của câu trộn Việt/Anh bắt đầu phát, ở vị trí ký tự `at` của câu: đặt lại đồng hồ cho từ đang sáng = từ tại `at` (không lùi) */
        seg(at) {
          if (j !== cur || j.done || !j.started) return;
          const i = Math.max(j.idx, wordAtChar(j.words, at | 0));
          j.off = 0;
          j.t0 = E.now() - j.tl.at[i];
          if (j.bd) j.lastB = E.now();
          setIdx(j, i);
          kick();
        },
        boundary(ev) {
          if (j !== cur || j.done || !ev || (ev.name && ev.name !== "word")) return;
          j.bd = true;
          j.lastB = E.now();
          j.tgt = wordAtChar(j.words, ev.charIndex | 0);
          kick();   // gom: nhiều sự kiện trong một khung chỉ vẽ một lần
        },
        end: () => end(j, true),
        skip() {
          j.virtual = true;
        },
      };
    },
    /* chữ stream tới: nếu giọng chưa kịp đọc sau PREVIEW ms thì hiện trước câu đầu (mờ), giọng bắt đầu thì nhận lại đúng chỗ */
    appendText(d, o) {
      buf += d || "";
      if (o && o.lang) lang0 = o.lang;
      if (cur || prevT) return;
      prevT = E.set(() => {
        prevT = 0;
        if (cur || !buf.trim()) return;
        const first = (o && o.first ? o.first(buf) : buf).trim();
        const j = job(first, { lang: lang0 });
        j.virtual = j.preview = true;
        play(j);
        stopLoop();   // xem trước: không chạy tô sáng, chờ giọng
      }, PREVIEW);
    },
    /* bản cuối của lượt; replace=true: câu cũ thay bằng bản an toàn -> rời đi kiểu mờ tan, câu mới vào mượt */
    setText(full, o) {
      buf = String(full || "");
      if (o && o.replace) {
        swap = true;
        api.halt();
        view.leave("swap");
        cur = null;
      }
    },
    /* hết lượt (giọng đọc xong mọi câu): khi câu cuối xong thì cả trang sáng lại để đọc thong thả */
    finish() {
      closed = true;
      if ((!cur || cur.done) && !vq.length) (E.clear(restT), (restT = E.set(() => view.rest(), 300)));
    },
    /* dừng giọng (người học nói / tab ẩn / nghe lại): giữ chữ, bỏ tô sáng */
    halt() {
      stopLoop();
      vq.forEach((x) => (x.dead = true));
      vq = [];
      if (cur && !cur.done) cur.done = true;
      if (cur) view.rest();
    },
    clear() {
      api.halt();
      E.clear(prevT);
      E.clear(restT);
      prevT = 0;
      buf = "";
      cur = null;
      view.leave("clear");
    },
    think(on) {
      if (on) api.clear();
    },
  };
  return api;
}
/* chữ người học đang nói (.rp-me): set(text, finLen, live) */
export const live = (el, lang) => createLive(el, (t) => tokenize(t, lang));
/* gắn vào phần tử phụ đề (.rp-sub) */
export function create(el, env) {
  return createModel(createView(el), env);
}

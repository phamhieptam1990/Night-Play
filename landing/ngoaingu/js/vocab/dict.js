/* Chuỗi tra cứu (dừng ở lớp đầu tiên có kết quả): 1) chủ đề tự soạn 2) gói offline data/dict/ (tải lười từng mảnh) 3) API trình duyệt (<=3 giây, có cache) 4) "chưa có" + gợi ý gần giống.
   Lớp AI (backend) để giai đoạn sau: chỉ cần thêm một nguồn ở lookup(). */
import { shardKey, shardFile } from "./shard-key.js";
import { detect, strip, hira, forms, lev, romajiToKana } from "./normalize.js";
import { withPivot } from "./pivot.js";
import { withCefrVi, sugCefrVi } from "./cefr-vi.js";
import { viCards } from "./vi-rev.js";
const D = "/ngoaingu/data/",
  cache = new Map();
let topics = null,
  concepts = null,
  meta = null;
const jget = async (u) => {
  if (cache.has(u)) return cache.get(u);
  const p = fetch(u)
    .then((r) => {
      if (!r.ok) throw new Error(u);
      return r.json();
    })
    .catch(() => null);
  cache.set(u, p);
  return p;
};
export async function loadTopics() {
  if (topics) return topics;
  const [a, b] = await Promise.all([jget(D + "vocab/topics.json"), jget(D + "vocab/topics-ja-ko.json")]);
  topics = ((a && a.topics) || []).map((t) => ({
    id: t.id,
    title: t.title,
    concepts: t.words.en.map((w, i) => {
      const sp = b && b[t.id] ? { ja: (b[t.id].ja[i] || "|").split("|"), ko: (b[t.id].ko[i] || "|").split("|") } : null;
      return {
        topic: t.id,
        en: { w: w[0] },
        pos: w[1],
        vi: w[2],
        ex: w[3],
        ja: sp && { w: sp.ja[0], r: sp.ja[1] },
        ko: sp && { w: sp.ko[0], r: sp.ko[1] },
      };
    }),
  }));
  concepts = topics.flatMap((t) => t.concepts);
  return topics;
}
/* concept -> mục hiển thị cho ngôn ngữ nền `base`, kèm bản tương đương ở hai ngôn ngữ còn lại */
export function entryOf(c, base) {
  const x = c[base];
  if (!x) return null;
  const tr = {};
  ["en", "ja", "ko"].forEach((l) => {
    if (l !== base && c[l]) tr[l] = { w: c[l].w, r: c[l].r || "" };
  });
  return {
    lang: base,
    w: x.w,
    r: x.r || "",
    pos: c.pos,
    vi: c.vi,
    ex: base === "en" ? c.ex : "",
    gloss: base === "en" ? "" : c.en.w,
    tr,
    topic: c.topic,
    src: "topic",
  };
}
async function metaOf() {
  return meta || (meta = (await jget(D + "dict/meta.json")) || {});
}
async function shard(lang, key) {
  const m = await metaOf();
  if (!m[lang] || !m[lang][key]) return [];
  return (await jget(D + "dict/" + shardFile(lang, key))) || [];
}
const fromRow = (lang, r) => ({
  lang,
  w: r[0],
  r: lang === "ko" ? r[4] || "" : r[1] || "",
  pos: r[2],
  gloss: r[3],
  vi: "",
  ex: "",
  tr: {},
  src: "dict",
});
const norm = (lang, s) => (lang === "ja" ? hira(s) : String(s).toLowerCase());
async function dictFind(lang, cands, prefixQ, limit) {
  const keys = new Set(cands.map((c) => shardKey(lang, c))),
    rows = [];
  for (const k of keys) (await shard(lang, k)).forEach((r) => rows.push(r));
  const ex = [],
    pre = [],
    cs = new Set(cands.map((c) => norm(lang, c)));
  rows.forEach((r) => {
    const w = norm(lang, r[0]),
      rd = lang === "ja" ? hira(r[1] || "") : (r[4] || "").toLowerCase();
    if (cs.has(w) || cs.has(rd)) ex.push(fromRow(lang, r));
    else if (prefixQ && (w.indexOf(prefixQ) === 0 || (rd && rd.indexOf(prefixQ) === 0))) pre.push(fromRow(lang, r));
  });
  return { ex, pre: pre.slice(0, limit) };
}
function merge(list) {
  /* gộp mục dict vào mục chủ đề cùng từ (giữ vi/ex/tr của chủ đề, thêm IPA/nghĩa Anh của dict) */
  const out = [];
  list.forEach((e) => {
    const o = out.find((x) => x.lang === e.lang && x.w === e.w);
    if (o) {
      o.r = o.r || e.r;
      o.gloss = o.gloss || e.gloss;
      o.pos = o.pos || e.pos;
    } else out.push(e);
  });
  return out;
}
async function api(lang, w) {
  const k = "ng-api|" + lang + "|" + w;
  try {
    const c = JSON.parse(localStorage.getItem(k) || "null");
    if (c) return c;
  } catch (e) {}
  const ctl = new AbortController(),
    t = setTimeout(() => ctl.abort(), 3000);
  let e = null;
  try {
    if (lang === "en") {
      const j = await (await fetch("https://api.dictionaryapi.dev/api/v2/entries/en/" + encodeURIComponent(w), { signal: ctl.signal })).json();
      if (Array.isArray(j)) {
        const m = j[0],
          s = (m.meanings || [])[0] || {},
          d = (s.definitions || [])[0] || {};
        e = {
          lang,
          w: m.word,
          r: m.phonetic || ((m.phonetics || []).find((p) => p.text) || {}).text || "",
          pos: s.partOfSpeech || "",
          gloss: d.definition || "",
          vi: "",
          ex: d.example || "",
          tr: {},
          src: "api",
        };
      }
    } else {
      const j = await (await fetch("https://en.wiktionary.org/api/rest_v1/page/definition/" + encodeURIComponent(w), { signal: ctl.signal })).json();
      const s = (j[lang] || [])[0];
      if (s)
        e = {
          lang,
          w,
          r: "",
          pos: s.partOfSpeech || "",
          gloss: String((s.definitions[0] || {}).definition || "").replace(/<[^>]+>/g, ""),
          vi: "",
          ex: "",
          tr: {},
          src: "api",
        };
    }
  } catch (x) {
  } finally {
    clearTimeout(t);
  }
  if (e) {
    try {
      localStorage.setItem(k, JSON.stringify(e));
    } catch (x) {}
  }
  return e;
}
/* loại từ / mạo từ tiếng Việt đứng trước danh từ: "con gà", "cái bàn", "quả táo" -> tra theo "gà", "bàn", "táo" */
const VI_CLS = /^(con|cai|chiec|qua|trai|cay|bong|hoa|chu|nguoi|mot|nhung|cac|moi|the|a|an)\s+/;
const VI_CLSR = /^(con|cái|chiếc|quả|trái|cây|bông|chú|người|một|những|các|mỗi|the|a|an)\s+/;
const rawVi = (x) => String(x || "").toLowerCase().normalize("NFC").replace(/\s+/g, " ").trim();
/* exact=true: khớp NGUYÊN VĂN CÓ DẤU, theo cả nghĩa/cụm (không khớp một phần, không bỏ dấu) */
const reverse = (q, exact) => {
  const nz = exact ? rawVi : strip, full = nz(q);
  let s = full;
  const CL = exact ? VI_CLSR : VI_CLS;
  while (CL.test(s) && s.replace(CL, "").length > 0) s = s.replace(CL, "");
  /* khớp theo TỪ nguyên vẹn (không để "con ga" khớp nhầm "con gai"); từ đơn dài >2 ký tự vẫn cho khớp một phần như cũ */
  const hit = (k) => (c) => {
    const v = nz(c.vi),
      parts = v.split(/\s*[,;/]\s*/);
    if (parts.indexOf(k) >= 0) return true;
    if (exact === 1) return false;   /* vòng 1: chỉ khi CẢ nghĩa/cụm trùng ("phấn" không khớp "phấn khích") */
    if ((" " + v + " ").replace(/[,;/]/g, " ").indexOf(" " + k + " ") >= 0) return true;
    return !exact && k.indexOf(" ") < 0 && k.length > 2 && v.indexOf(k) >= 0;
  };
  let r = concepts.filter(hit(full));
  if (!r.length && s !== full) r = concepts.filter(hit(s));
  return r.map((c) => entryOf(c, "en"));
};
/* lookup(q, filter) -> {list, kind:"exact"|"reverse"|"prefix"|"none", near:[...]} ; không bao giờ ném lỗi */
/* KO bằng romanization (gomapseumnida -> 고맙습니다): nạp mọi mảnh KO (~1,5MB) khi cần, so khớp trường romanization */
const rom = (x) =>
  String(x || "")
    .toLowerCase()
    .replace(/[^a-z]/g, "");
async function koByRoman(q) {
  const k = rom(q);
  if (!k) return { ex: [], pre: [] };
  const m = await metaOf(),
    ex = [],
    pre = [];
  concepts.forEach((c) => {
    if (c.ko && rom(c.ko.r) === k) ex.push(entryOf(c, "ko"));
  });
  for (const key of Object.keys(m.ko || {})) {
    for (const r of await shard("ko", key)) {
      const rr = rom(r[4]);
      if (rr === k) ex.push(fromRow("ko", r));
      else if (pre.length < 6 && rr.indexOf(k) === 0 && k.length >= 3) pre.push(Object.assign(fromRow("ko", r), { prefix: true }));
    }
  }
  return { ex: merge(ex), pre };
}
/* nghĩa tiếng Việt tự động (MyMemory, dịch máy) cho từ ngoài chủ đề: <=3 giây, cache localStorage; trả "" nếu không có */
export async function autoVi(text) {
  text = String(text || "")
    .split(";")[0]
    .replace(/^to\s+/i, "")
    .trim()
    .slice(0, 160);
  if (!text) return "";
  const k = "ng-mm|" + text;
  try {
    const c = localStorage.getItem(k);
    if (c !== null) return c;
  } catch (e) {}
  const ctl = new AbortController(),
    t = setTimeout(() => ctl.abort(), 3000);
  let out = "";
  try {
    const j = await (
      await fetch("https://api.mymemory.translated.net/get?q=" + encodeURIComponent(text) + "&langpair=en|vi", { signal: ctl.signal })
    ).json();
    const v = j && j.responseData && j.responseData.translatedText;
    if (v && !/MYMEMORY|INVALID|QUERY LENGTH/i.test(v) && v.toLowerCase() !== text.toLowerCase()) out = v.replace(/^[\s\-–.]+|[\s.]+$/g, "");
  } catch (e) {
  } finally {
    clearTimeout(t);
  }
  try {
    localStorage.setItem(k, out);
  } catch (e) {}
  return out;
}
/* ví dụ có bản dịch tiếng Việt (Tatoeba): chỉ gắn khi từ chưa có ví dụ riêng của chủ đề */
async function exOf(lang, w) {
  const m = await metaOf(),
    k = shardKey(lang, w);
  if (!m.ex || !m.ex[lang] || !m.ex[lang][k]) return null;
  const sh = await jget(D + "dict/ex-" + shardFile(lang, k));
  return (sh && sh[lang === "en" ? String(w).toLowerCase() : w]) || null;
}
async function withEx(list) {
  for (const e of list) {
    if (e.ex || e.exvi) continue;
    const p = await exOf(e.lang, e.w);
    if (p) {
      e.ex = p[0];
      e.exvi = p[1];
      e.exlang = e.lang;
    }
  }
  return list;
}
/* lookup có gắn bản tương đương Anh–Nhật–Hàn (tra chéo) cho kết quả từ điển */
export async function lookup(q, filter) {
  const r = await lookup0(q, filter);
  await withPivot(r.list);
  await withCefrVi(r.list);   /* từ ngoài chủ đề: nghĩa Việt từ bộ CEFR */
  return r;
}
async function lookup0(q, filter) {
  await loadTopics();
  q = String(q || "").trim();
  if (!q) return { list: [], kind: "none", near: [] };
  const VI = /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i.test(q);
  let L = filter && filter !== "all" ? [filter] : null,
    d = VI ? "?" : detect(q),
    kana = "";
  if (!L) {
    L = d === "?" ? [] : [d];
    if (d === "en") {
      kana = romajiToKana(q);
      L = ["en"].concat(kana ? ["ja"] : []);
    }
  }
  const list = [];
  if (filter === "ko" && d === "en") {
    const r = await koByRoman(q);
    const out = r.ex.length ? r.ex : r.pre;
    if (out.length) return { list: out, kind: r.ex.length ? "exact" : "prefix", near: [] };
  }
  for (const l of L) {
    const qq = l === "ja" && detect(q) === "en" ? kana || romajiToKana(q) : q;
    if (!qq) continue;
    const fm = forms(l, qq).map((x) => (l === "ja" ? hira(x) : x)),
      set = new Set(fm.map((x) => norm(l, x)));
    concepts.forEach((c) => {
      const x = c[l];
      if (x && (set.has(norm(l, x.w)) || (x.r && set.has(norm(l, x.r))) || (l === "ko" && x.r && set.has(x.r.replace(/ /g, "")))))
        list.push(entryOf(c, l));
    });
    const r = await dictFind(l, fm, norm(l, qq), 6);
    r.ex.forEach((e) => list.push(e));
    if (!list.some((e) => e.lang === l) && r.pre.length) r.pre.forEach((e) => list.push(Object.assign(e, { prefix: true })));
  }
  let out = merge(list);
  if (out.length) return { list: await withEx(out), kind: out.every((e) => e.prefix) ? "prefix" : "exact", near: [] };
  if (d === "en" && (!filter || filter === "all")) {
    const r = await koByRoman(q);
    const o2 = r.ex.length ? r.ex : r.pre;
    if (o2.length) return { list: o2, kind: r.ex.length ? "exact" : "prefix", near: [] };
  }
  /* tiếng Việt CÓ DẤU: khớp nguyên văn có dấu (chủ đề, rồi chỉ mục vi-rev) trước mọi lớp lỏng/bỏ dấu */
  if (VI) {
    const ex = reverse(q, 1);
    if (ex.length) return { list: ex, kind: "reverse", near: [] };
    const x = await viCards(q, filter, rawVi(q), VI_CLSR, lookup0, merge, true);
    if (x) return x;
    const ex2 = reverse(q, 2);   /* vòng 2: từ nguyên vẹn nằm trong cụm có dấu ("khoá kéo") */
    if (ex2.length) return { list: ex2, kind: "reverse", near: [] };
  }
  const rv = d === "en" || d === "?" ? reverse(q) : [];
  if (rv.length) return { list: rv, kind: "reverse", near: [] };
  const vr = async () => viCards(q, filter, strip(q), VI_CLS, lookup0, merge);   /* lớp 2: nghĩa Việt từ bộ CEFR/JLPT/TOPIK */
  if (VI || /\s/.test(q)) { const x = await vr(); if (x) return x; }
  if (VI) return { list: [], kind: "none", near: [] };
  for (const l of L.length ? L : ["en"]) {
    const e = await api(l, forms(l, q)[0] || q);
    if (e) return { list: [e], kind: "exact", near: [] };
  }
  { const x = await vr(); if (x) return x; }
  return { list: [], kind: "none", near: await nearby(q, L.length ? L[0] : "en") };
}
async function nearby(q, lang) {
  const w = norm(lang, q),
    pool = [];
  const rows = await shard(lang, shardKey(lang, w));
  rows.forEach((r) => pool.push(r[0]));
  concepts.forEach((c) => {
    if (c[lang]) pool.push(c[lang].w);
  });
  return [...new Set(pool)]
    .map((x) => [x, lev(norm(lang, x), w)])
    .filter((a) => a[1] <= 2 && a[0] !== q)
    .sort((a, b) => a[1] - b[1])
    .slice(0, 5)
    .map((a) => a[0]);
}
/* gợi ý khi gõ: tối đa 8, ưu tiên từ chủ đề rồi gói offline */
export async function suggest(q, filter) {
  await loadTopics();
  q = String(q || "").trim();
  if (!q) return [];
  const d = detect(q),
    L = filter && filter !== "all" ? [filter] : d === "?" ? [] : [d],
    out = [],
    seen = new Set(),
    s = norm(L[0] || "en", q);
  const push = (e) => {
    const k = e.lang + e.w;
    if (!seen.has(k) && out.length < 8) {
      seen.add(k);
      out.push({ lang: e.lang, w: e.w, r: e.r || "", gloss: e.vi || e.gloss || "" });
    }
  };
  if (!L.length) {
    reverse(q).slice(0, 8).forEach(push);
    return out;
  }
  for (const l of L) {
    const ss = norm(l, q);
    concepts.forEach((c) => {
      const x = c[l];
      if (x && (norm(l, x.w).indexOf(ss) === 0 || (x.r && norm(l, x.r).indexOf(ss) === 0))) push(entryOf(c, l));
    });
  }
  for (const l of L) {
    if (out.length >= 8) break;
    const r = await dictFind(l, [norm(l, q)], norm(l, q), 8);
    r.pre.concat(r.ex).forEach((e) => push(e));
  }
  if (d === "en" && !out.length) {
    const kk = romajiToKana(q);
    if (kk) {
      const r = await dictFind("ja", [kk], kk, 6);
      r.pre.concat(r.ex).forEach((e) => push(e));
    }
  }
  return sugCefrVi(out);
}

/* số từ trong gói offline (unique, do bộ sinh ghi vào meta.count) + từ chủ đề */
export async function counts() {
  const m = await metaOf(),
    c = Object.assign({}, m.count || {}),
    n = concepts ? concepts.length : 0;
  ["en", "ja", "ko"].forEach((l) => {
    if (c[l] == null) c[l] = Object.keys(m[l] || {}).reduce((a, k) => a + m[l][k], 0);
    c[l] = Math.max(c[l], n);
  });
  return c;
}

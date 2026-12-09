/* Bộ "Theo cấp" cho tiếng Nhật (JLPT N5–N1) và tiếng Hàn (TOPIK 1–6) trên khung level-pack.js.
   Cấp là ƯỚC LƯỢNG (không phải danh sách chính thức); dữ liệu bản nháp. Xem docs/PLAN-NGOAINGU-JLPT-TOPIK-CHOT.md. */
import { el } from "./vocab-dom.js";
import * as LP from "./level-pack.js";
const T2 = (vi, en) => (ui) => (ui === "vi" ? vi : en);
const COMMON = {
  vi: { words: "từ", find: "Lọc trong cấp này…", more: "Xem thêm", empty: "Không có từ nào khớp.", listen: "Nghe", fail: "Không tải được dữ liệu." },
  en: { words: "words", find: "Filter this level…", more: "Show more", empty: "No matching words.", listen: "Listen", fail: "Could not load data." },
};
const LANG = { vi: "vi", en: "en" };
const TXT = {
  jlpt: {
    vi: { title: "Theo cấp JLPT", hint: "Từ tiếng Nhật theo cấp tham khảo N5 (dễ nhất) đến N1. Cấp là ước lượng theo tần suất, không phải danh sách chính thức của JLPT.", draft: "Bản nháp: nghĩa, ví dụ và furigana do AI soạn, đang chờ người bản ngữ rà.", furi: "Furigana", romaji: "Romaji" },
    en: { title: "By JLPT level", hint: "Japanese words by reference level N5 (easiest) to N1. Levels are frequency-based estimates, not the official JLPT list.", draft: "Draft: meanings, examples and furigana are AI-written, awaiting native review.", furi: "Furigana", romaji: "Romaji" },
  },
  topik: {
    vi: { title: "Theo cấp TOPIK", hint: "Từ tiếng Hàn theo cấp tham khảo TOPIK 1 (dễ nhất) đến 6. Cấp là ước lượng theo danh sách của Viện Quốc ngữ, không phải danh sách chính thức của kỳ thi.", draft: "Bản nháp: nghĩa và ví dụ do AI soạn, đang chờ người bản ngữ rà." },
    en: { title: "By TOPIK level", hint: "Korean words by reference level TOPIK 1 (easiest) to 6. Levels are estimates based on the National Institute of Korean Language list, not the official exam list.", draft: "Draft: meanings and examples are AI-written, awaiting native review." },
  },
};
export const packTitle = (k, ui) => TXT[k][LANG[ui] || "en"].title;
const tx = (k) => (ui) => ({ ...COMMON[LANG[ui] || "en"], ...TXT[k][LANG[ui] || "en"] });
/* <ruby> từ câu dạng {漢字|かな}; bỏ furigana nếu ruby=false */
export function ruby(exF, on) {
  const f = document.createDocumentFragment();
  String(exF).split(/(\{[^|}]+\|[^}]+\})/).forEach((p) => {
    const m = /^\{([^|]+)\|(.+)\}$/.exec(p);
    if (!m) return p && f.append(p);
    if (!on) return f.append(m[1]);
    const r = el("ruby");
    r.append(m[1], el("rt", "", m[2]));
    f.append(r);
  });
  return f;
}
const JINFO = {
  N5: T2(["Sơ cấp", "Chào hỏi, đồ vật, số đếm, việc hằng ngày"], ["Beginner", "Greetings, objects, numbers, daily life"]),
  N4: T2(["Cơ bản", "Mua sắm, đi lại, nói về kế hoạch"], ["Basic", "Shopping, travel, plans"]),
  N3: T2(["Trung cấp", "Hội thoại thường ngày, ý kiến, bản tin đơn giản"], ["Intermediate", "Everyday talk, opinions, simple news"]),
  N2: T2(["Trên trung cấp", "Công việc, báo chí, ý trừu tượng"], ["Upper-intermediate", "Work, news, abstract ideas"]),
  N1: T2(["Cao cấp", "Văn bản học thuật, sắc thái tinh tế"], ["Advanced", "Academic text, nuance"]),
};
const KINFO = {
  1: T2(["Sơ cấp 1", "Từ sống còn: chào hỏi, đồ vật, số, thời gian"], ["Beginner 1", "Survival words: greetings, objects, numbers, time"]),
  2: T2(["Sơ cấp 2", "Mua sắm, đi lại, sinh hoạt hằng ngày"], ["Beginner 2", "Shopping, travel, daily routine"]),
  3: T2(["Trung cấp 3", "Công việc, sở thích, kể chuyện"], ["Intermediate 3", "Work, hobbies, storytelling"]),
  4: T2(["Trung cấp 4", "Xã hội, tin tức, nêu ý kiến"], ["Intermediate 4", "Society, news, opinions"]),
  5: T2(["Cao cấp 5", "Chủ đề chuyên sâu, văn viết"], ["Advanced 5", "Specialised topics, writing"]),
  6: T2(["Cao cấp 6", "Từ học thuật, thành ngữ, sắc thái"], ["Advanced 6", "Academic words, idioms, nuance"]),
};
const opt = { furi: true, ro: false };
const JLPT = {
  id: "jlpt", dir: "ja-jlpt", levels: ["N5", "N4", "N3", "N2", "N1"], icon: "lv-cefr", lang: "ja", st: { lvl: "N5", n: 60, q: "" },
  tx: tx("jlpt"),
  info: (ui, l) => JINFO[l](ui),
  match: (e, q) => [e.w, e.r, e.ro].some((s) => s && s.toLowerCase().indexOf(q) === 0) || e.vi.toLowerCase().indexOf(q) >= 0,
  row: (e, ui, pack) => {
    const li = LP.row(e.w, "", e.exVi, [opt.ro ? e.ro : e.r, e.pos], e.vi, pack, ui, e.r);
    li.querySelector(".vcf-ex").replaceChildren(ruby(e.exF || e.ex, opt.furi));
    li.querySelector(".vcf-ex").lang = "ja";
    li.querySelector(".vcf-w").lang = "ja";
    return li;
  },
  extra: (C, host, pack, redraw) => {
    const T = pack.tx(C.ui),
      bar = el("div", "vs-filters");
    [["furi", "furi"], ["ro", "romaji"]].forEach(([k, label]) => {
      const b = el("button", "vs-chip" + (opt[k] ? " on" : ""), T[label]);
      b.type = "button";
      b.setAttribute("aria-pressed", opt[k]);
      b.onclick = () => ((opt[k] = !opt[k]), b.classList.toggle("on", opt[k]), b.setAttribute("aria-pressed", opt[k]), redraw());
      bar.appendChild(b);
    });
    return bar;
  },
};
const TOPIK = {
  id: "topik", dir: "ko-topik", levels: ["1", "2", "3", "4", "5", "6"], icon: "lv-cefr", lang: "ko", st: { lvl: "1", n: 60, q: "" },
  tx: tx("topik"),
  info: (ui, l) => KINFO[l](ui),
  match: (e, q) => [e.w, e.rom, e.hanja].some((s) => s && s.toLowerCase().indexOf(q) === 0) || e.vi.toLowerCase().indexOf(q) >= 0,
  row: (e, ui, pack) => {
    const li = LP.row(e.w, e.ex, e.exVi, [e.rom + (e.hanja ? " · " + e.hanja : ""), e.pos], e.vi, pack, ui);
    li.querySelector(".vcf-w").lang = "ko";
    li.querySelector(".vcf-ex").lang = "ko";
    return li;
  },
};
const PACKS = { jlpt: JLPT, topik: TOPIK };
export async function packView(C) {
  LP.css();
  const host = el("div", "vcf");
  C.view.replaceChildren(host);
  try {
    await LP.levelView(C, host, PACKS[C.S.tab]);
  } catch (e) {
    host.replaceChildren(el("p", "ng-hint", COMMON[LANG[C.ui] || "en"].fail));
  }
}

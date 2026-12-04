/* Màn chọn: tiếng → trình độ → bối cảnh. onStart({ lang, level, sit }). */
import { el } from "../learn/ui-parts.js";
import { icon } from "../icons.js";
const LV = ["A1", "A2", "B1"],
  ALL = { en: "English", ja: "日本語", ko: "한국어" },
  NAME = { en: ALL.en }; /* bản đầu chỉ EN; thêm ja/ko vào NAME khi người bản ngữ duyệt xong */
const KEY = "ng-rp-pref";
const pref = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}");
  } catch (e) {
    return {};
  }
};
export function setup(root, t, ui, load, onStart) {
  const P = pref(),
    S = { lang: NAME[P.lang] ? P.lang : "en", level: LV.includes(P.level) ? P.level : "A2" };
  const w = el("div", "rp-setup"),
    tabs = el("div", "ng-tabs"),
    lv = el("div", "rp-lv"),
    grid = el("div", "rp-scenes");
  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(S));
    } catch (e) {}
  };
  const sec = (title, node) => {
    const s = el("section", "rp-sec");
    s.append(el("h3", "", title), node);
    return s;
  };
  async function scenes() {
    grid.replaceChildren(el("p", "ng-hint", t("loading")));
    let data;
    try {
      data = await load(S.lang);
    } catch (e) {
      grid.replaceChildren(el("p", "ng-note", t("loadFail")));
      return;
    }
    const list = data.list;
    grid.replaceChildren(
      ...list.slice(0, 8).map((s) => {
        const b = el("button", "rp-scene");
        b.type = "button";
        b.append(icon(s.ic, 44), el("b", "", ui === "vi" ? s.t : s.te), el("small", "", ui === "vi" ? s.st : s.ste));
        b.onclick = () => onStart({ lang: S.lang, level: S.level, sit: s });
        return b;
      }),
    );
  }
  function paint() {
    tabs.replaceChildren(
      ...Object.keys(NAME).map((l) => {
        const b = el("button", "ng-tab" + (S.lang === l ? " on" : ""), NAME[l]);
        b.type = "button";
        b.lang = l;
        b.setAttribute("aria-pressed", S.lang === l);
        b.onclick = () => ((S.lang = l), save(), paint(), scenes());
        return b;
      }),
    );
    lv.replaceChildren(
      ...LV.map((k) => {
        const b = el("button", "rp-chip" + (S.level === k ? " on" : ""));
        b.type = "button";
        b.append(el("b", "", k), el("span", "", t("rp.lv." + k)));
        b.setAttribute("aria-pressed", S.level === k);
        b.onclick = () => ((S.level = k), save(), paint(), scenes());
        return b;
      }),
    );
  }
  const beta = el("p", "ng-note rp-beta", t("rp.beta"));
  beta.hidden = true;
  const origPaint = paint;
  paint = () => {
    origPaint();
    beta.hidden = S.lang === "en";
  };
  w.append(...(Object.keys(NAME).length > 1 ? [sec(t("rp.lang"), tabs), beta] : []), sec(t("rp.level"), lv), sec(t("rp.scene"), grid), el("p", "rp-priv", t("rp.privacy")));
  root.replaceChildren(w);
  paint();
  scenes();
}

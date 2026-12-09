/* Danh sách bối cảnh ở màn chọn: thẻ "Trò chuyện tự do" nổi bật ở đầu, ô tìm nhanh, phân trang 12 thẻ/trang. Thẻ gọn = .vs-topic của Kho từ vựng. */
import { el } from "../learn/ui-parts.js";
import { icon } from "../icons.js";
import { sortByLevel, freeSit } from "./rp-scenes.js";
import { drawPager } from "../pager.js";
const PAGE = 12;
const fold = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").toLowerCase();
const card = (s, ui, cls) => {
  const b = el("button", "vs-topic" + (cls ? " " + cls : "")),
    ic = el("span", "vs-ic");
  b.type = "button";
  ic.appendChild(icon(s.ic, 52));
  if (s.lv) b.appendChild(el("i", "rp-lvtag", s.lv));
  b.append(ic, el("b", "", ui === "vi" ? s.t : s.te), el("small", "", ui === "vi" ? s.st : s.ste));
  return b;
};
/* o: { data, est (trình độ ước lượng hoặc null), ui, t, ai (true|false|null = chưa biết), onPick(sit) } → trả về mảng phần tử để đặt vào khung bối cảnh */
export function sceneList(o) {
  const { data, est, ui, t, ai } = o;
  const all = sortByLevel(data.list, est);
  let q = "",
    page = 0;
  const free = card(freeSit(t, data.free), ui, "rp-free"),
    note = el("p", "ng-note rp-need", t("rp.freeNeedAi")),
    grid = el("div", "vs-topics rp-scenes"),
    pager = el("nav", "rp-pager"),
    sr = el("input", "st-search rp-search"),
    cnt = el("p", "ng-hint rp-count");
  free.querySelector("small").textContent = ai === false ? t("rp.freeNeedAi") : ui === "vi" ? t("rp.freeDesc") : "Pick any friendly topic and talk with Bubi.";
  const badge = el("span", "rp-badge", t("rp.needAi"));
  free.appendChild(badge);
  badge.hidden = ai !== false;
  free.classList.toggle("off", ai === false);
  free.onclick = () => (ai === false ? (note.hidden = false) : o.onPick(freeSit(t, data.free)));
  note.hidden = true;
  note.setAttribute("role", "status");
  sr.type = "search";
  sr.placeholder = t("st.search");
  sr.setAttribute("aria-label", t("st.search"));
  function draw() {
    const k = fold(q.trim()),
      hit = k ? all.filter((s) => fold(s.t + " " + s.te + " " + s.st).includes(k)) : all,
      pages = Math.max(1, Math.ceil(hit.length / PAGE));
    page = Math.min(page, pages - 1);
    const shown = hit.slice(page * PAGE, (page + 1) * PAGE);
    grid.replaceChildren(
      ...shown.map((s) => {
        const b = card(s, ui);
        b.onclick = () => o.onPick(s);
        return b;
      }),
    );
    if (!hit.length) grid.replaceChildren(el("p", "ng-hint", t("st.none")));
    drawPager(pager, page, pages, ui, (n) => ((page = n), draw(), pager.scrollIntoView({ block: "nearest", behavior: "smooth" })));
    cnt.textContent = t("rp.count", { n: hit.length });
  }
  sr.oninput = () => ((q = sr.value), (page = 0), draw());
  draw();
  return [free, note, sr, cnt, pager, grid];
}
/* AI có sẵn không (không dữ liệu cá nhân); null nếu không biết (host tĩnh/lỗi mạng) → vẫn cho bấm, lỗi xử lý lúc vào chat */
let st = null;
export const aiStatus = () => (st = st || probe());
async function probe() {
  const c = new AbortController(),
    to = setTimeout(() => c.abort(), 2500);
  try {
    const r = await fetch("/api/roleplay/status", { signal: c.signal });
    const j = r.ok ? await r.json() : null;
    return j && typeof j.ai === "boolean" ? j.ai : null;
  } catch (e) {
    return null;
  } finally {
    clearTimeout(to);
  }
}

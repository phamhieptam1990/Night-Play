/* Danh sách THẺ giọng trong popup "Kiểu giọng": mỗi thẻ là một giọng, bấm vào thì phát audio thu sẵn (assets/voice/<lang>/<slug>.m4a) và chọn giọng đó; nghe thử rồi mới biết chọn.
   Thẻ đầu "Theo linh vật" không có audio. cur/save do rp-voice-pick.js cấp (lưu trên máy). */
import { el } from "../learn/ui-parts.js";
import { glyph } from "./rp-glyph.js";
import { LIST, slug } from "./rp-voice-list.js";
let au = null, playing = null;
const stop = () => { if (au) { au.pause(); au = null; } if (playing) { playing.classList.remove("on"); playing = null; } };
function play(card, lang, id) {
  const was = playing === card;
  stop();
  if (was) return;   // bấm lại thẻ đang phát = dừng
  au = new Audio("/ngoaingu/assets/voice/" + lang + "/" + slug(id) + ".m4a");
  playing = card;
  card.classList.add("on");
  const end = () => playing === card && stop();
  au.onended = au.onerror = end;
  au.play().catch(end);
}
export function cardRow(t, lang, cur, save, onChange) {
  const r = el("div", "rp-vc"), lb = el("span", "rp-fs-t", t(lang === "vi" ? "rp.voiceVi" : lang === "ja" ? "rp.voiceJa" : lang === "ko" ? "rp.voiceKo" : "rp.voiceEn")),
    grid = el("div", "rp-vc-grid");
  grid.setAttribute("role", "radiogroup");
  grid.setAttribute("aria-label", lb.textContent);
  const paint = () => [...grid.children].forEach((c) => c.setAttribute("aria-checked", String(c.dataset.v === cur())));
  const mk = (id, name, sub, icon) => {   // thẻ giống .ng-plancard của trang Ngoại Ngữ: icon 3D bên trái, tên đậm + mô tả, nút phát bên phải
    const c = el("button", "rp-vc-card"), im = el("img"), tx = el("span", "rp-vc-t"), pl = el("i", "rp-vc-pl");
    im.src = "/ngoaingu/assets/icons/" + icon + ".svg";
    im.alt = "";
    im.width = im.height = 48;
    tx.append(el("b", "", name), el("small", "", sub));
    pl.append(glyph(id ? "play" : "voice", 18));
    c.type = "button";
    c.dataset.v = id;
    c.dataset.nounlock = "1";
    c.setAttribute("role", "radio");
    c.append(im, tx, pl);
    c.onclick = (e) => {
      e.stopPropagation();
      save(id);
      paint();
      id ? play(c, lang, id) : stop();
      onChange && onChange(id);
    };
    return c;
  };
  grid.append(mk("", t("rp.voiceAuto"), t("rp.voiceAutoD"), "smalltalk"));
  LIST(lang).forEach((v) => grid.append(mk(v[0], v[1], t(v[2] === "f" ? "rp.female" : "rp.male") + (v[3] ? " · " + v[3] : ""), v[2] === "f" ? "speaker" : "mic")));
  r.append(lb, grid);
  paint();
  return r;
}
export const stopSample = stop;

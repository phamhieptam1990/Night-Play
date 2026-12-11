/* Nút loa ở thanh trên (menu: Bật/Tắt tiếng, Tốc độ 1×/0.7×) + popup nhỏ "Chạm để bật tiếng" khi trình duyệt chặn tự phát tiếng. Logic mở khoá ở rp-chat.js/rp-sound.js. */
import { el } from "../learn/ui-parts.js";
import { icon } from "../icons.js";
import { glyph } from "./rp-glyph.js";
import { isMuted, setMuted } from "./rp-sound.js";
export function createSound(t, sp, box, onPick, stage, extra) {
  const btn = el("button", "rp-slow rp-snd rp-menubtn"),
    menu = el("div", "rp-menu m-menu"),
    mute = el("button", "rp-mi"),
    speed = el("button", "rp-mi"),
    scenes = el("button", "rp-mi"),
    toast = el("div", "rp-toast"),
    off = el("button", "rp-toast-off", t("rp.mute"));
  btn.type = mute.type = speed.type = scenes.type = off.type = "button";
  btn.setAttribute("aria-haspopup", "true");
  menu.hidden = toast.hidden = true;
  menu.append(mute, speed);
  if (onPick) menu.append(scenes);
  /* mục menu = ô icon + nhãn (+ giá trị bên phải); it.cls = "end" tô đỏ */
  const fill = (b, ic, label, val) => {
    const i = el("span", "rp-mi-ic");
    i.append(icon(ic, 20));
    b.replaceChildren(i, el("span", "rp-mi-t", label), ...(val ? [el("span", "rp-mi-v", val)] : []));
  };
  fill(scenes, "g-scene", t("rp.pickTitle"));
  (extra || []).forEach((it) => {   // mục thêm của màn gọi: Hội thoại, Kết thúc
    const b = el("button", "rp-mi " + (it.cls || "") + (it.info ? " info" : ""));
    b.type = "button";
    if (it.node) return menu.append(it.node);   // phần tử tự dựng (hàng chỉnh cỡ chữ)
    if (it.info) return (b.disabled = true), b.append(el("span", "rp-mi-t", it.label)), menu.append(b);   // dòng thông tin (còn bao nhiêu phút), không bấm được
    fill(b, it.ic, it.label);
    b.onclick = () => (open(false), it.fn());
    menu.append(b);
  });
  toast.setAttribute("role", "status");
  off.dataset.nounlock = "1";
  toast.append(icon("g-speaker", 22), el("span", "", t("rp.tapSound")), off);
  box.append(menu);
  (stage || box).append(toast);   // popup nằm trong dòng của màn (dưới phụ đề), không đè linh vật
  const open = (v) => {
    menu.hidden = !v;
    btn.setAttribute("aria-expanded", String(v));
  };
  function paint() {
    const m = isMuted();
    btn.replaceChildren(glyph("more", 26));   // nút menu duy nhất (gom loa, hội thoại, kết thúc)
    btn.setAttribute("aria-label", "Menu");
    fill(mute, m ? "g-mute" : "g-speaker", m ? t("rp.unmute") : t("rp.mute"));
    fill(speed, "g-speed", t("rp.speed"), sp.slow ? "0.7×" : "1×");
  }
  const setMute = (v) => {
    setMuted(v);
    if (v) sp.stop();
    hide();
    paint();
  };
  btn.onclick = (e) => (e.stopPropagation(), open(menu.hidden));
  mute.onclick = () => (setMute(!isMuted()), open(false));
  speed.onclick = () => (sp.setSlow(!sp.slow), paint(), open(false));
  scenes.onclick = () => (open(false), onPick());
  off.onclick = () => setMute(true);
  document.addEventListener("click", (e) => !menu.hidden && !menu.contains(e.target) && open(false));
  paint();
  const show = () => {
    if (isMuted()) return;
    toast.hidden = false;
    btn.classList.add("pulse");   // loa nhấp nháy nhẹ = đang bị chặn, chạm để mở
  };
  const hide = () => ((toast.hidden = true), btn.classList.remove("pulse"));
  return { btn, show, hide, paint };
}

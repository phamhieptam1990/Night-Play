/* LUÔN hiện. Khách mới: chọn tuổi + tính cách rồi bấm chơi. Khách cũ (đã chọn trước đó): ẩn hết phần chọn, chỉ linh vật + thanh tải, tự vào chat khi tải xong.
   Màn chào trước cuộc gọi, KHÔNG chữ hiển thị: linh vật + thanh tiến độ thật (dữ liệu/AI/giọng/mô hình), chọn tuổi bằng hai thẻ lớn, chọn tính cách bằng lưới avatar,
   nút tròn "chơi" mở khi đã chọn tuổi VÀ tải xong. Nhãn chỉ ở aria-label/title. tasks: [{ k: khoá i18n, p: Promise }]; việc lỗi vẫn tính là xong (có chế độ dự phòng). */
import { el } from "../learn/ui-parts.js";
import { getAge, setAge } from "./rp-age.js";
import { personaRow, getPersona } from "./rp-persona.js";
import { KID, TEEN } from "./rp-svg.js";
import { unlockAudio } from "./rp-sound.js";
import { inlineMas } from "./rp-mas-inline.js";

export let tapped = false;   // true nếu người học vừa BẤM nút chơi ở màn chào → đã có cử chỉ, màn gọi khỏi hiện cổng bắt đầu
const SEEN = "ng-rp-welcomed";   // đã qua màn chọn lần đầu
const seen = () => {
  try {
    return localStorage.getItem(SEEN) === "1";
  } catch (e) {
    return false;
  }
};
const markSeen = () => {
  try {
    localStorage.setItem(SEEN, "1");
  } catch (e) {}
};
/* trình duyệt chỉ cho phát tiếng sau một lần chạm của người dùng; chưa từng chạm (hoặc không biết) → khách cũ cũng phải bấm nút chơi, không tự vào */
const activated = () => typeof navigator !== "undefined" && !!navigator.userActivation && navigator.userActivation.hasBeenActive;
const R = 46,
  C = 2 * Math.PI * R;   // chu vi vòng tiến độ (viewBox 100)
const RING =
  '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><defs><linearGradient id="rpWlG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8b6bff"/><stop offset=".55" stop-color="#4f8bff"/><stop offset="1" stop-color="#4fd1c5"/></linearGradient></defs>' +
  '<circle class="rp-wl-track" cx="50" cy="50" r="' + R + '"/>' +
  '<circle class="rp-wl-spin" cx="50" cy="50" r="' + R + '"/>' +
  '<circle class="rp-wl-arc" cx="50" cy="50" r="' + R + '" stroke-dasharray="' + C.toFixed(2) + '" stroke-dashoffset="' + C.toFixed(2) + '"/></svg>';
const AGES = [["kid", KID, "<13", "rp.ageKid"], ["teen", TEEN, "13+", "rp.ageTeen"]];
const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" fill="currentColor"/></svg>';

export function welcome({ t, ui, tasks }) {
  return new Promise((done) => {
    const wrap = el("div", "rp-welcome"),
      box = el("div", "rp-wl-box"),
      mas = el("div", "rp-wl-mas"),
      bar = el("div", "rp-wl-ring"),
      status = el("span", "rp-wl-sr"),
      go = el("button", "rp-wl-go"),
      ages = el("div", "rp-wl-ages");
    mas.setAttribute("aria-hidden", "true");
    inlineMas(mas, getPersona() || "buddy");   // linh vật lớn = linh vật đang chọn (Tự động → Bubi)
    bar.setAttribute("role", "progressbar");
    bar.setAttribute("aria-valuemin", "0");
    bar.setAttribute("aria-valuemax", "100");
    bar.setAttribute("aria-label", t("rp.welcomeTitle"));
    bar.innerHTML = RING;
    bar.appendChild(mas);   // linh vật nằm giữa vòng tiến độ
    const arc = bar.querySelector(".rp-wl-arc");
    status.setAttribute("role", "status");
    go.type = "button";
    go.innerHTML = PLAY;
    ages.setAttribute("role", "radiogroup");
    ages.setAttribute("aria-label", t("rp.ageTitle"));
    try {   // ?age=kid|teen (liên kết từ trang Mới / quảng cáo): chọn sẵn tuổi, giá trị khác bỏ qua; người học vẫn đổi được
      const qa = new URLSearchParams(location.search).get("age");
      if (qa === "kid" || qa === "teen") setAge(qa);
    } catch (e) {}
    let finished = 0,
      age = getAge();
    const returning = !!age && seen();   // khách cũ: không hỏi lại gì
    const ready = () => finished >= tasks.length,
      paint = () => {
        const pct = Math.max(6, Math.round((finished / Math.max(1, tasks.length)) * 100));
        arc.style.strokeDashoffset = String((C * (1 - pct / 100)).toFixed(2));
        bar.setAttribute("aria-valuenow", String(pct));
        const next = tasks.find((x) => !x.done);
        status.textContent = t(ready() ? "rp.prepDone" : next.k);
        if (returning && ready()) {   // khách cũ: đã từng chạm → tự vào (thanh chạy tới 100% trước); chưa → hiện nút chơi dưới linh vật để mở khoá tiếng
          if (activated()) return void setTimeout(enter, 350);
          if (!go.isConnected) box.append(go);
        }
        go.disabled = !(ready() && age);
        go.setAttribute("aria-label", !age ? t("rp.pickAgeFirst") : ready() ? t("rp.go") : t("rp.preparing"));
        wrap.classList.toggle("ready", ready());
        wrap.classList.toggle("need-age", !age);
        ages.querySelectorAll("button").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.v === age)));
      };
    for (const [v, face, tag, k] of AGES) {
      const b = el("button", "rp-wl-age"),
        f = el("span", "rp-wl-face");
      b.type = "button";
      b.dataset.v = v;
      b.setAttribute("role", "radio");
      b.setAttribute("aria-label", t(k));
      f.innerHTML = face;   // SVG nội bộ (rp-svg.js), không phải dữ liệu người dùng
      f.setAttribute("aria-hidden", "true");
      b.append(f, el("b", "", t(k)));   // chỉ một dòng chữ rõ nghĩa ("Dưới 13 tuổi" / "Từ 13 tuổi trở lên"), bỏ nhãn "<13" / "13+"
      b.onclick = () => ((age = v), setAge(v), paint());
      ages.appendChild(b);
    }
    tasks.forEach((x) => {
      const fin = () => ((x.done = true), finished++, paint());
      Promise.resolve(x.p).then(fin, fin);
    });
    let entered = false;
    const enter = () => {
      if (entered) return;
      entered = true;
      markSeen();
      unlockAudio();   // đang trong cử chỉ bấm → mở khoá speechSynthesis (iOS cần speak() ngay trong cử chỉ)
      wrap.remove();
      done(age);
    };
    go.onclick = () => !go.disabled && ((tapped = true), enter());
    box.append(bar, status);
    if (!returning) box.append(ages, personaRow(ui, t, true, (id) => inlineMas(mas, id || "buddy")), go);
    wrap.appendChild(box);
    document.body.appendChild(wrap);
    paint();
    if (!returning) ages.querySelector("button").focus();
  });
}

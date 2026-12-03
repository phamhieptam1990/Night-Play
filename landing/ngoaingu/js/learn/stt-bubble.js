/* Bong bóng "đang nghe": hiện chữ nhận dạng trực tiếp (interim) khi bật micro. Dùng chung cho mọi micro của trang Ngoại Ngữ (Speech.listen tự gọi). */
const isEn = () => /^en/i.test(document.documentElement.lang || "");
const TXT = () => (isEn() ? { label: "Listening", ph: "Say your answer…", stop: "Stop" } : { label: "Đang nghe", ph: "Hãy nói câu trả lời…", stop: "Dừng" });
let root = null,
  label = null,
  txt = null,
  stopBtn = null,
  onStop = null;
function ensureCss() {
  if (document.getElementById("stt-bubble-css")) return;
  const l = document.createElement("link");
  l.id = "stt-bubble-css";
  l.rel = "stylesheet";
  l.href = "/ngoaingu/css/stt-bubble.css";
  document.head.appendChild(l);
}
function build() {
  ensureCss();
  const mk = (tag, cls, parent) => {
    const e = document.createElement(tag);
    e.className = cls;
    if (parent) parent.appendChild(e);
    return e;
  };
  root = mk("div", "stt-bubble");
  root.setAttribute("role", "status");
  root.setAttribute("aria-live", "polite");
  const top = mk("div", "stt-top", root);
  mk("span", "stt-dot", top).setAttribute("aria-hidden", "true");
  label = mk("span", "stt-label", top);
  txt = mk("p", "stt-text", root);
  const foot = mk("div", "stt-foot", root),
    wave = mk("span", "stt-wave", foot);
  wave.setAttribute("aria-hidden", "true");
  wave.innerHTML =
    '<svg viewBox="0 0 960 36" preserveAspectRatio="none" aria-hidden="true"><path class="w1" d="M0 18.0 L6 21.4 L12 24.5 L18 26.9 L24 28.5 L30 29.0 L36 28.5 L42 26.9 L48 24.5 L54 21.4 L60 18.0 L66 14.6 L72 11.5 L78 9.1 L84 7.5 L90 7.0 L96 7.5 L102 9.1 L108 11.5 L114 14.6 L120 18.0 L126 21.4 L132 24.5 L138 26.9 L144 28.5 L150 29.0 L156 28.5 L162 26.9 L168 24.5 L174 21.4 L180 18.0 L186 14.6 L192 11.5 L198 9.1 L204 7.5 L210 7.0 L216 7.5 L222 9.1 L228 11.5 L234 14.6 L240 18.0 L246 21.4 L252 24.5 L258 26.9 L264 28.5 L270 29.0 L276 28.5 L282 26.9 L288 24.5 L294 21.4 L300 18.0 L306 14.6 L312 11.5 L318 9.1 L324 7.5 L330 7.0 L336 7.5 L342 9.1 L348 11.5 L354 14.6 L360 18.0 L366 21.4 L372 24.5 L378 26.9 L384 28.5 L390 29.0 L396 28.5 L402 26.9 L408 24.5 L414 21.4 L420 18.0 L426 14.6 L432 11.5 L438 9.1 L444 7.5 L450 7.0 L456 7.5 L462 9.1 L468 11.5 L474 14.6 L480 18.0 L486 21.4 L492 24.5 L498 26.9 L504 28.5 L510 29.0 L516 28.5 L522 26.9 L528 24.5 L534 21.4 L540 18.0 L546 14.6 L552 11.5 L558 9.1 L564 7.5 L570 7.0 L576 7.5 L582 9.1 L588 11.5 L594 14.6 L600 18.0 L606 21.4 L612 24.5 L618 26.9 L624 28.5 L630 29.0 L636 28.5 L642 26.9 L648 24.5 L654 21.4 L660 18.0 L666 14.6 L672 11.5 L678 9.1 L684 7.5 L690 7.0 L696 7.5 L702 9.1 L708 11.5 L714 14.6 L720 18.0 L726 21.4 L732 24.5 L738 26.9 L744 28.5 L750 29.0 L756 28.5 L762 26.9 L768 24.5 L774 21.4 L780 18.0 L786 14.6 L792 11.5 L798 9.1 L804 7.5 L810 7.0 L816 7.5 L822 9.1 L828 11.5 L834 14.6 L840 18.0 L846 21.4 L852 24.5 L858 26.9 L864 28.5 L870 29.0 L876 28.5 L882 26.9 L888 24.5 L894 21.4 L900 18.0 L906 14.6 L912 11.5 L918 9.1 L924 7.5 L930 7.0 L936 7.5 L942 9.1 L948 11.5 L954 14.6 L960 18.0"/><path class="w2" d="M0 25.0 L6 24.6 L12 23.5 L18 21.9 L24 20.0 L30 17.8 L36 15.6 L42 13.7 L48 12.2 L54 11.3 L60 11.0 L66 11.4 L72 12.5 L78 14.1 L84 16.0 L90 18.2 L96 20.4 L102 22.3 L108 23.8 L114 24.7 L120 25.0 L126 24.6 L132 23.5 L138 21.9 L144 20.0 L150 17.8 L156 15.6 L162 13.7 L168 12.2 L174 11.3 L180 11.0 L186 11.4 L192 12.5 L198 14.1 L204 16.0 L210 18.2 L216 20.4 L222 22.3 L228 23.8 L234 24.7 L240 25.0 L246 24.6 L252 23.5 L258 21.9 L264 20.0 L270 17.8 L276 15.6 L282 13.7 L288 12.2 L294 11.3 L300 11.0 L306 11.4 L312 12.5 L318 14.1 L324 16.0 L330 18.2 L336 20.4 L342 22.3 L348 23.8 L354 24.7 L360 25.0 L366 24.6 L372 23.5 L378 21.9 L384 20.0 L390 17.8 L396 15.6 L402 13.7 L408 12.2 L414 11.3 L420 11.0 L426 11.4 L432 12.5 L438 14.1 L444 16.0 L450 18.2 L456 20.4 L462 22.3 L468 23.8 L474 24.7 L480 25.0 L486 24.6 L492 23.5 L498 21.9 L504 20.0 L510 17.8 L516 15.6 L522 13.7 L528 12.2 L534 11.3 L540 11.0 L546 11.4 L552 12.5 L558 14.1 L564 16.0 L570 18.2 L576 20.4 L582 22.3 L588 23.8 L594 24.7 L600 25.0 L606 24.6 L612 23.5 L618 21.9 L624 20.0 L630 17.8 L636 15.6 L642 13.7 L648 12.2 L654 11.3 L660 11.0 L666 11.4 L672 12.5 L678 14.1 L684 16.0 L690 18.2 L696 20.4 L702 22.3 L708 23.8 L714 24.7 L720 25.0 L726 24.6 L732 23.5 L738 21.9 L744 20.0 L750 17.8 L756 15.6 L762 13.7 L768 12.2 L774 11.3 L780 11.0 L786 11.4 L792 12.5 L798 14.1 L804 16.0 L810 18.2 L816 20.4 L822 22.3 L828 23.8 L834 24.7 L840 25.0 L846 24.6 L852 23.5 L858 21.9 L864 20.0 L870 17.8 L876 15.6 L882 13.7 L888 12.2 L894 11.3 L900 11.0 L906 11.4 L912 12.5 L918 14.1 L924 16.0 L930 18.2 L936 20.4 L942 22.3 L948 23.8 L954 24.7 L960 25.0"/></svg>';
  stopBtn = mk("button", "stt-stop", foot);
  stopBtn.type = "button";
  mk("span", "stt-sq", stopBtn).setAttribute("aria-hidden", "true");
  stopBtn.onclick = () => onStop && onStop();
  document.body.appendChild(root);
}
/* lang: mã en|ja|ko để đặt thuộc tính lang cho chữ; stop: hàm dừng micro; opt (tuỳ chọn, dùng cho thu âm): { label, text } — nhãn tiêu đề và đoạn chữ tĩnh để đọc theo */
export function open(lang, stop, opt) {
  if (!root) build();
  onStop = stop;
  const t = TXT();
  label.textContent = (opt && opt.label) || t.label;
  stopBtn.setAttribute("aria-label", t.stop);
  stopBtn.title = t.stop;
  txt.textContent = (opt && opt.text) || t.ph;
  txt.lang = lang || "";
  root.classList.remove("has", "live");
  root.classList.toggle("static", !!(opt && opt.text));
  if (opt && opt.text) root.classList.add("has");
  root.classList.add("on");
}
export function update(text) {
  if (!root) return;
  const t = (text || "").trim();
  txt.textContent = t || TXT().ph;
  root.classList.toggle("has", !!t);
}
export function close() {
  onStop = null;
  if (root) root.classList.remove("on", "has");
}
/* đổi nhãn tiêu đề (ví dụ "Đang thu âm · 0:07") */
export function setLabel(text) {
  if (label) label.textContent = text;
}
/* mức âm lượng 0..1 từ micro thật: các vạch sóng nhảy theo giọng */
export function setLevel(v) {
  if (!root) return;
  root.classList.add("live");
  root.style.setProperty("--lv", String(Math.max(0, Math.min(1, v))));
}

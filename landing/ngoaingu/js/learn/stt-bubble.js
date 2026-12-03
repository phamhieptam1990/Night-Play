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
  for (let i = 0; i < 4; i++) mk("i", "", wave);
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

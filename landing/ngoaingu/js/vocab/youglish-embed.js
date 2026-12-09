/* YouGlish bước 2: nhúng widget ngay trong thẻ từ. Chỉ nạp script ngoài SAU khi người dùng bấm "Đồng ý" (nhớ trong localStorage, rút lại được);
   chỉ truyền từ đang tra + ngôn ngữ; lỗi/chặn mạng/quá 10 giây thì lùi về liên kết mở tab mới. Không dùng ở chế độ trẻ em (youglishRow đã ẩn). */
const KEY = "ng-yg-consent",
  SRC = "https://youglish.com/public/emb/widget.js",
  LANG = { en: "english", ja: "japanese", ko: "korean" };
let loading = null,
  seq = 0;
export const consented = () => {
  try { return localStorage.getItem(KEY) === "1"; } catch (e) { return false; }
};
const setConsent = (on) => {
  try { on ? localStorage.setItem(KEY, "1") : localStorage.removeItem(KEY); } catch (e) { /* bỏ qua */ }
};
function loadApi() {
  if (window.YG && window.YG.Widget) return Promise.resolve();
  if (loading) return loading;
  loading = new Promise((ok, no) => {
    const to = setTimeout(() => no(new Error("timeout")), 10000);
    window.onYouglishAPIReady = () => (clearTimeout(to), ok());
    const s = document.createElement("script");
    s.src = SRC;
    s.async = true;
    s.charset = "utf-8";
    s.onerror = () => (clearTimeout(to), no(new Error("blocked")));
    document.head.appendChild(s);
  }).catch((er) => ((loading = null), Promise.reject(er)));
  return loading;
}
const mk = (tag, cls, txt) => {
  const x = document.createElement(tag);
  if (cls) x.className = cls;
  if (txt != null) x.textContent = txt;
  return x;
};
/* panel: hộp mở/đóng dưới nút. Trả về { open(), close() } */
export function embedPanel(e, t, url, sync) {
  const box = mk("div", "vc-yg");
  box.hidden = true;
  const bar = mk("div", "vc-yg-bar");
  const tab = mk("a", "vc-yg-btn", t("v.yg.tab") + " ↗");
  tab.href = url;
  tab.target = "_blank";
  tab.rel = "noopener noreferrer";
  const close = mk("button", "vc-yg-btn", t("v.yg.close"));
  close.type = "button";
  const msg = mk("p", "vc-yg-msg");
  msg.setAttribute("role", "status");
  const body = mk("div", "vc-yg-body");
  bar.append(close, tab);
  box.append(msg, body, bar);
  const hide = () => ((box.hidden = true), body.replaceChildren(), sync && sync(false));
  const undo = mk("button", "vc-yg-undo", t("v.yg.revoke"));
  undo.type = "button";
  undo.onclick = () => (setConsent(false), hide());
  close.onclick = hide;
  const fail = () => {
    body.replaceChildren();
    msg.textContent = t("v.yg.fail");
  };
  function play() {
    msg.textContent = t("v.yg.loading");
    if (!undo.parentNode) bar.appendChild(undo);
    const id = "ng-yg-" + ++seq;
    const slot = mk("div", "vc-yg-w");
    slot.id = id;
    body.replaceChildren(slot);
    const guard = setTimeout(fail, 10000);
    loadApi()
      .then(() => {
        const w = new window.YG.Widget(id, {
          width: Math.min(640, Math.max(260, box.clientWidth - 8)),
          components: 72,
          events: { onFetchDone: () => (clearTimeout(guard), (msg.textContent = "")), onError: () => (clearTimeout(guard), fail()) },
        });
        w.fetch(String(e.w).trim(), LANG[e.lang]);
      })
      .catch(() => (clearTimeout(guard), fail()));
  }
  function ask() {
    body.replaceChildren();
    msg.textContent = t("v.yg.consent");
    const ok = mk("button", "vc-yg-btn vc-yg-ok", t("v.yg.agree")),
      no = mk("button", "vc-yg-btn", t("v.yg.cancel"));
    ok.type = no.type = "button";
    ok.onclick = () => (setConsent(true), play());
    no.onclick = hide;
    body.append(ok, no);
  }
  return {
    el: box,
    toggle() {
      if (!box.hidden) return hide(), false;
      undo.remove();
      box.hidden = false;
      consented() ? play() : ask();
      return true;
    },
  };
}

/* Trang mua gói AI Ngoại Ngữ (giống Night Pass): nạp bảng giá từ server, nối nút, ngôn ngữ, theme. Logic vẽ: pay-plans.js; thanh toán: pay-order.js. */
import { $, st, T, api } from "./pay-state.js";
import { I18N } from "./pay-i18n.js";
import { refresh, renderCmp, renderMethods, renderStatus } from "./pay-plans.js";
import { startPay } from "./pay-order.js";
/* hiển thị tạm khi chưa tải được bảng giá (không bán được: nút Thanh toán khoá); giá thật luôn lấy từ GET /api/ngai/plans */
const SHOW = [30, 60, 120].flatMap((m, i) => [
  { id: "ngai" + m + "_month", min: m, days: 30, amount: [79000, 129000, 199000][i] },
  { id: "ngai" + m + "_year", min: m, days: 365, amount: [790000, 1290000, 1990000][i] },
]);
const q = new URLSearchParams(location.search);
st.lang = (() => {
  const l = q.get("lang") || (localStorage.getItem("lang") || "vi").slice(0, 2);
  return I18N[l] ? l : "vi";
})();
const go = (n, push) => {
  $("s1").hidden = n !== 1;
  $("s2").hidden = n !== 2;
  $("st1").className = n === 1 ? "on" : "done";
  $("st2").className = n === 2 ? "on" : "";
  if (push) history.pushState({ s: n }, "");
  $("s" + n).focus({ preventScroll: true });
};
/* bảng so sánh: mở sẵn trên máy tính, đóng (accordion) trên điện thoại */
if ($("cmpd") && !matchMedia("(max-width: 600px)").matches) $("cmpd").open = true;
function applyLang() {
  document.documentElement.lang = st.lang;
  if (!$("cstA")) $("cstMain").innerHTML = Consent.html("cstA", st.lang); else Consent.relabel(st.lang);
  document.querySelectorAll("[data-t]").forEach((e) => (e.textContent = T(e.dataset.t)));
  document.title = T("title") + " · Học Vui Ngoại Ngữ";
  $("steps").setAttribute("aria-label", T("stepsL"));
  $("fine").textContent = T("fine");
  renderCmp();
  renderMethods();
  refresh();
  renderStatus();
}
function setupLang() {
  const menu = $("langMenu");
  Object.keys(I18N).forEach((k) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = k.toUpperCase();
    b.lang = k;
    b.setAttribute("aria-pressed", String(k === st.lang));
    b.onclick = () => {
      st.lang = k;
      try { localStorage.setItem("lang", k); } catch (e) {}
      menu.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      applyLang();
    };
    menu.appendChild(b);
  });
}
async function loadPlans() {
  st.plans = SHOW;
  try {
    const d = await api("/ngai/plans");
    st.plans = d.plans;
    st.on = true;
  } catch (e) {
    st.on = false;   // NGAI tắt (404) hoặc mất mạng: vẫn cho xem bảng giá; bấm Thanh toán sẽ báo lý do (pay-order.js)
    st.why = e && e.status === 404 ? "off" : "net";
  }
}
$("themeBtn").onclick = () => {
  const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = t;
  try { localStorage.setItem("theme", t); } catch (e) {}
};
$("next").onclick = () => go(2, true);
$("prev").onclick = () => (history.state && history.state.s === 2 ? history.back() : go(1));
$("buy").onclick = startPay;
$("email").oninput = () => ($("email").removeAttribute("aria-invalid"), ($("emailErr").textContent = ""));
addEventListener("popstate", () => go(history.state && history.state.s === 2 ? 2 : 1));
const ps = /^ngai(30|60|120)_(month|year)$/.exec(q.get("plan") || "");
if (ps) (st.tier = +ps[1]), (st.cycle = ps[2]);
setupLang();
loadPlans().then(applyLang);
applyLang();
try { history.replaceState(null, ""); } catch (e) {}
/* ← ở đầu trang: có trang trước trong tab thì lùi về đó (máy chủ đặt Referrer-Policy no-referrer nên không dò theo referrer được); mở thẳng thì về nơi chỉ định trong href */
{
  const bk = document.getElementById("back");
  if (bk)
    bk.addEventListener("click", (e) => {
      if (history.length <= 1) return;
      e.preventDefault();
      history.back();
    });
}

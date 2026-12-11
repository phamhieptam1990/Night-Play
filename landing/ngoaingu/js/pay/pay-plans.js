/* Vẽ bước 1 (chu kỳ tháng/năm + 3 bậc phút), bảng so sánh, bước 2 (phương thức, đơn hàng) và dòng trạng thái gói đang có. Cùng khung/lớp CSS với Night Pass. */
import { $, esc, st, T, vnd, fmtDate, plan, tiers, METHODS } from "./pay-state.js";
import { readPass, isActive } from "../rp/rp-pass.js";
const CK = '<span class="ck"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>';
const monthly = (min) => st.plans.find((p) => p.id === "ngai" + min + "_month");
export const refresh = () => (renderCycle(), renderPlans(), renderNext(), renderSum());
export function renderCycle() {
  const box = $("cycle");
  box.textContent = "";
  box.setAttribute("aria-label", T("cycleL"));
  ["month", "year"].forEach((c) => {
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("role", "radio");
    b.setAttribute("aria-checked", String(st.cycle === c));
    b.textContent = T(c);
    b.onclick = () => ((st.cycle = c), refresh());
    box.appendChild(b);
  });
}
export function renderPlans() {
  const box = $("plans");
  box.textContent = "";
  tiers().forEach((min) => {
    const p = st.plans.find((x) => x.id === "ngai" + min + "_" + st.cycle);
    if (!p) return;
    const b = document.createElement("button"),
      yr = st.cycle === "year",
      m = monthly(min),
      save = yr && m ? `<span class="save">${T("save")} ${Math.round((1 - p.amount / (m.amount * 12)) * 100)}%</span>` : "";
    b.type = "button";
    b.className = "plan" + (min === 60 ? " best" : "");
    b.setAttribute("role", "radio");
    b.setAttribute("aria-checked", String(min === st.tier));
    b.innerHTML =
      (min === 60 ? `<span class="badge">${T("best")}</span>` : "") +
      `<span class="ph"><h3>${T("minDay", { n: min >= 120 ? "120" : min })}</h3><span class="rd" aria-hidden="true"></span></span>` +
      `<span class="price">${vnd(p.amount)}<small>${T(yr ? "perYear" : "perMonth")}</small></span>` +
      `<span class="per">${yr ? T("about", { p: vnd(Math.round(p.amount / 12)) }) + " " + save : ""}</span>` +
      `<span class="inc"><span>${CK}${T("inc1", { n: min })}</span><span>${CK}${T("inc2")}</span><span>${CK}${T("inc3")}</span></span>` +
      `<span class="valid">${T("valid", { n: p.days })}</span>`;
    b.onclick = () => ((st.tier = min), refresh(), box.querySelector("[aria-checked=true]")?.focus({ preventScroll: true }));
    box.appendChild(b);
  });
  /* điện thoại: dải gói vuốt ngang, đưa gói đang chọn vào giữa */
  const on = box.querySelector("[aria-checked=true]");
  if (on && matchMedia("(max-width: 599px)").matches) box.scrollLeft = on.offsetLeft - (box.clientWidth - on.offsetWidth) / 2;
}
export const renderNext = () => {
  const p = plan();
  $("next").firstChild.textContent = T("toPay") + (p ? " " + vnd(p.amount) : "");
  const pk = $("perks"); /* quyền lợi ngắn dưới nút thanh toán (hiện trên điện thoại) */
  if (pk) pk.innerHTML = [T("inc1", { n: st.tier }), T("inc2"), T("inc3")].map((x) => `<li>${CK}${x}</li>`).join("");
  $("next").disabled = !p;   // luôn bấm được; chưa bán thì hộp thoại báo lý do
};
export function renderCmp() {
  const crown = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/></svg>';
  $("cmp").innerHTML =
    `<thead><tr><th>${T("feat")}</th><th>${T("free")}</th><th class="pro">${crown}${T("pass")}</th></tr></thead><tbody>` +
    `<tr><td>${T("f1")}</td><td class="fr">${T("f1a")}</td><td class="pro">${CK}30 / 60 / 120</td></tr>` + "</tbody>";   // chỉ giữ dòng KHÁC nhau giữa miễn phí và gói; "nhận xét cuối phiên", "kịch bản khi hết giờ" ai cũng có nên bỏ
}
export function renderMethods() {
  const box = $("methods");
  box.textContent = "";
  METHODS.forEach((m) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "m";
    b.setAttribute("role", "radio");
    b.setAttribute("aria-checked", String(m.id === st.method));
    b.innerHTML = `<i style="background:${m.c}">${m.tag}</i><span>${m.name}</span>`;
    b.onclick = () => ((st.method = m.id), renderMethods(), renderSum());
    box.appendChild(b);
  });
}
export const expiryFor = (p) => {
  const cur = readPass(),
    d = new Date(isActive(cur) ? cur.exp : Date.now());
  d.setDate(d.getDate() + p.days);
  return d;
};
export function renderSum() {
  const p = plan(),
    m = METHODS.find((x) => x.id === st.method);
  if (!p) return ($("sum").innerHTML = "");
  $("sum").innerHTML =
    `<li class="hd"><span>${T("title")}</span><span class="chip">${T("minDay", { n: p.min })} · ${T(st.cycle)}</span></li>` +
    `<li class="dur"><span>${T("dur")}</span><span>${p.days} ${T("days")}</span></li><li><span>${T("expires")}</span><span>${fmtDate(expiryFor(p))}</span></li>` +
    `<li class="pm"><span>${T("payWith")}</span><span><i style="background:${m.c}">${m.tag}</i>${esc(m.name)}</span></li><li class="t"><span>${T("total")}</span><span>${vnd(p.amount)}</span></li>`;
  $("buy").textContent = T(isActive(readPass()) ? "renew" : "buy") + " " + vnd(p.amount);
}
export function renderStatus() {
  const s = $("status"),
    p = readPass();
  if (!st.on) return ((s.className = "status on"), (s.textContent = T(st.why === "net" ? "loadFail" : "off")));
  if (!p) return (s.className = "status");
  s.className = "status on";
  s.style.borderColor = isActive(p) ? "var(--ok)" : "var(--warn)";
  s.textContent = isActive(p) ? T("active") + " " + fmtDate(p.exp) : T("expired");
  if (isActive(p)) s.append(Object.assign(document.createElement("span"), { className: "ex", textContent: T("extra") }));
}

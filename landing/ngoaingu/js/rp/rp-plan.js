/* GÓI AI gắn vào khung chat: dòng số phút còn hôm nay dưới tên linh vật ở thanh đầu; bấm → tờ gói: gói đang dùng, thanh phút đã dùng, 3 bậc phút để chọn mua.
   Chọn bậc → trang mua (/ngoaingu/goi-ai/?plan=…), mua xong có nút quay lại khung chat. Hết giờ thì tờ gói tự mở. Giá lấy từ GET /api/ngai/plans (NGAI=on mới có). */
import { el } from "../learn/ui-parts.js";
import { icon } from "../icons.js";
import { readPass, isActive, passMinutes } from "./rp-pass.js";
import { codeRow } from "./rp-code.js";
import { xBtn } from "./rp-xbtn.js";
export { loginThen } from "./rp-login.js";   // tờ đăng nhập email + OTP (rp-chat.js nhập qua đây cho gọn)

let plans;
const load = () => (plans = plans || fetch("/api/ngai/plans").then((r) => (r.ok ? r.json() : null)).then((j) => (j && j.on ? j.plans : null)).catch(() => null));
const left = (lim) => Math.ceil(lim.remaining() / 60);

/* dòng nhỏ dưới tên linh vật ở thanh đầu: "Còn N phút AI hôm nay"; vàng khi có gói, đỏ khi hết. Bấm → tờ gói. update() gọi lại khi thời gian đổi. */
export function planLine({ t, lim, onOpen }) {
  const b = el("button", "rp-tl");
  b.type = "button";
  b.setAttribute("aria-label", t("rp.planOpen"));
  b.onclick = onOpen;
  b.update = () => {
    b.textContent = t("rp.timeLeft", { n: left(lim) });
    b.classList.toggle("pro", passMinutes() > 0);
    b.classList.toggle("zero", lim.remaining() <= 0);
  };
  b.update();
  return b;
}
const price = (n, lang) => Number(n).toLocaleString(lang === "vi" ? "vi-VN" : "en-US") + "đ";
export async function openPlan({ t, ui, lim, auto }) {
  if (document.querySelector(".rp-plan")) return;
  const wrap = el("div", "rp-mem rp-plan"),
    box = el("div", "rp-mem-box"),
    close = () => wrap.remove(),
    pass = readPass(),
    pro = passMinutes() > 0,
    total = lim.minutes() * 60,
    used = Math.min(total, total - lim.remaining());
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.append(xBtn(t("rp.close"), close));
  box.appendChild(el("h2", "", auto ? t("rp.planUp") : pro ? t("rp.planYou", { m: lim.minutes() }) : t("rp.planFree", { m: lim.minutes() })));
  const bar = el("div", "rp-plan-bar"),
    fill = el("i");
  fill.style.width = Math.round((used / Math.max(1, total)) * 100) + "%";
  bar.appendChild(fill);
  box.append(bar, el("p", "rp-mem-note", t("rp.timeLeft", { n: left(lim) })));
  if (pro && isActive(pass)) box.appendChild(el("p", "rp-mem-note", t("rp.planUntil", { d: new Date(pass.exp).toLocaleDateString(ui === "vi" ? "vi-VN" : "en-GB") })));
  const list = el("div", "rp-plan-list");
  box.append(list, codeRow({ t, ui }));
  const ok = el("button", "rp-mem-btn main", t("rp.close"));
  ok.type = "button";
  ok.onclick = close;
  box.appendChild(ok);
  wrap.onclick = (e) => e.target === wrap && close();
  wrap.appendChild(box);
  document.body.appendChild(wrap);
  ok.focus();
  const ps = await load();   // sau khi hiện tờ: giá về sau cũng được
  if (!ps) return list.appendChild(el("p", "rp-mem-note", t("rp.planSoon")));
  /* hướng người dùng NÂNG CẤP số phút mỗi ngày: có gói thì chỉ mời các bậc CAO HƠN (đang ở bậc cao nhất thì nói rõ phút làm mới vào ngày mai);
     chưa có gói thì mời cả 3 bậc và gợi ý bậc giữa. Server: mua bậc mới thay bậc cũ và cộng dồn hạn (server/ngai.js grant), không tính theo tỉ lệ. */
  const cur = lim.minutes(),
    tiers = [30, 60, 120].filter((m) => !pro || m >= cur);
  if (pro && cur >= 120) list.appendChild(el("p", "rp-mem-note", t("rp.planTop")));
  tiers.forEach((m) => {
    const p = ps.find((x) => x.id === "ngai" + m + "_month");
    if (!p) return;
    const mine = pro && m === cur,
      b = el("button", "rp-plan-tier" + (mine ? " on" : "") + (!pro && m === 60 ? " rec" : "")),
      go = "/ngoaingu/goi-ai/?plan=" + p.id + "&lang=" + ui,
      tag = mine ? t("rp.planNow") : pro ? t("rp.planUpTo", { m: m - cur }) : m === 60 ? t("rp.planPop") : "";
    b.type = "button";
    const l = el("span", "rp-plan-l");
    l.append(el("b", "", t("rp.planMin", { m })), ...(tag ? [el("i", "rp-plan-tag", tag)] : []));
    b.append(l, el("small", "", price(p.amount, ui) + " / " + t("rp.planMonth")));
    b.onclick = () => (location.href = go);
    list.appendChild(b);
  });
}

/* ===== TRẠNG THÁI + MÀN CHÍNH ===== */
let G = null, CH = null, lastEnd = 0;
let LVU = clamp(0, LV_MAX - 1, LS.get("xn-lvu", 0) | 0);
const getSave = () => LS.get("xn-save", { streak: 0, last: "", best: 0, total: 0, days: {} });
function show(id) {
  ["home", "ask", "res"].forEach(s => $(s).hidden = s !== id);
  ["ovCh", "ovSkin", "ovPay"].forEach(o => $(o).hidden = true);
}
function toast(m, ms) {
  const t = $("toast"); t.textContent = m; t.hidden = false;
  clearTimeout(toast.t); toast.t = setTimeout(() => t.hidden = true, ms || 1800);
}
const sitText = s => MOODS[s.mood].e + " " + L2([MOODS[s.mood].vi, MOODS[s.mood].en]);
/* giao diện trả phí chỉ đổi mặt/tên/lời thoại; tính cách (khẩu vị) vẫn theo BOSSES */
const isBasicSkin = () => PF.skinSel[0] === "basic" || !PF.skins[0][PF.skinSel[0]];
const bossFace = id => isBasicSkin() ? BOSSES[id].e : (skinOf().face || BOSSES[id].e);
const bossName = id => isBasicSkin() ? L2([BOSSES[id].vi, BOSSES[id].en]) : L2(skinOf().name || PF.skins[0].basic.name);
function chip(host, t) { const c = document.createElement("span"); c.className = "chip"; c.textContent = t; host.appendChild(c); }
function renderHome() {
  const sv = getSave(), k = dayKey(), done = sv.days[k], h = holidayNear(k), sk = skinOf();
  $("ttl").textContent = T("hdr"); $("dN").textContent = "#" + dayNo(k); $("dT").textContent = T("daily");
  $("dS").textContent = done != null ? T("done", { s: done }) : T("dS");
  $("bPractice").textContent = T("practice", { n: LVU + 1 }); $("hNote").textContent = T("note");
  $("bLang").textContent = LANG === "vi" ? "EN" : "VI"; $("bSnd").textContent = snd() ? "🔊" : "🔇";
  $("hAv").textContent = sk.face || "🧑‍💼";
  if (!$("hHero").querySelector("svg")) $("hHero").textContent = "🏖️" + (sk.face || "🧑‍💼");
  const nm = L2(sk.name || PF.skins[0].basic.name);
  $("hBub").textContent = h ? T("holi", { h: LANG === "vi" ? h[1] : h[2] }) + " 🎊 " + nm + ":\n“…”" : nm + ": “…”";
  $("hChips").innerHTML = "";
  [T("lvChip", { n: LVU + 1, m: LV_MAX }), sv.streak ? T("streak", { n: sv.streak }) : "", sv.best ? T("best", { n: sv.best }) : "",
    sv.total ? T("tot", { n: sv.total }) : ""].filter(Boolean).forEach(t => chip($("hChips"), t));
}

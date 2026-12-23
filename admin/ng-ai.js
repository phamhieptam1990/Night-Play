/* TAB "AI & TRUY CẬP" của trang admin: (1) lượt mở trang Học Vui + Học Vui Ngoại Ngữ theo ngày, (2) lượt dùng AI theo ngày,
   (3) kiểm soát AI TỪNG TÀI KHOẢN: xem lượt dùng, chặn / bỏ chặn, đè số phút mỗi ngày, ghi chú. Máy chủ: server/ng-ai-ctrl.js + server/admin-sites.js (migration 019).
   Dùng lại các hàm của admin/index.html (api, t, esc, errText, AuthError, lang, I18N). Nạp sau script chính. */
(function () {
  const TXT = {
    vi: {
      range: "Khoảng", d7: "7 ngày", d14: "14 ngày", d30: "30 ngày", reload: "Tải lại",
      traffic: "Lượt mở trang theo site", today: "Hôm nay", total: "Tổng", avg: "TB/ngày", s_learn: "Học Vui", s_ngoaingu: "Học Vui Ngoại Ngữ", s_home: "Trang chủ", s_popplay: "Pop Play", s_cozyplay: "Cozy & Night Play", s_subscribe: "Mua gói", s_vutru: "Vũ Trụ (app)", s_titanic: "Titanic (app)", s_rubik: "Rubik (app)", seoTitle: "Bài hướng dẫn theo mảng (7 / 30 ngày)", seoNone: "Chưa có lượt",
      trafHint: "Chỉ đếm lượt mở trang, ẩn danh (không IP, không cookie; bỏ qua người bật Do Not Track). Học Vui và Ngoại Ngữ bắt đầu đếm từ khi bản này được deploy.",
      ai: "AI Ngoại Ngữ", usersToday: "Tài khoản dùng hôm nay", turnsToday: "Lượt AI hôm nay", sttToday: "Lượt nghe giọng hôm nay", blockedAcc: "Tài khoản đang bị chặn", turnsPeriod: "Lượt AI trong kỳ", aiDays: "Lượt AI mỗi ngày",
      aiHint: "Chỉ tính người có tài khoản (gói trả phí hoặc email + mã). Người chưa đăng nhập chỉ bị giới hạn theo thiết bị/IP nên không hiện ở đây. Trạng thái chặn có hiệu lực sau tối đa ~20 giây.",
      accounts: "Tài khoản", search: "Tìm email hoặc mã tài khoản", sort: "Xếp theo", s_turns: "Nhiều lượt AI", s_stt: "Nhiều lượt nghe", s_recent: "Dùng gần nhất", onlyBlocked: "Chỉ tài khoản bị chặn",
      cAcc: "Tài khoản", cPlan: "Gói", cToday: "Hôm nay (AI/nghe)", cPeriod: "Trong kỳ (AI/nghe)", cMin: "Phút/ngày", cState: "Trạng thái", cAct: "Thao tác",
      none: "Không có", free: "Miễn phí", planOn: "{p}", planOff: "{p} (hết hạn)", byPlan: "theo gói", over: "đè {m}", st_ok: "Bình thường", st_blocked: "Đã chặn", refused: "bị từ chối {n}",
      block: "Chặn AI", unblock: "Bỏ chặn", setMin: "Đặt phút", setNote: "Ghi chú", empty: "Chưa có tài khoản nào dùng AI trong kỳ này.",
      confirmBlock: "Chặn AI của {a}? Tài khoản này sẽ không nói chuyện hay nghe giọng được nữa.", askMin: "Số phút AI mỗi ngày cho {a} (1–480). Để trống = theo gói.", askNote: "Ghi chú cho {a} (tối đa 200 ký tự):",
      formTitle: "Chặn hoặc nới hạn mức theo email", email: "Email tài khoản", minutes: "Phút/ngày (để trống = theo gói)", note: "Ghi chú", apply: "Áp dụng", blockAfter: "Chặn tài khoản này",
      saved: "Đã lưu.", mig: "Chưa chạy migration 019 (ng_ai_usage, ng_ai_ctrl) trên cơ sở dữ liệu này.",
    },
    en: {
      range: "Range", d7: "7 days", d14: "14 days", d30: "30 days", reload: "Reload",
      traffic: "Page views by site", today: "Today", total: "Total", avg: "Avg/day", s_learn: "Hoc Vui (kids)", s_ngoaingu: "Hoc Vui Languages", s_home: "Home", s_popplay: "Pop Play", s_cozyplay: "Cozy & Night Play", s_subscribe: "Subscribe", s_vutru: "Universe (app)", s_titanic: "Titanic (app)", s_rubik: "Rubik (app)", seoTitle: "Guide pages by area (7 / 30 days)", seoNone: "No visits yet",
      trafHint: "Page opens only, anonymous (no IP, no cookies; Do Not Track is respected). Kids and Languages start counting once this version is deployed.",
      ai: "Language AI", usersToday: "Accounts using AI today", turnsToday: "AI turns today", sttToday: "Speech turns today", blockedAcc: "Blocked accounts", turnsPeriod: "AI turns in range", aiDays: "AI turns per day",
      aiHint: "Only people with an account (paid plan or email + code). Signed-out users are limited by device/IP only, so they don't appear here. A block takes effect within ~20 seconds.",
      accounts: "Accounts", search: "Search email or account id", sort: "Sort by", s_turns: "Most AI turns", s_stt: "Most speech turns", s_recent: "Most recent", onlyBlocked: "Blocked accounts only",
      cAcc: "Account", cPlan: "Plan", cToday: "Today (AI/speech)", cPeriod: "Range (AI/speech)", cMin: "Min/day", cState: "Status", cAct: "Actions",
      none: "None", free: "Free", planOn: "{p}", planOff: "{p} (expired)", byPlan: "by plan", over: "override {m}", st_ok: "Normal", st_blocked: "Blocked", refused: "{n} refused",
      block: "Block AI", unblock: "Unblock", setMin: "Set minutes", setNote: "Note", empty: "No account used AI in this range.",
      confirmBlock: "Block AI for {a}? They will no longer be able to chat or use speech input.", askMin: "AI minutes per day for {a} (1–480). Empty = follow the plan.", askNote: "Note for {a} (max 200 chars):",
      formTitle: "Block or adjust the limit by email", email: "Account email", minutes: "Minutes/day (empty = follow plan)", note: "Note", apply: "Apply", blockAfter: "Block this account",
      saved: "Saved.", mig: "Migration 019 (ng_ai_usage, ng_ai_ctrl) hasn't been run on this database.",
    },
  };
  const ERR = {
    vi: { bad_minutes: "Số phút phải là số nguyên từ 1 đến 480.", user_not_found: "Không tìm thấy tài khoản với email/mã này.", need_user: "Nhập email hoặc mã tài khoản.", bad_blocked: "Giá trị chặn không hợp lệ." },
    en: { bad_minutes: "Minutes must be a whole number from 1 to 480.", user_not_found: "No account matches this email/id.", need_user: "Enter an email or account id.", bad_blocked: "Invalid block value." },
  };
  for (const L of ["vi", "en"]) for (const k in ERR[L]) I18N[L]["e_" + k] = ERR[L][k];
  const tx = (k, p) => { let s = (TXT[lang] || TXT.vi)[k] || TXT.vi[k] || k; if (p) for (const x in p) s = s.split("{" + x + "}").join(p[x]); return s; };
  const root = () => document.getElementById("v-ngai");
  const nf = (n) => Number(n || 0).toLocaleString(t("locale"));
  const st = { days: 14, q: "", sort: "turns", only: false, sites: null, ai: null, msg: "", cls: "" };
  const kept = { email: "", minutes: "", note: "", block: false };

  const bars = (arr, cls) => { const m = Math.max(1, ...arr.map((r) => r.v)); return '<div class="' + cls + '">' + arr.map((r) => '<i style="height:' + Math.max(3, Math.round((r.v / m) * 100)) + '%" title="' + esc(r.day + ": " + r.v) + '"></i>').join("") + "</div>"; };
  function trafficHtml() {
    if (!st.sites) return "";
    const cards = st.sites.sites.map((s) => '<div class="card nga-site' + (s.site === "learn" || s.site === "ngoaingu" ? " main" : "") + '"><b>' + esc(tx("s_" + s.site)) + '</b><span class="v">' + nf(s.today) + "</span><small>" + esc(tx("today")) + " · " + esc(tx("total")) + " " + nf(s.total) + " · " + esc(tx("avg")) + " " + nf(s.avg) + "</small>" +
      bars(s.series.map((r) => ({ day: r.day, v: r.views })), "nga-spark") + "</div>").join("");
    const seo = st.sites.seo || {};
    const seoCols = ["vutru", "titanic", "rubik"].map((k) => '<div class="card nga-site"><b>' + esc(tx("s_" + k)) + "</b>" + ((seo[k] || []).length ? (seo[k] || []).map((r) =>
      '<div class="lv-row"><span class="lv-name" title="' + esc(r.page) + '">' + esc(r.page) + "</span><b>" + nf(r.d7) + " / " + nf(r.d30) + "</b></div>").join("") : "<small>" + esc(tx("seoNone")) + "</small>") + "</div>").join("");
    return '<div class="card evlist"><h3>' + esc(tx("traffic")) + '</h3><p class="evhint">' + esc(tx("trafHint")) + '</p><div class="nga-sites">' + cards + "</div>" +
      "<h3>" + esc(tx("seoTitle")) + '</h3><div class="nga-sites">' + seoCols + "</div></div>";
  }
  function summaryHtml() {
    const s = st.ai && st.ai.summary; if (!s) return "";
    const tile = (k, v) => '<div class="card tile"><div class="label">' + esc(tx(k)) + '</div><div class="val">' + nf(v) + "</div></div>";
    const days = st.sites ? bars(st.sites.ai.map((r) => ({ day: r.day, v: r.turns })), "nga-ai-days") : "";
    return '<div class="nga-kpis">' + tile("usersToday", s.usersToday) + tile("turnsToday", s.turnsToday) + tile("sttToday", s.sttToday) + tile("turnsPeriod", s.turnsPeriod) + tile("blockedAcc", s.blockedAccounts) + "</div>" +
      (days ? '<div class="card evlist"><h3>' + esc(tx("aiDays")) + "</h3>" + days + "</div>" : "");
  }
  const who = (u) => u.email || u.id.slice(0, 8);
  function rowHtml(u) {
    const plan = !u.plan ? tx("free") : tx(u.planActive ? "planOn" : "planOff", { p: u.plan });
    const min = u.minutes ? tx("over", { m: u.minutes }) : tx("byPlan");
    const state = u.blocked ? '<span class="nga-st bad">' + esc(tx("st_blocked")) + "</span>" : '<span class="nga-st ok">' + esc(tx("st_ok")) + "</span>";
    const ref = u.period.blocked ? "<small>" + esc(tx("refused", { n: u.period.blocked })) + "</small>" : "";
    const id = esc(u.id);
    const L = (k) => ' data-l="' + esc(tx(k)) + '"';
    return "<tr><td" + L("cAcc") + ">" + esc(who(u)) + (u.note ? "<small>" + esc(u.note) + "</small>" : "") + "</td><td" + L("cPlan") + ">" + esc(plan) + '</td><td class="n"' + L("cToday") + ">" + nf(u.today.turns) + " / " + nf(u.today.stt) +
      '</td><td class="n"' + L("cPeriod") + ">" + nf(u.period.turns) + " / " + nf(u.period.stt) + "</td><td" + L("cMin") + ">" + esc(min) + "</td><td" + L("cState") + ">" + state + ref + "</td>" +
      '<td><div class="nga-act"><button class="btn" type="button" data-nga="block" data-id="' + id + '" data-to="' + (u.blocked ? "0" : "1") + '" data-who="' + esc(who(u)) + '">' + esc(tx(u.blocked ? "unblock" : "block")) + "</button>" +
      '<button class="btn" type="button" data-nga="min" data-id="' + id + '" data-who="' + esc(who(u)) + '" data-cur="' + (u.minutes || "") + '">' + esc(tx("setMin")) + "</button>" +
      '<button class="btn" type="button" data-nga="note" data-id="' + id + '" data-who="' + esc(who(u)) + '" data-cur="' + esc(u.note) + '">' + esc(tx("setNote")) + "</button></div></td></tr>";
  }
  function usersHtml() {
    const us = st.ai ? st.ai.users : [];
    const opt = (v, k) => '<option value="' + v + '"' + (st.sort === v ? " selected" : "") + ">" + esc(tx(k)) + "</option>";
    const bar = '<div class="nga-bar"><input class="field" id="ngaQ" type="search" maxlength="80" placeholder="' + esc(tx("search")) + '" value="' + esc(st.q) + '">' +
      '<select class="field" id="ngaSort" aria-label="' + esc(tx("sort")) + '">' + opt("turns", "s_turns") + opt("stt", "s_stt") + opt("recent", "s_recent") + "</select>" +
      '<label class="evf" style="flex-direction:row;align-items:center;gap:6px"><input type="checkbox" id="ngaOnly"' + (st.only ? " checked" : "") + "><span>" + esc(tx("onlyBlocked")) + "</span></label></div>";
    const head = ["cAcc", "cPlan", "cToday", "cPeriod", "cMin", "cState", "cAct"].map((k) => "<th>" + esc(tx(k)) + "</th>").join("");
    const body = us.length ? '<div class="nga-wrap"><table class="nga-tbl"><thead><tr>' + head + "</tr></thead><tbody>" + us.map(rowHtml).join("") + "</tbody></table></div>" : '<div class="evempty">' + esc(tx("empty")) + "</div>";
    return '<div class="card evlist"><h3>' + esc(tx("accounts")) + '</h3><p class="evhint">' + esc(tx("aiHint")) + "</p>" + bar + body + "</div>";
  }
  function formHtml() {
    const f = (label, input) => '<label class="evf"><span>' + esc(tx(label)) + "</span>" + input + "</label>";
    return '<div class="card evnew"><h3>' + esc(tx("formTitle")) + '</h3><div class="evform">' +
      f("email", '<input class="field" id="ngaEmail" type="email" maxlength="254" autocomplete="off" value="' + esc(kept.email) + '">') +
      f("minutes", '<input class="field" id="ngaMin" type="number" min="1" max="480" inputmode="numeric" value="' + esc(kept.minutes) + '">') +
      f("note", '<input class="field" id="ngaNote" maxlength="200" autocomplete="off" value="' + esc(kept.note) + '">') +
      '</div><label class="evf" style="flex-direction:row;align-items:center;gap:6px"><input type="checkbox" id="ngaBlock"' + (kept.block ? " checked" : "") + "><span>" + esc(tx("blockAfter")) + '</span></label>' +
      '<div class="evact"><button class="btn primary" type="button" id="ngaApply">' + esc(tx("apply")) + '</button><span id="ngaMsg" class="evmsg ' + st.cls + '" role="status">' + esc(st.msg) + "</span></div></div>";
  }
  function keep() {
    const g = (id) => document.getElementById(id);
    if (g("ngaEmail")) { kept.email = g("ngaEmail").value; kept.minutes = g("ngaMin").value; kept.note = g("ngaNote").value; kept.block = g("ngaBlock").checked; }
    if (g("ngaQ")) st.q = g("ngaQ").value;
  }
  function render() {
    keep();
    const r = root(); if (!r) return;
    const rng = '<div class="nga-bar"><label class="evf" style="flex-direction:row;align-items:center;gap:8px"><span>' + esc(tx("range")) + '</span><select class="field" id="ngaDays">' +
      [7, 14, 30].map((d) => '<option value="' + d + '"' + (st.days === d ? " selected" : "") + ">" + esc(tx("d" + d)) + "</option>").join("") + '</select></label><button class="btn" type="button" id="ngaReload">' + esc(tx("reload")) + "</button></div>";
    const warn = st.ai && st.ai.migration ? '<p class="evmsg bad">' + esc(tx("mig")) + "</p>" : "";
    r.innerHTML = rng + warn + trafficHtml() + summaryHtml() + usersHtml() + formHtml();
  }
  const say = (text, cls) => { st.msg = text || ""; st.cls = cls || ""; const m = document.getElementById("ngaMsg"); if (m) { m.textContent = st.msg; m.className = "evmsg " + st.cls; } };
  async function load() {
    const qs = "days=" + st.days + "&sort=" + st.sort + (st.only ? "&only=blocked" : "") + (st.q ? "&q=" + encodeURIComponent(st.q) : "");
    try { [st.sites, st.ai] = await Promise.all([api("sites?days=" + st.days), api("ng-ai?" + qs)]); render(); }
    catch (e) { if (!(e instanceof AuthError)) { render(); say(errText(e), "bad"); } }
  }
  window.loadNgAi = load;
  async function save(body, okMsg) {
    try { await api("ng-ai/user", body); st.msg = okMsg || tx("saved"); st.cls = "ok"; await load(); }
    catch (e) { if (!(e instanceof AuthError)) say(e && e.key === "errServer" && e.p && e.p.n === 503 ? tx("mig") : errText(e), "bad"); }
  }
  let timer = 0;
  document.addEventListener("input", (e) => {
    if (e.target.id !== "ngaQ") return;
    clearTimeout(timer); timer = setTimeout(() => { st.q = e.target.value.trim(); load(); }, 400);
  });
  document.addEventListener("change", (e) => {
    const r = root(); if (!r || !r.contains(e.target)) return;
    if (e.target.id === "ngaDays") { keep(); st.days = +e.target.value; load(); }
    else if (e.target.id === "ngaSort") { keep(); st.sort = e.target.value; load(); }
    else if (e.target.id === "ngaOnly") { keep(); st.only = e.target.checked; load(); }
  });
  document.addEventListener("click", async (e) => {
    const r = root(); if (!r || !r.contains(e.target)) return;
    if (e.target.closest("#ngaReload")) { keep(); return load(); }
    if (e.target.closest("#ngaApply")) {
      keep();
      const body = { email: kept.email.trim() };
      if (kept.minutes.trim() !== "") body.minutes = Number(kept.minutes);
      if (kept.note.trim() !== "") body.note = kept.note.trim();
      if (kept.block) body.blocked = true;
      if (!body.email) return say(t("e_need_user"), "bad");
      if (body.blocked && !confirm(tx("confirmBlock", { a: body.email }))) return;
      return save(body);
    }
    const b = e.target.closest("[data-nga]"); if (!b) return;
    const id = b.dataset.id, a = b.dataset.who;
    if (b.dataset.nga === "block") { if (b.dataset.to === "1" && !confirm(tx("confirmBlock", { a }))) return; return save({ id, blocked: b.dataset.to === "1" }); }
    if (b.dataset.nga === "min") { const v = prompt(tx("askMin", { a }), b.dataset.cur || ""); if (v === null) return; return save({ id, minutes: v.trim() === "" ? null : Number(v) }); }
    if (b.dataset.nga === "note") { const v = prompt(tx("askNote", { a }), b.dataset.cur || ""); if (v === null) return; return save({ id, note: v }); }
  });
  document.addEventListener("click", (e) => { if (e.target.closest("[data-lang]")) setTimeout(() => { if (st.ai && !document.getElementById("v-ngai").hidden) render(); }, 0); });
})();

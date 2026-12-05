/* TAB "MÃ AI" của trang admin: tạo mã sự kiện cấp phút AI Ngoại Ngữ + danh sách mã (thu hồi/khôi phục).
   Dùng lại các hàm của admin/index.html (api, t, esc, errText, AuthError, lang, I18N, setLang). Nạp sau script chính. Máy chủ: server/ng-codes.js. */
(function () {
  const TXT = {
    vi: {
      title: "Tạo mã sự kiện AI", hint: "Người học nhập mã trong khung chat (Học thử ngay → chip phút) để nhận phút AI mỗi ngày, không cần thanh toán hay email. Mỗi thiết bị một lượt/mã. Thu hồi mã chỉ chặn người CHƯA nhập; người đã nhập vẫn dùng đến hết hạn.",
      name: "Tên sự kiện", minutes: "Phút AI mỗi ngày", days: "Dùng được (ngày, tính từ lúc nhập)", start: "Cho nhập từ", end: "Cho nhập đến", max: "Số lượt tối đa", code: "Mã (4–12 chữ/số, để trống = tự tạo)", codePh: "tự tạo",
      create: "Tạo mã", list: "Mã đã tạo", empty: "Chưa có mã nào.", created: "Đã tạo mã {c}.", copied: "Đã chép mã.", copy: "Bấm để chép mã", uses: "{u}/{m} lượt", perDay: "{m} phút/ngày · {d} ngày",
      revoke: "Thu hồi", restore: "Khôi phục", confirmRevoke: "Thu hồi mã {c}? Người chưa nhập sẽ không nhập được nữa.", mig: "Chưa chạy migration 014 (ng_codes) trên cơ sở dữ liệu này.", off: "NGAI đang TẮT trên máy chủ này: người học chưa nhập mã được cho tới khi bật NGAI=on.",
      st_active: "Đang mở", st_upcoming: "Sắp mở", st_ended: "Hết hạn", st_revoked: "Đã thu hồi", st_full: "Hết lượt",
    },
    en: {
      title: "Create AI event code", hint: "Learners enter the code in the chat (Try now → minutes chip) to get daily AI minutes, with no payment or email. One use per device per code. Revoking only stops people who have NOT redeemed yet; those who did keep their minutes until they end.",
      name: "Event name", minutes: "AI minutes per day", days: "Valid for (days from redeeming)", start: "Redeemable from", end: "Redeemable until", max: "Max uses", code: "Code (4–12 letters/digits, empty = auto)", codePh: "auto",
      create: "Create code", list: "Codes", empty: "No codes yet.", created: "Code {c} created.", copied: "Code copied.", copy: "Click to copy", uses: "{u}/{m} uses", perDay: "{m} min/day · {d} days",
      revoke: "Revoke", restore: "Restore", confirmRevoke: "Revoke code {c}? People who haven't redeemed can no longer do so.", mig: "Migration 014 (ng_codes) hasn't been run on this database.", off: "NGAI is OFF on this server: learners can't redeem codes until NGAI=on.",
      st_active: "Open", st_upcoming: "Upcoming", st_ended: "Ended", st_revoked: "Revoked", st_full: "Full",
    },
  };
  const ERR = {
    vi: { name_required: "Cần nhập tên sự kiện.", bad_minutes: "Chọn 30, 60 hoặc 120 phút.", bad_days: "Số ngày từ 1 đến 365.", bad_dates: "Ngày kết thúc phải sau ngày bắt đầu.", too_long: "Khoảng nhập mã tối đa 400 ngày.", bad_max: "Số lượt từ 1 đến 1.000.000.", bad_code: "Mã gồm 4–12 chữ hoặc số.", code_taken: "Mã này đã được dùng." },
    en: { name_required: "Enter an event name.", bad_minutes: "Choose 30, 60 or 120 minutes.", bad_days: "Days must be 1–365.", bad_dates: "End must be after start.", too_long: "At most 400 days.", bad_max: "Uses must be 1–1,000,000.", bad_code: "Codes are 4–12 letters or digits.", code_taken: "This code is already taken." },
  };
  for (const L of ["vi", "en"]) for (const k in ERR[L]) I18N[L]["e_" + k] = ERR[L][k];   // api() dịch lỗi máy chủ qua khoá "e_<lỗi>"
  const tx = (k, p) => { let s = (TXT[lang] || TXT.vi)[k] || TXT.vi[k] || k; if (p) for (const x in p) s = s.split("{" + x + "}").join(p[x]); return s; };
  const root = () => document.getElementById("v-aicodes");
  const pad = (n) => String(n).padStart(2, "0");
  const localIso = (d) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + "T" + pad(d.getHours()) + ":" + pad(d.getMinutes());
  const fmt = (iso) => { try { return new Date(iso).toLocaleString(t("locale"), { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }); } catch (e) { return iso; } };
  const kept = { name: "", minutes: "60", days: "7", start: "", end: "", max: "100", code: "" };   // giữ giá trị đang gõ khi vẽ lại (đổi ngôn ngữ, tải lại)
  let busy = false, msgText = "", msgCls = "", data = null;

  const field = (id, label, input) => '<label class="evf"><span>' + esc(tx(label)) + "</span>" + input + "</label>";
  function form() {
    const sel = (data ? data.tiers : [30, 60, 120]).map((m) => '<option value="' + m + '"' + (String(m) === kept.minutes ? " selected" : "") + ">" + m + "</option>").join("");
    return '<div class="card evnew"><h3>' + esc(tx("title")) + '</h3><p class="evhint">' + esc(tx("hint")) + "</p>" +
      '<div class="evform">' +
      field("name", "name", '<input class="field" id="acName" maxlength="80" autocomplete="off" value="' + esc(kept.name) + '">') +
      field("minutes", "minutes", '<select class="field" id="acMin">' + sel + "</select>") +
      field("days", "days", '<input class="field" id="acDays" type="number" min="1" max="365" inputmode="numeric" value="' + esc(kept.days) + '">') +
      field("start", "start", '<input class="field" id="acStart" type="datetime-local" value="' + esc(kept.start) + '">') +
      field("end", "end", '<input class="field" id="acEnd" type="datetime-local" value="' + esc(kept.end) + '">') +
      field("max", "max", '<input class="field" id="acMax" type="number" min="1" max="1000000" inputmode="numeric" value="' + esc(kept.max) + '">') +
      field("code", "code", '<input class="field" id="acCode" maxlength="12" autocomplete="off" placeholder="' + esc(tx("codePh")) + '" value="' + esc(kept.code) + '">') +
      '</div><div class="evact"><button class="btn primary" type="button" id="acCreate">' + esc(tx("create")) + '</button><span id="acMsg" class="evmsg ' + msgCls + '" role="status">' + esc(msgText) + "</span></div></div>";
  }
  function list() {
    const codes = data ? data.codes : [];
    const items = codes.length ? codes.map((c) =>
      '<div class="evitem"><span class="evcodebig" data-copy="' + esc(c.code) + '" title="' + esc(tx("copy")) + '">' + esc(c.code) + '</span><span class="evst ' + esc(c.status) + '">' + esc(tx("st_" + c.status)) + "</span>" +
      '<div class="evmeta"><b>' + esc(c.name) + "</b><small>" + esc(tx("perDay", { m: c.minutes, d: c.days })) + " · " + esc(fmt(c.starts)) + " → " + esc(fmt(c.ends)) + " · " + esc(tx("uses", { u: c.uses, m: c.max })) + "</small></div>" +
      '<div class="evrow2"><button class="btn" type="button" data-rev="' + c.id + '" data-code="' + esc(c.code) + '" data-to="' + (c.revoked ? "0" : "1") + '">' + esc(tx(c.revoked ? "restore" : "revoke")) + "</button></div></div>").join("")
      : '<div class="evempty">' + esc(tx("empty")) + "</div>";
    return '<div class="card evlist"><h3>' + esc(tx("list")) + "</h3>" + items + "</div>";
  }
  function keep() {
    const g = (id) => { const e = document.getElementById(id); return e ? e.value : null; };
    for (const [k, id] of [["name", "acName"], ["minutes", "acMin"], ["days", "acDays"], ["start", "acStart"], ["end", "acEnd"], ["max", "acMax"], ["code", "acCode"]]) { const v = g(id); if (v !== null) kept[k] = v; }
  }
  function render() {
    keep();
    const r = root(); if (!r) return;
    if (!kept.start) { const a = new Date(); kept.start = localIso(a); kept.end = localIso(new Date(a.getTime() + 7 * 864e5)); }
    const warn = data && data.migration ? '<p class="evmsg bad">' + esc(tx("mig")) + "</p>" : data && !data.on ? '<p class="evmsg bad">' + esc(tx("off")) + "</p>" : "";
    r.innerHTML = warn + form() + list();
  }
  const say = (text, cls) => { msgText = text || ""; msgCls = cls || ""; const m = document.getElementById("acMsg"); if (m) { m.textContent = msgText; m.className = "evmsg " + msgCls; } };
  window.loadAiCodes = async function () {
    try { data = await api("ng-codes"); render(); }
    catch (e) { if (!(e instanceof AuthError)) { render(); say(errText(e), "bad"); } }
  };
  async function create() {
    if (busy) return; keep();
    if (!kept.start || !kept.end) return say(t("e_bad_dates"), "bad");
    const body = { name: kept.name.trim(), minutes: parseInt(kept.minutes, 10), days: parseInt(kept.days, 10), starts: new Date(kept.start).toISOString(), ends: new Date(kept.end).toISOString(), max: parseInt(kept.max, 10) || 100 };
    const code = kept.code.trim(); if (code) body.code = code;
    busy = true; document.getElementById("acCreate").disabled = true;
    try {
      const r = await api("ng-codes", body);
      kept.name = ""; kept.code = ""; msgText = tx("created", { c: r.code }); msgCls = "ok";
      await window.loadAiCodes();
    } catch (e) { if (!(e instanceof AuthError)) say(e && e.key === "errServer" && e.p && e.p.n === 503 ? tx("mig") : errText(e), "bad"); }
    finally { busy = false; const b = document.getElementById("acCreate"); if (b) b.disabled = false; }
  }
  document.addEventListener("click", async (e) => {
    const r = root(); if (!r || !r.contains(e.target)) return;
    if (e.target.closest("#acCreate")) return create();
    const c = e.target.closest("[data-copy]");
    if (c) { try { await navigator.clipboard.writeText(c.dataset.copy); say(tx("copied"), "ok"); } catch (x) {} return; }
    const b = e.target.closest("[data-rev]"); if (!b) return;
    if (b.dataset.to === "1" && !confirm(tx("confirmRevoke", { c: b.dataset.code }))) return;
    b.disabled = true;
    try { await api("ng-codes/" + b.dataset.rev + "/revoke", { revoked: b.dataset.to === "1" }); await window.loadAiCodes(); }
    catch (x) { b.disabled = false; if (!(x instanceof AuthError)) say(errText(x), "bad"); }
  });
  document.addEventListener("input", (e) => { if (e.target.id === "acCode") e.target.value = e.target.value.toUpperCase().replace(/[^A-Za-z0-9]/g, "").slice(0, 12); });
  document.addEventListener("click", (e) => { if (e.target.closest("[data-lang]")) setTimeout(() => { if (data && !document.getElementById("v-aicodes").hidden) render(); }, 0); });
})();

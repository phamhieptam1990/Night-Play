/* TAB "GÓP Ý" của trang admin: danh sách góp ý từ nút "Góp ý" (shared/feedback.js). Lọc theo trạng thái, đánh dấu Đã đọc/Xong. Máy chủ: server/feedback.js (migration 020).
   Dùng lại api, esc, errText, AuthError, lang, t của admin/index.html. Nạp sau script chính. */
(function () {
  const TXT = {
    vi: { all: "Tất cả", new: "Mới", read: "Đã đọc", done: "Xong", empty: "Chưa có góp ý nào.", mig: "Chưa chạy migration 020 (bảng feedback).", total: "Tổng", mailed: "đã gửi mail", idea: "Ý tưởng", bug: "Báo lỗi", praise: "Khen", other: "Khác", page: "Trang", contact: "Liên hệ", more: "Tải thêm" },
    en: { all: "All", new: "New", read: "Read", done: "Done", empty: "No feedback yet.", mig: "Migration 020 (feedback table) hasn't been run.", total: "Total", mailed: "mailed", idea: "Idea", bug: "Bug", praise: "Praise", other: "Other", page: "Page", contact: "Contact", more: "Load more" },
  };
  const tx = (k) => (TXT[lang] || TXT.vi)[k] || k;
  const root = () => document.getElementById("v-feedback");
  const st = { status: "", page: 1, items: [], total: 0, nw: 0, mig: false, more: false, err: "" };
  const fmt = (iso) => { try { return new Date(iso).toLocaleString(t("locale"), { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }); } catch (e) { return iso; } };
  function render() {
    const r = root(); if (!r) return;
    const chips = ["", "new", "read", "done"].map((s) => '<button class="btn" type="button" data-fbs="' + s + '"' + (st.status === s ? ' aria-pressed="true" style="font-weight:700"' : "") + ">" + esc(tx(s || "all")) + (s === "new" && st.nw ? " (" + st.nw + ")" : "") + "</button>").join(" ");
    const rows = st.items.map((f) => '<div class="card" style="margin:8px 0;padding:12px"><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;font-size:12.5px;color:var(--muted)"><b style="color:var(--ink)">' + esc(tx(f.kind)) + "</b><span>" + esc(fmt(f.created_at)) + "</span><span>" + esc(tx("page")) + ": " + esc(f.page || "-") + "</span>" +
      (f.mailed ? "<span>✉ " + esc(tx("mailed")) + "</span>" : "") + '<span style="margin-left:auto">#' + f.id + "</span></div>" +
      '<p style="margin:8px 0;white-space:pre-wrap;word-break:break-word">' + esc(f.message) + "</p>" +
      (f.contact ? '<p style="margin:0 0 8px;font-size:13px">' + esc(tx("contact")) + ": <b>" + esc(f.contact) + "</b></p>" : "") +
      '<div style="display:flex;gap:6px">' + ["new", "read", "done"].map((s) => '<button class="btn" type="button" data-fbid="' + f.id + '" data-fbto="' + s + '"' + (f.status === s ? ' disabled style="font-weight:700"' : "") + ">" + esc(tx(s)) + "</button>").join("") + "</div></div>").join("");
    r.innerHTML = (st.mig ? '<p class="evmsg bad">' + esc(tx("mig")) + "</p>" : "") + (st.err ? '<p class="evmsg bad">' + esc(st.err) + "</p>" : "") +
      '<div class="card evlist"><div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">' + chips + '<span style="margin-left:auto;color:var(--muted)">' + esc(tx("total")) + ": " + st.total + "</span></div>" + (rows || '<p class="evhint">' + esc(tx("empty")) + "</p>") +
      (st.more ? '<button class="btn" type="button" id="fbMore">' + esc(tx("more")) + "</button>" : "") + "</div>";
  }
  async function load(append) {
    if (!append) { st.page = 1; st.items = []; }
    try {
      const j = await api("feedback?size=30&page=" + st.page + (st.status ? "&status=" + st.status : ""));
      st.items = st.items.concat(j.items || []); st.total = j.total || 0; st.nw = j.new || 0; st.mig = j.error === "migration_required"; st.more = (j.items || []).length === 30; st.err = "";
    } catch (e) { if (e instanceof AuthError) return; st.err = errText(e); }
    render();
  }
  window.loadFeedback = () => load(false);
  document.addEventListener("click", async (e) => {
    const r = root(); if (!r || !r.contains(e.target)) return;
    const s = e.target.closest("[data-fbs]"); if (s) { st.status = s.dataset.fbs; return load(false); }
    if (e.target.closest("#fbMore")) { st.page++; return load(true); }
    const b = e.target.closest("[data-fbid]"); if (!b) return;
    b.disabled = true;
    try { await api("feedback/status", { id: +b.dataset.fbid, status: b.dataset.fbto }); await load(false); } catch (x) { b.disabled = false; if (!(x instanceof AuthError)) { st.err = errText(x); render(); } }
  });
  document.addEventListener("click", (e) => { if (e.target.closest("[data-lang]")) setTimeout(() => { if (!root().hidden) render(); }, 0); });
})();

/* GIAO DIỆN VẼ TRANH "PRO" (DrawPro.open()): màn phủ toàn màn hình; công cụ (bút, sáp, cầu vồng, lấp lánh, xô sơn, tẩy, tem linh vật), bảng 14 màu, cỡ nét, hình tô màu, hoàn tác/làm lại,
   lưu treo tường (khoá "gardenDraw" như cũ) + kệ 6 tranh gần nhất ("gardenDrawGallery"). Cần draw.js, draw-fill.js, draw-templates.js. */
(function (root) {
  "use strict";
  var COLORS = ["#2b2140", "#E5484D", "#FF9A3C", "#FFD24D", "#A3E635", "#34D399", "#38BDF8", "#3B6BFF", "#7C5CFF", "#FF4F81", "#8E5A2B", "#F4C9A0", "#9CA3AF", "#FFFFFF"];
  var TOOLS = [["pen", "✏️", "Bút"], ["marker", "🖍️", "Sáp"], ["rainbow", "🌈", "Cầu vồng"], ["sparkle", "✨", "Lấp lánh"], ["fill", "🪣", "Đổ màu"], ["eraser", "🧽", "Tẩy"], ["stamp", "🐠", "Tem"]];
  var GROUPS = root.DrawStamps.GROUPS, grid, tabs, curG = 0, curStamp = null;
  var el, core, cv, stage, tray, menu, mb, tools = {}, cols = [], stampImgs = {};
  function E(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  function btn(c, h, label, f) { var b = E("button", c, h); b.type = "button"; b.setAttribute("aria-label", label); b.title = label; b.onclick = f; return b; }
  function day() { var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
  function gallery() { try { return JSON.parse(localStorage.getItem("gardenDrawGallery") || "[]"); } catch (e) { return []; } }
  function toast(t) { if (!el) return; var x = E("div", "dp-toast", t); el.appendChild(x); setTimeout(function () { x.remove(); }, 2200); }
  function toggleMenu(on) { if (!menu) return; menu.hidden = on === undefined ? !menu.hidden : !on; mb.classList.toggle("on", !menu.hidden); fit(); }
  function fit() { if (!stage) return; var r = stage.getBoundingClientRect(), cs = getComputedStyle(stage), aw = r.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), ah = r.height - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom), k = Math.min(aw / 800, ah / 600); cv.style.width = Math.floor(800 * k) + "px"; cv.style.height = Math.floor(600 * k) + "px"; }
  function setTool(t) {
    core.set({ tool: t }); Object.keys(tools).forEach(function (k) { tools[k].classList.toggle("on", k === t); }); tray.hidden = t !== "stamp"; fit();
    if (t === "stamp" && !core.get().stamp) pickStamp(GROUPS[0].list[0]);
  }
  function pickStamp(st) {
    var im = stampImgs[st.src]; if (!im) { im = new Image(); im.src = (root.DrawStampData && root.DrawStampData[st.src]) || st.src; stampImgs[st.src] = im; }
    curStamp = st.src; core.set({ stamp: im }); [].forEach.call(grid.children, function (b) { b.classList.toggle("on", b.dataset.src === curStamp); });
  }
  function showGroup(i) {
    curG = i; [].forEach.call(tabs.children, function (b, k) { b.classList.toggle("on", k === i); }); grid.innerHTML = "";
    GROUPS[i].list.forEach(function (st) { var b = E("button", "", "<img alt='" + st.vi + "' src='" + st.src + "'>"); b.type = "button"; b.dataset.src = st.src; b.title = st.vi; b.setAttribute("aria-label", st.vi); b.onclick = function () { pickStamp(st); toggleMenu(false); }; grid.appendChild(b); });
    [].forEach.call(grid.children, function (b) { b.classList.toggle("on", b.dataset.src === curStamp); });
  }
  function setColor(c) { core.set({ color: c }); if (mb) mb.lastChild.style.background = c; cols.forEach(function (b) { b.classList.toggle("on", b.dataset.c === c); }); if (core.get().tool === "eraser") setTool("pen"); }
  function save() {
    var data; try { data = core.data(); } catch (e) { toast("Chưa lưu được tranh, bé thử lại nhé (" + (e && e.name || "lỗi") + ")"); return; }
    var g = gallery(), ok = false; g.unshift({ day: day(), data: data }); g = g.slice(0, 6);
    /* máy đầy bộ nhớ: bỏ dần tranh cũ trên kệ cho tới khi lưu được (tranh mới luôn được ưu tiên) */
    for (var n = g.length; n >= 0 && !ok; n--) {
      try { localStorage.removeItem("gardenDraw"); localStorage.setItem("gardenDraw", JSON.stringify({ day: day(), data: data })); localStorage.setItem("gardenDrawGallery", JSON.stringify(g.slice(0, n))); ok = true; } catch (e) { /* thử lại với ít tranh hơn */ }
    }
    if (!ok) { toast("Máy hết chỗ lưu tranh rồi"); return; }
    toggleMenu(false); try { if (typeof root.showArt === "function") root.showArt(); } catch (e) {} toast("Đã treo tranh lên tường 🖼️"); renderGallery();
  }
  var galEl, tplEl;
  function renderGallery() {
    galEl.innerHTML = ""; var g = gallery(); if (!g.length) { galEl.appendChild(E("span", "dp-none", "Chưa có tranh nào lưu")); return; }
    g.forEach(function (a) { var im = E("img"); im.src = a.data; im.alt = "Tranh ngày " + a.day; im.onclick = function () { core.load(a.data); toggleMenu(false); }; galEl.appendChild(im); });
  }
  function build() {
    el = E("div", "dp-ov"); el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "Vẽ tranh");
    var top = E("div", "dp-top"), und, red, row = E("div", "dp-acts");
    top.appendChild(btn("dp-x", root.HouseIcons ? HouseIcons.x : "✕", "Đóng", close)); top.appendChild(E("span", "dp-sp"));
    und = btn("dp-i", root.HouseIcons ? HouseIcons.undo : "↩", "Hoàn tác", function () { core.undo(); }); red = btn("dp-i", root.HouseIcons ? HouseIcons.redo : "↪", "Làm lại", function () { core.redo(); });
    var rt = E("div", "dp-rt"); rt.appendChild(und); mb = btn("dp-mb", "<b>☰</b><span class='dp-dot'></span>", "Menu vẽ", function () { toggleMenu(); }); rt.appendChild(mb); top.appendChild(rt);
    row.appendChild(red); row.appendChild(btn("dp-i", root.HouseIcons ? HouseIcons.trash : "🗑", "Xoá hết", function () { core.clear(); toggleMenu(false); })); if (root.PlaySound) PlaySound.button(row, "dp-snd");
    row.appendChild(btn("dp-i go", root.HouseIcons ? HouseIcons.save : "💾", "Lưu và treo tường", save));
    stage = E("div", "dp-stage"); cv = E("canvas", "dp-cv"); stage.appendChild(cv);
    var bar = E("div", "dp-tools"); TOOLS.forEach(function (t) { var b = btn("dp-t", "<i>" + t[1] + "</i><span>" + t[2] + "</span>", t[2], function () { setTool(t[0]); }); tools[t[0]] = b; bar.appendChild(b); });
    tray = E("div", "dp-trayw"); tray.hidden = true; tabs = E("div", "dp-stabs"); grid = E("div", "dp-tray");
    GROUPS.forEach(function (g, k) { var b = E("button", "", g.ic + " " + g.vi); b.type = "button"; b.onclick = function () { showGroup(k); }; tabs.appendChild(b); }); tray.appendChild(tabs); tray.appendChild(grid); showGroup(0);
    var pal = E("div", "dp-pal"); COLORS.forEach(function (c) { var b = E("button", "dp-c"); b.type = "button"; b.dataset.c = c; b.style.background = c; b.setAttribute("aria-label", "Màu " + c); b.onclick = function () { setColor(c); }; cols.push(b); pal.appendChild(b); });
    var sz = E("input", "dp-sz"); sz.type = "range"; sz.min = 4; sz.max = 30; sz.value = 10; sz.setAttribute("aria-label", "Cỡ nét"); sz.oninput = function () { core.set({ size: +sz.value }); };
    tplEl = E("div", "dp-tpl"); tplEl.appendChild(E("b", "", "Tô màu:")); var wh = btn("dp-p", "⬜ Trang trắng", "Trang trắng", function () { core.clear(); }); tplEl.appendChild(wh);
    root.DrawTemplates.LIST.forEach(function (t) { tplEl.appendChild(btn("dp-p", t.ic + " " + t.vi, t.vi, function () { core.template(t); setTool("fill"); toggleMenu(false); toast("Chọn màu rồi bấm vào hình để tô nhé!"); })); });
    galEl = E("div", "dp-gal");
    menu = E("div", "dp-menu"); menu.hidden = true; [row, bar, tray, pal, sz, tplEl, galEl].forEach(function (n) { menu.appendChild(n); });
    el.appendChild(stage); el.appendChild(top); el.appendChild(menu); document.body.appendChild(el); stage.addEventListener("pointerdown", function () { toggleMenu(false); }, true);
    core = root.DrawCore.create(cv, { onChange: function (s) { und.disabled = !s.undo; red.disabled = !s.redo; } });
    var a = null; try { a = JSON.parse(localStorage.getItem("gardenDraw") || "null"); } catch (e) {} if (a && a.day === day()) core.load(a.data);
    setTool("pen"); setColor(COLORS[1]); renderGallery(); fit(); setTimeout(fit, 60);
  }
  function onKey(e) { if (el && e.key === "Escape") { e.stopPropagation(); close(); } }
  var gating = false;
  function open() {   /* màn bật loa trước, rồi vào vẽ; nhạc nền êm chạy khi đang bật loa */
    if (el || gating) return; if (!root.PlaySound) return openReal(); gating = true;
    PlaySound.gate({ title: "Vẽ tranh", emoji: "🎨", onBack: function () { gating = false; }, start: function () { gating = false; openReal(); } });
  }
  /* chặn vuốt-back/zoom của trình duyệt khi bé tô: thêm 1 mục lịch sử, back chỉ đóng màn vẽ */
  var guarded = false;
  function onPop() { guarded = false; if (el) close(); }
  function noGesture(e) { e.preventDefault(); }
  function openReal() { if (el) return; build(); try { history.pushState({ dp: 1 }, ""); guarded = true; addEventListener("popstate", onPop); } catch (_) {} el.addEventListener("gesturestart", noGesture); el.addEventListener("gesturechange", noGesture); document.documentElement.style.overscrollBehavior = "none"; addEventListener("resize", fit); addEventListener("keydown", onKey, true); if (root.PlayMusic) PlayMusic.start({ root: 64, step: .7, wave: "triangle", vol: .045 }); }
  function close() { removeEventListener("popstate", onPop); document.documentElement.style.overscrollBehavior = ""; if (guarded) { guarded = false; try { history.back(); } catch (_) {} } if (root.PlayMusic) PlayMusic.stop(); removeEventListener("resize", fit); removeEventListener("keydown", onKey, true); if (el) el.remove(); el = null; menu = null; tools = {}; cols = []; }
  root.DrawPro = { open: open, close: close };
})(window);

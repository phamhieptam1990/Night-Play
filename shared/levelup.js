/* LÊN LEVEL khi kết thúc màn (dùng chung; GAME_RULES mục 5m). Game chỉ cần MỘT lệnh sau bridge.js:
     NPLevel.attach({ levels: 3, cur: () => G.lv - 1, go: i => begin(G.t, { lv: i + 1 }), won: r => G.stars > 0, skip: () => !!(G && (G.daily || G.ch)) })
   - levels: số level (0..levels-1); cur(): level ván vừa chơi (0-based); go(i): bắt đầu ván mới ở level i (dùng đúng hàm bắt đầu ván của game);
     host (tuỳ chọn): bộ chọn khung màn kết thúc nếu không phải #ovEnd/#end/#res/#result/#ovSum;
     dupe (tuỳ chọn): bộ chọn nút "chơi lại" cùng level của game, ẩn đi khi có thanh level (vd "#againBtn");
     endless (tuỳ chọn, true = LEVEL TỰ NÂNG KHÔNG TRẦN): thắng level cuối thì vẫn có nút "Level N+1"; go(i) sẽ nhận i >= levels → game dùng NPLevel.boost(i) để khó thêm;
     won(r) (tuỳ chọn): ván có đạt không (mặc định: luôn); skip() (tuỳ chọn): true thì không hiện (ván hôm nay / thách đấu).
   - Việc làm: lưu level đã mở + sao tốt nhất (localStorage "np-level:<id game>"), khi NP.result thì chèn thanh "Level N+1 ▶" nổi bật + "↻ Level N" phụ vào màn kết thúc.
     Không phạt: thua thì chỉ có "↻ Level N". Không hiện ở chơi hộ (?helper=1) / thách đấu (#ch=) / chơi cùng lúc (?multi=1).
   API: NPLevel.boost(i) → số bậc vượt trần (0 nếu i < levels; 1,2,3… với level N+1, N+2…), tối đa 30 bậc; NPLevel.unlocked() → level cao nhất đã mở (0-based); NPLevel.stars() → {idx: sao}. Giao diện: shared/levelup.css. */
(function () {
  "use strict";
  var NP = window.NP; if (!NP || !NP.gid || window.NPLevel) return;
  var base = ((document.currentScript && document.currentScript.src) || "").replace(/levelup\.js(\?.*)?$/, "");
  if (base) { var lk = document.createElement("link"); lk.rel = "stylesheet"; lk.href = base + "levelup.css"; (document.head || document.documentElement).appendChild(lk); var lm = document.createElement("link"); lm.rel = "stylesheet"; lm.href = base + "levelmap.css"; (document.head || document.documentElement).appendChild(lm); }
  var EXTRA = 30, KEY = "np-level:" + NP.gid, HOSTS = ["ovEnd", "end", "res", "result", "ovSum"];
  var q = new URLSearchParams(location.search), cfg = null, panel = null, poll = 0, dupe = null, host = null, picker = null;
  var off = q.get("helper") === "1" || q.get("multi") === "1" || /^#ch=/.test(location.hash);
  var vi = function () { return (document.documentElement.lang || "vi").slice(0, 2) !== "en"; };

  function total() { return cfg ? (cfg.endless ? cfg.levels + EXTRA : cfg.levels) : 1; }
  function load() { try { var d = JSON.parse(localStorage.getItem(KEY)); if (d && typeof d === "object") return { u: Math.max(0, Math.min(cfg ? total() - 1 : 99, Math.floor(+d.u) || 0)), s: d.s && typeof d.s === "object" ? d.s : {}, f: d.f && typeof d.f === "object" ? d.f : {} }; } catch (e) {} return { u: 0, s: {}, f: {} }; }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }
  function visible(el) { return !!(el && !el.hidden && el.getClientRects().length); }
  function findHost() { if (cfg && cfg.host) { var c = document.querySelector(cfg.host); return visible(c) ? c : null; } for (var i = 0; i < HOSTS.length; i++) { var e = document.getElementById(HOSTS[i]); if (visible(e)) return e; } return null; }
  function clear() { closePick(); clearInterval(poll); poll = 0; if (host) { host.classList.remove("nplv-on"); host = null; } if (dupe) { dupe.style.display = ""; dupe = null; } if (panel && panel.parentNode) panel.parentNode.removeChild(panel); panel = null; }

  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function go(i) { var c = cfg; clear(); try { c.go(i); } catch (e) { if (window.console) console.warn("NPLevel.go", e); } }

  var SV = function (d) { return '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + "</svg>"; };
  var ICON = { next: SV('<path d="M5 12h13M12 5l7 7-7 7"/>'), again: SV('<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>'), menu: SV('<rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><rect x="4" y="14" width="6" height="6" rx="1.5"/><rect x="14" y="14" width="6" height="6" rx="1.5"/>'), lock: SV('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'), close: SV('<path d="M6 6l12 12M18 6L6 18"/>'), check: SV('<path d="M5 12.5l4.5 4.5L19 7"/>'), down: SV('<path d="M12 5v13M6 12l6 6 6-6"/>'), star: SV('<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>') };
  function ib(cls, svg, label, txt) { var b = el("button", cls); b.type = "button"; b.innerHTML = svg + (txt ? "<b>" + txt + "</b>" : ""); b.setAttribute("aria-label", label); b.title = label; return b; }

  function build(cur, res) {
    var N = cfg.levels, d = load(), box = el("div", "nplv"), last = cur >= total() - 1, V = vi();
    var row = el("div", "nplv-row");
    if (res.won && !last) {
      var nx = ib("nplv-next", ICON.next, (V ? "Level khó hơn: " : "Harder level: ") + (cur + 2), cur + 2); nx.onclick = function () { go(cur + 1); }; row.appendChild(nx);
    } else if (res.won && last) { var tr = el("div", "nplv-max"); tr.innerHTML = ICON.star + "<b>" + (cur + 1) + "</b>"; tr.setAttribute("role", "img"); tr.setAttribute("aria-label", V ? "Đã thành thạo tất cả level" : "All levels mastered"); row.appendChild(tr); }
    var rp = ib("nplv-again", ICON.again, (V ? "Chơi lại Level " : "Replay Level ") + (cur + 1)); rp.onclick = function () { go(cur); }; row.appendChild(rp);
    if (N > 1) { var mn = ib("nplv-menu", ICON.menu, V ? "Chọn level" : "Choose level"); mn.onclick = function () { pick(cur); }; row.appendChild(mn); }
    box.appendChild(row);
    if (!res.won && cur > 0 && (+d.f[cur] || 0) >= 2) {   /* thua/bí >=2 lần ở level này: gợi ý nhẹ, không phạt */
      var hn = el("button", "nplv-hint"); hn.type = "button"; hn.innerHTML = ICON.down + "<span>" + (V ? "Thử level thấp hơn?" : "Try a lower level?") + "</span>"; hn.onclick = function () { pick(cur); }; box.appendChild(hn);
    }
    return box;
  }


  /* BẢN ĐỒ level: đường ngoằn ngoèo, level 1 ở dưới cùng đi lên; nút tròn có số + sao/tick/khoá; đoạn đường đã đi tô cam. Cuộn dọc trong khung. */
  /* CẢNH bản đồ: cây, núi, mây, hoa, sao rải hai bên đường (phía xa đường, không đè nút); tất cả là SVG nhỏ, không bấm được */
  var DEC = [
    '<svg viewBox="0 0 40 48"><rect x="17" y="30" width="6" height="16" rx="2" fill="#8d5a2b"/><circle cx="20" cy="20" r="15" fill="#2fb36b"/><circle cx="13" cy="26" r="9" fill="#3fcf80"/><circle cx="28" cy="25" r="9" fill="#27a05f"/></svg>',
    '<svg viewBox="0 0 64 36"><ellipse cx="32" cy="24" rx="28" ry="10" fill="#fff" opacity=".85"/><circle cx="22" cy="18" r="11" fill="#fff" opacity=".9"/><circle cx="38" cy="14" r="13" fill="#fff" opacity=".9"/></svg>',
    '<svg viewBox="0 0 60 44"><path d="M2 42 L22 8 L36 30 L44 18 L58 42Z" fill="#6f7bb8"/><path d="M22 8 L29 20 L22 17 L15 21Z" fill="#fff" opacity=".9"/></svg>',
    '<svg viewBox="0 0 32 40"><rect x="15" y="16" width="3" height="22" fill="#2fb36b"/><circle cx="16" cy="11" r="4" fill="#ffd24a"/><circle cx="9" cy="10" r="5" fill="#ff7aa8"/><circle cx="23" cy="10" r="5" fill="#ff7aa8"/><circle cx="16" cy="4" r="5" fill="#ff7aa8"/><circle cx="16" cy="16" r="5" fill="#ff7aa8"/></svg>',
    '<svg viewBox="0 0 24 24"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.7 7-6.3-3.8-6.3 3.8 1.7-7L2 9.2l7.1-.6z" fill="#ffe27a"/></svg>'
  ], DSZ = [46, 70, 66, 34, 22];
  function scene(box, N, H, xs, ys) {
    var g = el("div", "nplm-scene"); g.setAttribute("aria-hidden", "true");
    for (var k = 0; k < N; k++) for (var j = 0; j < 2; j++) {
      var t = (k * 3 + j * 2 + (j ? 1 : 0)) % 5, side = (xs[k] < 50) === (j === 0), x = side ? 78 + ((k * 7 + j * 5) % 14) : 8 + ((k * 5 + j * 3) % 14), y = ys[k] + (j ? -GAPY * 0.5 : 0) + ((k * 13) % 20) - 10;
      var d = el("i", "nplm-d"); d.innerHTML = DEC[t]; d.style.cssText = "left:" + x + "%;top:" + y + "px;width:" + DSZ[t] + "px;opacity:" + (t === 1 ? ".75" : "1"); g.appendChild(d);
    }
    box.appendChild(g);
  }
  var NS = 52, GAPY = 84, PADY = 44;
  function mapEl(N, cur, d, V) {
    var H = PADY * 2 + (N - 1) * GAPY, xs = [], ys = [], k;
    for (k = 0; k < N; k++) { xs.push(50 + 27 * Math.sin(k * 1.15 + 0.3)); ys.push(H - PADY - k * GAPY); }
    function path(to) { var t = "M" + xs[0] + " " + ys[0]; for (var i = 1; i <= to; i++) { var m = (ys[i - 1] + ys[i]) / 2; t += " C" + xs[i - 1] + " " + m + " " + xs[i] + " " + m + " " + xs[i] + " " + ys[i]; } return t; }
    var gr = el("div", "nplp-map"), box = el("div", "nplm-in"); box.style.height = H + "px";
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"); svg.setAttribute("viewBox", "0 0 100 " + H); svg.setAttribute("preserveAspectRatio", "none"); svg.setAttribute("class", "nplm-svg"); svg.setAttribute("aria-hidden", "true");
    var p1 = document.createElementNS(svg.namespaceURI, "path"); p1.setAttribute("d", path(N - 1)); p1.setAttribute("class", "nplm-road"); svg.appendChild(p1);
    if (d.u > 0) { var p2 = document.createElementNS(svg.namespaceURI, "path"); p2.setAttribute("d", path(Math.min(d.u, N - 1))); p2.setAttribute("class", "nplm-done"); svg.appendChild(p2); }
    box.appendChild(svg); scene(box, N, H, xs, ys);
    for (k = 0; k < N; k++) (function (k) {
      var open = k <= d.u, st = Math.max(0, Math.min(3, +d.s[k] || 0)), c = el("button", "nplm-n" + (open ? "" : " lock") + (k === cur ? " now" : "") + (k === d.u ? " top" : ""));
      c.type = "button"; c.disabled = !open; c.style.left = xs[k] + "%"; c.style.top = ys[k] + "px"; c.style.setProperty("--i", k % 6);
      c.setAttribute("aria-label", "Level " + (k + 1) + (open ? "" : (V ? " (khoá)" : " (locked)")));
      var sub = "";
      if (!open) sub = ICON.lock; else if (st) { for (var j = 0; j < st; j++) sub += ICON.star.replace("<svg", '<svg class="nplp-st"'); } else if (k < d.u) sub = ICON.check;
      c.innerHTML = "<b>" + (k + 1) + '</b><i class="nplp-s">' + sub + "</i>";
      if (open) c.onclick = function () { closePick(); go(k); };
      box.appendChild(c);
    })(k);
    /* linh vật của game đứng cạnh level đang chơi / level cao nhất đã mở (NPArt.mount dựng đúng linh vật + skin của game) */
    var at = k = Math.max(0, Math.min(N - 1, cur >= 0 && cur <= d.u ? cur : d.u)), mh = el("div", "nplm-mas"); mh.style.left = "calc(" + xs[at] + "% " + (xs[at] < 50 ? "+" : "-") + " 74px)"; mh.style.top = ys[at] + "px"; mh.style.setProperty("--f", xs[at] < 50 ? 1 : -1);
    box.appendChild(mh); try { if (window.NPArt && NP.gid) NPArt.preload([NP.gid]).then(function () { var sk = window.NPMascot2 && NPMascot2.getSkin ? NPMascot2.getSkin(NP.gid) : "default"; mh.innerHTML = NPArt.markup(NP.gid, sk, 84); }); } catch (e) {}
    gr.appendChild(box); return gr;
  }
  /* Popup "Chọn level" (dạng BẢN ĐỒ, mapEl ở trên): mọi level 1..trần; đã mở = chơi được (sao tốt nhất / dấu tick), chưa mở = khoá; level hiện tại viền cam. Mở được bất cứ lúc nào từ màn kết thúc. */
  function pick(cur) {
    closePick(); var d = load(), N = Math.min(total(), d.u + 2), V = vi();   /* chỉ hiện level đã mở + MỘT level kế tiếp (khoá); không phơi sẵn level chưa tới */
    var ov = el("div", "nplp"); ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", V ? "Chọn level" : "Choose level");
    var sh = el("div", "nplp-sheet"), hd = el("div", "nplp-head"), cx = ib("nplp-x", ICON.close, V ? "Đóng" : "Close");
    hd.appendChild(el("b", "nplp-t", V ? "Level" : "Levels")); hd.appendChild(cx); sh.appendChild(hd);
    var gr = mapEl(N, cur, d, V);
    sh.appendChild(gr); ov.appendChild(sh); document.body.appendChild(ov); picker = ov;
    cx.onclick = closePick; ov.addEventListener("click", function (e) { if (e.target === ov) closePick(); });
    var nowEl = gr.querySelector(".now") || gr.querySelector(".top"); if (nowEl) { try { nowEl.scrollIntoView({ block: "center" }); } catch (e) {} }
  }
  function closePick() { if (picker && picker.parentNode) picker.parentNode.removeChild(picker); picker = null; }

  function onResult(r) {
    if (!cfg || off) return;
    var cur = cfg.cur(); if (typeof cur !== "number" || !(cur >= 0) || cur >= total()) return;
    try { if (cfg.skip && cfg.skip()) return; } catch (e) {}
    var won = true; try { if (cfg.won) won = !!cfg.won(r || {}); } catch (e) {}
    var d = load(), fresh = false;
    if (!won) { d.f[cur] = (+d.f[cur] || 0) + 1; save(d); }
    if (won) {
      delete d.f[cur];
      if (cur + 1 > d.u && cur + 1 < total()) { d.u = cur + 1; fresh = true; }
      var st = r && r.extra && +r.extra.stars; if (st > 0 && st > (+d.s[cur] || 0)) d.s[cur] = st; save(d);
    }
    clear(); var tries = 0;
    poll = setInterval(function () {
      var h = findHost(); tries++;
      if (!h) { if (tries > 30) clear(); return; }
      clearInterval(poll); poll = 0;
      panel = build(cur, { won: won, fresh: fresh });
      host = h; h.classList.add("nplv-on");
      if (cfg.dupe) { dupe = h.querySelector(cfg.dupe); if (dupe) dupe.style.display = "none"; }   /* nút "Chơi lại" của game trùng với "↻ Level N": ẩn để màn không chật */
      var row = h.querySelector(":scope>.row,:scope>.erow"); if (row) h.insertBefore(panel, row); else h.appendChild(panel);
    }, 100);
  }

  /* bọc NP.result / NP.start: result → hiện thanh level; start → gỡ thanh */
  var oRes = NP.result, oStart = NP.start;
  NP.result = function (r) { var x = oRes && oRes.apply(NP, arguments); try { onResult(r); } catch (e) {} return x; };
  NP.start = function () { clear(); return oStart && oStart.apply(NP, arguments); };

  window.NPLevel = {
    attach: function (c) { cfg = c && (c.levels = Math.min(14, c.levels | 0)) > 1 && typeof c.cur === "function" && typeof c.go === "function" ? c : null; },
    boost: function (i) { return cfg && i >= cfg.levels ? Math.min(EXTRA, i - cfg.levels + 1) : 0; },
    unlocked: function () { return load().u; }, stars: function () { return load().s; },
    /* mở bảng chọn level từ ngoài (nút "Level" trong Control Center ở màn chọn, shared/cc.js); has() = game có level để chọn */
    has: function () { return !!cfg; },
    open: function () { if (!cfg) return false; var c = -1; try { c = cfg.cur(); } catch (e) {} pick(typeof c === "number" && c >= 0 && c < total() ? c : -1); return true; }
  };
})();

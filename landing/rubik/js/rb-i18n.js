/* Đa ngôn ngữ vi/en cho Rubik 3D (khung như tt-i18n/vt-i18n nhưng quét DOM: nguồn viết tiếng Việt, bảng EN ở rb-i18n-en.js).
 * API: RB.i18n = { lang, t(vi) -> chuỗi theo ngôn ngữ, setLang('vi'|'en'), apply(root) }. Sự kiện window 'rb:lang' khi đổi.
 * Lưu RB.set 'lang' (mặc định vi). Chữ trong DOM (text, aria-label, title) được dịch tại chỗ và theo dõi
 * bằng MutationObserver nên màn dựng sau cũng được dịch. Bài học (R4) tự dịch bằng tr(vi,en) đọc RB.i18n.lang. */
(function () {
  var RB = window.RB = window.RB || {}, EN = RB.i18nEn || { map: {}, rules: [] }, ATTRS = ['aria-label', 'title', 'placeholder'];
  var KEY = 'rb-set', orig = new WeakMap(), pending = new Set(), raf = 0, busy = false;
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function initial() {
    var v = load().lang; if (v === 'vi' || v === 'en') return v;
    return 'vi';   // trang tiếng Việt trước; chọn English trong Cài đặt
  }
  var api = { lang: initial() };
  function t(vi) {
    if (api.lang !== 'en' || !vi) return vi;
    var m = vi.match(/^(\s*)([\s\S]*?)(\s*)$/), core = m[2], out = EN.map[core];
    if (out === undefined) for (var i = 0; i < EN.rules.length; i++) { var r = EN.rules[i][0].exec(core); if (r) { out = EN.rules[i][1](r, EN.map); break; } }
    return out === undefined ? vi : m[1] + out + m[3];
  }
  function text(n) {   // nút chữ: đặt data, nhớ bản gốc (vi) để quay lại
    var o = orig.get(n), d = n.data;
    if (o && o.en === d) return;
    var en = t(d);
    if (en !== d) { orig.set(n, { vi: d, en: en }); n.data = en; } else if (o) orig.delete(n);
  }
  function attr(el, a) {
    var v = el.getAttribute(a); if (v == null) return;
    var o = orig.get(el) || {}, k = o[a];
    if (k && k.en === v) return;
    var en = t(v);
    if (en !== v) { o[a] = { vi: v, en: en }; orig.set(el, o); el.setAttribute(a, en); } else if (k) { delete o[a]; }
  }
  function scan(root) {
    if (!root) return; busy = true;
    if (root.nodeType === 3) text(root);
    else if (root.nodeType === 1) {
      var w = document.createTreeWalker(root, 5), n = root;
      do {
        if (n.nodeType === 3) { if (n.parentNode.nodeName !== 'SCRIPT' && n.parentNode.nodeName !== 'STYLE') text(n); }
        else if (n.nodeType === 1) ATTRS.forEach(function (a) { attr(n, a); });
      } while ((n = w.nextNode()));
    }
    busy = false;
  }
  function revert() {   // về tiếng Việt: trả lại chữ gốc ở mọi nơi còn khớp bản dịch
    busy = true;
    var w = document.createTreeWalker(document.body, 5), n = document.body;
    do {
      var o = orig.get(n);
      if (n.nodeType === 3 && o && o.en === n.data) { n.data = o.vi; orig.delete(n); }
      else if (n.nodeType === 1 && o) {
        ATTRS.forEach(function (a) { if (o[a] && o[a].en === n.getAttribute(a)) n.setAttribute(a, o[a].vi); }); orig.delete(n);
      }
    } while ((n = w.nextNode()));
    busy = false;
  }
  function flush() { raf = 0; var l = Array.from(pending); pending.clear(); if (api.lang === 'en') l.forEach(scan); }
  function queue(n) { if (n) { pending.add(n); if (!raf) raf = requestAnimationFrame(flush); } }
  api.t = t; api.apply = function (root) { if (api.lang === 'en') scan(root || document.body); };
  api.setLang = function (l) {
    l = l === 'en' ? 'en' : 'vi'; if (l === api.lang) return l;
    if (l === 'vi') revert();
    api.lang = l; document.documentElement.lang = l;
    if (RB.set && RB.set.set) RB.set.set('lang', l); else { var o = load(); o.lang = l; try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { /* bỏ qua */ } }
    if (l === 'en') scan(document.body);
    window.dispatchEvent(new CustomEvent('rb:lang', { detail: { lang: l } }));
    return l;
  };
  RB.i18n = api; document.documentElement.lang = api.lang;
  new MutationObserver(function (recs) {
    if (busy || api.lang !== 'en') return;
    recs.forEach(function (r) {
      if (r.type === 'childList') r.addedNodes.forEach(queue);
      else if (r.type === 'characterData') queue(r.target); else queue(r.target);
    });
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  function start() { if (api.lang === 'en') scan(document.body); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

/* rb-timer-ui.js - tiện ích dùng chung cho tab Hẹn giờ: RB.tt(vi,en) chọn chuỗi theo RB.i18n.lang, biểu tượng nét, esc().
 * Các mô-đun rb-timer*.js dựng chữ bằng RB.tt rồi vẽ lại khi có sự kiện 'rb:lang'. */
(function () {
  var RB = window.RB = window.RB || {};
  var P = {
    shuffle: '<path d="M3 7h3.5c3.5 0 4.5 10 8.5 10H20M3 17h3.5c1.5 0 2.6-1.2 3.5-2.8M14 7h6M17.5 3.5L21 7l-3.5 3.5M17.5 13.5L21 17l-3.5 3.5"/>',
    more: '<circle cx="5.5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="18.5" cy="12" r="1.3"/>',
    eye: '<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
    trash: '<path d="M4 7h16M9 7V4.5h6V7M6.5 7l.8 12.5h9.4L17.5 7M10 11v5M14 11v5"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    cube: '<path d="M12 3.4l7.4 3.9v8.4L12 19.6l-7.4-3.9V7.3L12 3.4z"/><path d="M4.6 7.3L12 11.2l7.4-3.9M12 11.2v8.4"/>',
    trophy: '<path d="M7 4h10v5a5 5 0 01-10 0V4zM7 6H4v1.5A3.5 3.5 0 007.5 11M17 6h3v1.5A3.5 3.5 0 0116.5 11M12 14v4M8.5 20h7"/>'
  };
  RB.tt = function (vi, en) { return RB.i18n && RB.i18n.lang === 'en' && en ? en : vi; };
  RB.tIcon = function (n) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + P[n] + '</svg>'; };
  RB.tEsc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
})();

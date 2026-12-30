/* rb-badges-icons.js - biểu tượng SVG khắc nét cho huy hiệu Rubik (V14): viền huy chương tròn + hình nét vẽ trong lưới 24x24, màu theo CSS (css/rb-badges.css).
 * API: RB.badgeIcon(id) -> chuỗi <svg class="bd-svg">. Mỗi id có một hình riêng; số/ chữ dùng <text> (cỡ nhỏ, đậm). */
(function () {
  var RB = window.RB = window.RB || {};
  var star = '<path d="M12 3.6l2.5 5.2 5.6.8-4.1 3.9 1 5.6-5-2.7-5 2.7 1-5.6-4.1-3.9 5.6-.8z"/>';
  var watch = function (n) { return '<circle cx="12" cy="13.4" r="7.2"/><path d="M9.6 3.4h4.8M12 6.2v1.4M18 7.4l1.2-1.2"/><text x="12" y="16" class="bd-tx" font-size="7">' + n + '</text>';
    };
  
  var flame = function (n) { return '<path d="M12.2 3.2c.6 3 4.7 5 4.7 9.4a4.9 4.9 0 01-9.8 0c0-1.9.9-3.1 1.9-4' +
      ' .3 1.2.9 2 1.9 2.1-.2-2.9.4-5.2 1.3-7.5z"/><text x="12" y="17.4" class="bd-tx" font-size="6">' + n + '</text>'; };
  var cal = function (g) { return '<rect x="4" y="5.4" width="16" height="14.6" rx="3"/><path d="M4 10h16M8.4 3.4v4M15.6 3.4v4"/>' + g; };
  var plus = '<path d="M9.4 4.6h5.2v4.8h4.8v5.2h-4.8v4.8H9.4v-4.8H4.6V9.4h4.8z"/>';
  var G = {
    first: star, sub60: watch('60'), sub30: watch('30'), sub20: watch('20'),
    n10: '<text x="12" y="15.8" class="bd-tx" font-size="10.5">10</text>', n100: '<text x="12" y="15.4" class="bd-tx" font-size="8.6">100</text>',
    pll: '<text x="12" y="15" class="bd-tx" font-size="8.2">PLL</text>', oll: '<text x="12" y="15" class="bd-tx" font-size="8.2">OLL</text>',
    s3: flame(3), s7: flame(7), s30: flame(30),
    bld: '<path d="M2.6 12S6 6.2 12 6.2 21.4 12 21.4 12 18 17.8 12 17.8 2.6 12 2.6 12z"/><circle cx="12" cy="12" r="2.8"/><path d="M4.6 19.4L19.4 4.6"/>',
    cross: plus, cross10: '<g transform="translate(12 9) scale(.64) translate(-12 -12)">' + plus + '</g><text x="12" y="20.4" class="bd-tx" font-size="6.4">x10</text>',
      daily: cal('<path d="M8.6 14.6l2.4 2.4 4.6-4.8"/>'), daily3: cal('<text x="12" y="17.6" class="bd-tx" font-size="6.4">3</text>')
  };
  for (var f = 1; f <= 7; f++) G['f' + f] = '<path d="M4 20h16M6 16h12M8 12h8"/><text x="12" y="9.4" class="bd-tx" font-size="8">' + f + '</text>';
  G.full = '<path d="M12 3l8 4.2v9.6L12 21l-8-4.2V7.2L12 3z"/><path d="M8 12.4l3 3 5-5.4"/>'; G.solo =
    '<path d="M9 18h6M12 4a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2V17h5v-.1c0-.8.4-1.5 1-2A6 6 0 0012 4z"/><path d="M4 4l16 16"/>';
  G.u5 = watch('5p'); G.u3 = watch('3p'); G.u2 = watch('2p');
  RB.badgeIcon = function (id) {
    return '<svg class="bd-svg" viewBox="0 0 24 24" aria-hidden="true">' +
      '<circle class="bd-ring" cx="12" cy="12" r="11"/><g class="bd-g" transform="translate(12 12) scale(.66) translate(-12 -12)">' + (G[id] || star) + '</g></svg>';
  };
})();

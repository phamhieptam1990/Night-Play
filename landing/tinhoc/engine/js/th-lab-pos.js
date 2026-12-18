/* Vị trí vật trong Phòng Lab isometric theo số chủ đề N (1..8): mỗi phần tử [x %, hàng]; hàng 0..3 (0 = đỉnh bàn kính, 3 = đáy), có thể lẻ.
   Vật rộng ~124px (104px khi N >= 7, class th-wide) nên hai vật cùng hàng cách nhau >= 45% (N < 7) hoặc >= 32% (N >= 7) bề ngang. TH.labPos(N) → mảng vị trí; N > 8 dùng bố cục 8 (nên gộp chủ đề "chùm"). */
(function () {
  var POS_BY_N = {
    1: [[50, 1.5]],
    2: [[30, 0.6], [70, 2.4]],
    3: [[50, 0.2], [26, 2.2], [74, 2.2]],
    4: [[50, 0], [24, 1.5], [76, 1.5], [50, 3]],
    5: [[27, 0], [73, 0], [50, 1.5], [27, 3], [73, 3]],
    6: [[50, 0], [25, 1], [75, 1], [25, 2], [75, 2], [50, 3]],
    7: [[34, 0], [66, 0], [18, 1.5], [50, 1.5], [82, 1.5], [34, 3], [66, 3]],
    8: [[18, 0], [50, 0], [82, 0], [34, 1.5], [66, 1.5], [18, 3], [50, 3], [82, 3]],
  };
  window.TH.labPos = function (n) {
    return POS_BY_N[Math.max(1, Math.min(8, n))];
  };
})();

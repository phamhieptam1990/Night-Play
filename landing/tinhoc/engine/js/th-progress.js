/* Tiến độ theo lớp trong localStorage "th-progress-<id lớp>": { b04: { done: 1, score: 5, total: 6, step: 2 } }. Lớp 10 đọc thêm khóa cũ "th10-progress" (chép sang một lần).
   status(n): "done" | "open" | "lock". Cũng ghi "th-last" (lớp/bài mở gần nhất) cho cổng chọn lớp. */
(function () {
  var T = window.TH,
    KEY = "th-progress-" + (T.cls ? T.cls.id : "x"),
    OLD = T.cls && T.cls.id === "lop-10" ? "th10-progress" : null;
  function all() {
    try {
      return JSON.parse(T.store.get(KEY, OLD)) || {};
    } catch (e) {
      return {};
    }
  }
  T.progress = {
    get: function (id) {
      return all()[id] || {};
    },
    set: function (id, patch) {
      var a = all(),
        o = a[id] || {};
      for (var k in patch) o[k] = patch[k];
      a[id] = o;
      T.store.set(KEY, JSON.stringify(a));
    },
    status: function (n) {
      return T.READY.indexOf(n) < 0 ? "lock" : T.progress.get(T.lid(n)).done ? "done" : "open";
    },
    clear: function () {
      T.store.del(KEY);
    },
    /* đọc tiến độ của lớp bất kỳ (cổng chọn lớp): { b04: {...} } */
    forClass: function (id) {
      try {
        return JSON.parse(T.store.get("th-progress-" + id, id === "lop-10" ? "th10-progress" : null)) || {};
      } catch (e) {
        return {};
      }
    },
    last: function () {
      try {
        return JSON.parse(T.store.get("th-last")) || null;
      } catch (e) {
        return null;
      }
    },
    setLast: function (n) {
      T.store.set("th-last", JSON.stringify({ cls: T.cls.id, n: n, t: Date.now() }));
    },
  };
})();

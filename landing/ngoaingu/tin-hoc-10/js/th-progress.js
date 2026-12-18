/* Tiến độ trong localStorage "th10-progress": { b04: { done: 1, score: 5, total: 6, step: 2 } }. status(n): "done" | "open" | "lock". */
(function () {
  var T = window.TH10,
    KEY = "th10-progress";
  function all() {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || {};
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
      try {
        localStorage.setItem(KEY, JSON.stringify(a));
      } catch (e) {}
    },
    status: function (n) {
      return T.READY.indexOf(n) < 0 ? "lock" : T.progress.get(T.lid(n)).done ? "done" : "open";
    },
    clear: function () {
      try {
        localStorage.removeItem(KEY);
      } catch (e) {}
    },
  };
})();

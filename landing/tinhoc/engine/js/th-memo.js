/* Nhớ việc học sinh đã làm trong một bài (th-play.js dùng): làm ở tab sau trước thì tới lượt nhiệm vụ vẫn được tính.
   TH.memo(match) → { note(e) → bản ghi, find(nhiệm vụ) → bản ghi còn dùng được hoặc null }. Bản ghi đã tính cho một nhiệm vụ (used) không tính lại.
   Hai loại sự kiện: VIỆC đã làm (run, done, pair, answer, bộ đếm có total...) thì giữ hết; TRẠNG THÁI hiện tại của widget (giá trị, thanh trượt, công tắc...)
   thì chỉ giữ bản mới nhất, để không hoàn thành sai khi em đã đổi sang giá trị khác. */
(function () {
  var T = window.TH,
    STATE = { value: 1, rgb: 1, depth: 1, unit: 1, change: 1, toggle: 1, zoom: 1, layer: 1, textpath: 1, split: 1, slice: 1, input: 1 };
  T.memo = function (match) {
    var done = [],
      latest = {},
      acted = {};
    return {
      note: function (e) {
        var rec = { e: e, used: false };
        if (!STATE[e.type] || e.total !== undefined) {
          done.push(rec);
          if (done.length > 200) done.shift();
        } else {
          latest[e.tab + "|" + e.type] = rec;
          var sub = e.act || e.key;
          if (sub) acted[e.tab + "|" + e.type + "|" + sub] = rec;
        }
        return rec;
      },
      find: function (m) {
        var w = m.when,
          sub = w && typeof w === "object" && (w.act || w.key),
          states = sub ? acted : latest,
          list = done.concat(Object.keys(states).map(function (k) { return states[k]; }));
        for (var i = 0; i < list.length; i++) {
          var r = list[i];
          if (!r.used && (m.tab == null || r.e.tab === m.tab) && match(w, r.e)) return r;
        }
        return null;
      },
    };
  };
})();

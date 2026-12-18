/* Điều phối ba lớp trong một khung: Lab (trang chủ) → bàn chủ đề (#tN) → sân chơi (#bNN). Chuyển cảnh bằng zoom từ vật/bộ phận vừa chạm; nút ← và nút Back của trình duyệt đi ngược lại. */
(function () {
  var T = window.TH10,
    h = T.h,
    host,
    layer = null,
    cur = { v: "lab" },
    from = null;
  var topicOf = function (n) {
    return T.TOPICS.filter(function (t) {
      return t.lessons.some(function (l) {
        return l.n === n;
      });
    })[0];
  };
  function mount(el, src) {
    /* lớp cũ giữ lại tới khi zoom xong để còn lấy toạ độ vật vừa chạm */
    var old = layer;
    if (old && T.sfx) T.sfx("whoosh");
    layer = { el: el, destroy: null };
    host.append(el);
    var p = T.fx.zoomIn(el, src);
    if (old) {
      if (old.destroy) old.destroy();
      old.el.style.pointerEvents = "none";
      var rm = function () {
        old.el.remove();
      };
      p.then(rm);
      setTimeout(rm, 700);
    }
    return layer;
  }
  function lab() {
    cur = { v: "lab" };
    mount(
      T.lab.buildLab({
        onTopic: function (n, b) {
          from = b;
          go("#t" + n);
        },
      }),
      from,
    );
    from = null;
  }
  function bench(n) {
    cur = { v: "bench", n: n };
    var tp = T.TOPICS[n - 1],
      key = "th10-open-" + n,
      seen = false;
    try {
      seen = !!sessionStorage.getItem(key);
    } catch (e) {}
    if (!seen && T.lab.buildOpen) {
      var o = T.lab.buildOpen(tp, {
        onStart: function () {
          try {
            sessionStorage.setItem(key, "1");
          } catch (e) {}
          cur = { v: "none" };
          route();
        },
        onBack: function () {
          history.back();
        },
      });
      mount(o, from);
      from = null;
      return;
    }
    mount(
      T.lab.buildBench(tp, {
        onLesson: function (ln, b) {
          from = b;
          go("#" + T.lid(ln));
        },
        onBack: function () {
          history.back();
        },
      }),
      from,
    );
    from = null;
  }
  function play(n) {
    var id = T.lid(n);
    cur = { v: "play", n: n };
    T.loadLesson(id).then(
      function (def) {
        var p = T.play.build(id, def, {
          onBack: function () {
            history.back();
          },
          onDone: function () {
            history.back();
          },
        });
        mount(p.el, from).destroy = p.destroy;
        from = null;
      },
      function () {
        host.textContent = "";
        host.append(h("p", { class: "th-note", text: "Không tải được bài học. Em kiểm tra mạng rồi thử lại." }));
      },
    );
  }
  function go(hash) {
    history.pushState(null, "", hash);
    route();
  }
  function route() {
    var m = /^#t(\d)$/.exec(location.hash),
      b = /^#b(\d\d)$/.exec(location.hash);
    if (b && T.READY.indexOf(+b[1]) >= 0) {
      if (cur.v !== "play" || cur.n !== +b[1]) play(+b[1]);
    } else if (m && T.TOPICS[+m[1] - 1]) {
      if (cur.v !== "bench" || cur.n !== +m[1]) bench(+m[1]);
    } else if (cur.v !== "lab" || !layer) lab();
  }
  T.app = {
    start: function () {
      host = document.getElementById("thApp");
      host.textContent = "";
      window.addEventListener("popstate", route);
      window.addEventListener("hashchange", route);
      route();
    },
  };
})();

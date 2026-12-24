/* Widget "quiz-pick": chọn đáp án dạng thẻ (chữ, biểu tượng hoặc hình). Một hoặc nhiều câu.
   params: { questions:[{ q, options:[{label, emoji?, img?, ok:true}], multi?, explain? }] }  (hoặc đặt q/options/explain ngay trong params cho một câu)
   Tuỳ chọn: p.skin "chat|feed|code|cards"; options[i].icon (tên icon Tabler) + .sub (chữ phụ); label/q/explain chấp nhận **từ khoá** (TH.kw);
   questions[i].scene (đường dẫn hình, hoặc tên "toolbar"/"bezier" trong img/scene/hot/) hiện phía trên câu hỏi;
   questions[i].hot:[{id,x,y,w,h (phần trăm theo hình),ok,label}] + scene: chạm thẳng vào vùng hình thay cho thẻ đáp án; questions[i].who (tên người nói, skin chat/feed).
   Chọn sai thì thẻ rung, gạch nét đứt kèm dấu ✗ rồi thử lại; đúng thì dấu ✓ + lời giải thích, nút "Câu tiếp".
   Sự kiện: answer {q, ok}, value {v: số câu đúng, total}, done. */
(function () {
  var T = window.TH,
    h = T.h;
  T.widget("quiz-pick", function (host, p, api) {
    api = api || {};
    var emit = api.emit || function () {},
      fs = api.fs || function () { return 1; },
      qs = p.questions || [p],
      skin = p.skin || "",
      qi = 0,
      score = 0,
      tries = 0,
      timers = [],
      chosen = [];
    var redo = T.redoBtn(function () { qi = 0; score = 0; grid.classList.remove("done"); emit("reset", {}); emit("value", { v: 0, total: qs.length }); show(); });
    var root = h("div", { class: "thw qp" + (skin ? " qp-" + skin : ""), "data-skin": skin || null }),
      head = h("div", { class: "qp-head" }),
      qEl = h("div", { class: "qp-q", id: "qp-q" + Math.random().toString(36).slice(2, 7) }),
      grid = h("div", { class: "qp-grid", role: "group" }),
      note = h("div", { class: "thw-box thw-read qp-note", role: "status", "aria-live": "polite", hidden: true }),
      btns = h("div", { class: "thw-btns qp-btns" });
    grid.setAttribute("aria-labelledby", qEl.id);
    var pic = h("div", { class: "qp-pic" }),
      who = h("div", { class: "qp-who" }),
      post = skin === "feed" ? h("div", { class: "qp-post" }, who, qEl, pic) : null;
    if (post) root.append(head, post, grid, note, btns);
    else root.append.apply(root, [head, skin === "chat" ? who : null, qEl, pic, grid, note, btns].filter(Boolean));
    host.append(root);
    show();
    function scenePath(k) { return /[\/.]/.test(k) ? k : "/tinhoc/engine/img/scene/hot/" + k + ".svg"; }
    function plain(t) { return String(t).replace(/\*\*/g, ""); }
    function show() {
      var q = qs[qi],
        hot = !!q.hot,
        opts = hot ? q.hot.map(function (x) { return { label: x.label || x.id, ok: x.ok, box: x }; }) : q.options,
        n = opts.length;
      q.opts = opts;
      tries = 0;
      chosen = [];
      root.setAttribute("data-big", fs() >= 1.3 ? "1" : "0");
      root.setAttribute("data-n", String(n));
      head.textContent = qs.length > 1 ? "Câu " + (qi + 1) + "/" + qs.length : "";
      head.hidden = qs.length < 2;
      qEl.textContent = "";
      qEl.append.apply(qEl, T.kw(q.q));
      who.textContent = "";
      who.hidden = !(skin === "chat" || skin === "feed");
      if (!who.hidden) {
        who.append(skin === "feed" ? h("span", { class: "qp-av", "aria-hidden": "true" }, T.icon("user", 16)) : T.icon("user", 16), q.who || (skin === "feed" ? "Bạn bè" : "Tin nhắn"));
      }
      pic.textContent = "";
      pic.hidden = hot || !q.scene;
      if (!hot && q.scene) pic.append(h("img", { class: "qp-pimg", src: scenePath(q.scene), alt: q.sceneAlt || "", draggable: "false" }));
      grid.textContent = "";
      grid.classList.toggle("qp-scene", hot);
      root.classList.toggle("qp-hotq", hot);
      if (hot) grid.append(h("img", { src: scenePath(q.scene), alt: q.sceneAlt || "", draggable: "false" }));
      note.hidden = true;
      btns.textContent = "";
      if (qi > 0) btns.append(redo);
      opts.forEach(function (o, i) {
        var bx = o.box,
          b = h(
            "button",
            {
              class: "thw-key qp-opt" + (hot ? " qp-hot" : ""),
              type: "button",
              role: q.multi ? "checkbox" : "radio",
              "aria-checked": "false",
              "aria-label": hot ? plain(o.label) : null,
              style: bx ? { left: bx.x + "%", top: bx.y + "%", width: bx.w + "%", height: bx.h + "%" } : null,
              on: { click: function () { choose(q, o, b, i); } },
            },
            o.img ? h("img", { class: "qp-img", src: o.img, alt: o.alt || "", draggable: "false" }) : o.emoji ? h("span", { class: "qp-em", "aria-hidden": "true", text: o.emoji }) : null,
            o.icon ? h("span", { class: "qp-ic", "aria-hidden": "true" }, T.icon(o.icon, skin === "cards" ? 26 : 20)) : null,
            h("span", { class: "qp-tx" }, h("span", { class: "qp-lab" }, T.kw(o.label)), o.sub ? h("span", { class: "qp-sub" }, T.kw(o.sub)) : null),
            h("i", { class: "qp-mark", "aria-hidden": "true" }),
          );
        o.el = b;
        grid.append(b);
      });
      if (q.multi) btns.append(h("button", { class: "th-btn pri", type: "button", on: { click: function () { submit(q); } } }, T.icon("check", 18), "Kiểm tra"));
    }
    function mark(o, s) {
      o.el.classList.remove("ok", "bad");
      if (s === "ok" || s === "bad") o.el.classList.add(s);
      if (s === "ok") o.el.setAttribute("aria-checked", "true");
      o.el.querySelector(".qp-mark").textContent = s === "ok" ? "✓" : s === "bad" ? "✗" : "";
    }
    function choose(q, o, b) {
      if (grid.classList.contains("done")) return;
      if (q.multi) {
        var on = b.getAttribute("aria-checked") !== "true";
        b.setAttribute("aria-checked", String(on));
        mark(o, on ? "sel" : null);
        b.classList.toggle("sel", on);
        return;
      }
      if (b.classList.contains("bad")) return;
      tries++;
      if (o.ok) finish(q, true);
      else {
        mark(o, "bad");
        b.setAttribute("aria-disabled", "true");
        if (api.no) api.no();
        note.hidden = false;
        note.textContent = "Chưa đúng, thử thẻ khác nhé.";
        emit("answer", { q: qi, ok: false });
      }
    }
    function submit(q) {
      var good = q.opts.every(function (o) { return !!o.ok === o.el.classList.contains("sel"); });
      tries++;
      if (good) return finish(q, true);
      if (api.no) api.no();
      q.opts.forEach(function (o) { if (o.el.classList.contains("sel") && !o.ok) { o.el.classList.remove("sel"); o.el.setAttribute("aria-checked", "false"); mark(o, "bad"); } });
      note.hidden = false;
      note.textContent = "Chưa đủ hoặc có thẻ sai, em thử lại nhé.";
      emit("answer", { q: qi, ok: false });
    }
    function finish(q, ok) {
      grid.classList.add("done");
      q.opts.forEach(function (o) { if (o.ok) mark(o, "ok"); });
      if (tries === 1) score++;
      if (api.ok) api.ok();
      note.hidden = false;
      note.textContent = "";
      note.append.apply(note, T.kw(q.explain || "Đúng rồi!"));
      btns.textContent = "";
      btns.append(redo);
      emit("answer", { q: qi, ok: true });
      emit("value", { v: score, total: qs.length });
      if (qi < qs.length - 1)
        btns.append(h("button", { class: "th-btn pri", type: "button", on: { click: function () { qi++; grid.classList.remove("done"); show(); } } }, "Câu tiếp", T.icon("next", 18)));
      else emit("done", { score: score, total: qs.length });
    }
    return {
      destroy: function () {
        timers.forEach(clearTimeout);
        host.textContent = "";
      },
    };
  });
})();

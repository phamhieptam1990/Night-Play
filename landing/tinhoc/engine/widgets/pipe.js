/* Widget "pipe": ống xử lí — dữ liệu vào → xử lí → kết quả, hạt dữ liệu chạy từng hạt.
   params: { presets: [{ label, inputs: ["7","9"], proc: "Tính trung bình", outputs: ["8"], info: "Điểm trung bình là 8: thông tin giúp em biết mình học khá." }] } */
(function () {
  var T = window.TH,
    h = T.h;
  T.widget("pipe", function (host, p, ctx) {
    var emit = (ctx && ctx.emit) || function () {};
    var pre = p.presets || [],
      cur = 0,
      gen = 0,
      busy = false;
    var tabs = h("div", { class: "thw-row pipe-presets", role: "radiogroup", "aria-label": "Chọn ví dụ" });
    var inB = h("div", { class: "pipe-tk" }),
      outB = h("div", { class: "pipe-tk" }),
      procB = h("div", { class: "pipe-box pipe-proc" });
    var track = h(
      "div",
      { class: "pipe-track" },
      h("div", { class: "pipe-box" }, h("b", { text: "Dữ liệu vào" }), inB),
      h("span", { class: "pipe-arr" }, T.icon("next", 16)),
      procB,
      h("span", { class: "pipe-arr" }, T.icon("next", 16)),
      h("div", { class: "pipe-box" }, h("b", { text: "Kết quả" }), outB),
    );
    var info = h("div", { class: "thw-box thw-read", role: "status", "aria-live": "polite" });
    var run = h("button", { class: "th-btn pri", type: "button", on: { click: go } }, T.icon("play", 18), "Chạy");
    var rst = h(
      "button",
      {
        class: "th-btn sec",
        type: "button",
        on: {
          click: function () {
            setup(cur);
          },
        },
      },
      T.icon("reset", 18),
      "Làm lại",
    );
    host.append(h("div", { class: "thw" }, tabs, track, h("div", { class: "thw-btns" }, run, rst), info));
    pre.forEach(function (s, i) {
      var b = h(
        "button",
        {
          class: "thw-tab",
          type: "button",
          role: "radio",
          "aria-checked": i === 0 ? "true" : "false",
          on: {
            click: function () {
              setup(i);
            },
          },
        },
        s.icon ? h("img", { class: "pipe-ic", src: s.icon, alt: "", width: 32, height: 32, draggable: "false" }) : null,
        h("span", { text: s.label }),
      );
      tabs.append(b);
    });
    function tok(t, alt) {
      /* dữ liệu = thẻ rời; thông tin (đầu ra) = thẻ có bóng đèn sáng */
      return h("span", { class: "thw-tok" + (alt ? " alt" : "") }, alt ? T.icon("bulb", 14) : null, t);
    }
    function setup(i) {
      gen++;
      busy = false;
      cur = i;
      var s = pre[i];
      emit("preset", { i: i });
      [].forEach.call(tabs.children, function (b, k) {
        b.setAttribute("aria-checked", k === i ? "true" : "false");
      });
      [].forEach.call(track.querySelectorAll(".th-fly"), function (e) {
        e.remove();
      });
      inB.textContent = "";
      outB.textContent = "";
      procB.textContent = "";
      s.inputs.forEach(function (t) {
        inB.append(tok(t));
      });
      if (p.machine) procB.append(h("img", { class: "pipe-mach", src: p.machine, alt: "", width: 56, height: 56, draggable: "false" }));
      procB.append(h("span", { text: s.proc }));
      procB.classList.remove("pipe-on");
      info.textContent = "Bấm “Chạy” để xem dữ liệu đi qua ống xử lí.";
      run.disabled = false;
    }
    async function go() {
      if (busy) return;
      busy = true;
      run.disabled = true;
      var my = ++gen,
        s = pre[cur];
      if (T.fx.reduced()) {
        outB.textContent = "";
        s.outputs.forEach(function (t) {
          outB.append(tok(t, true));
        });
        info.textContent = s.info;
        busy = false;
        run.disabled = false;
        emit("run", { i: cur });
        return;
      }
      var pr = procB.getBoundingClientRect(),
        kids = [].slice.call(inB.children);
      for (var i = 0; i < kids.length; i++) {
        if (my !== gen) return;
        var r = kids[i].getBoundingClientRect(),
          c = tok(kids[i].textContent);
        c.classList.add("th-fly");
        kids[i].style.visibility = "hidden";
        await T.fx.fly(track, c, r, { left: pr.left + pr.width / 2 - r.width / 2, top: pr.top + pr.height / 2 - r.height / 2 }, 420);
        c.remove();
        procB.classList.add("pipe-on");
        T.fx.flip(procB);
      }
      if (my !== gen) return;
      info.textContent = "Đang xử lí…";
      await T.fx.sleep(350);
      if (my !== gen) return;
      for (var j = 0; j < s.outputs.length; j++) {
        var o = tok(s.outputs[j], true);
        outB.append(o);
        o.style.visibility = "hidden";
        var tr = o.getBoundingClientRect(),
          pr2 = procB.getBoundingClientRect(),
          c2 = tok(s.outputs[j], true);
        c2.classList.add("th-fly");
        await T.fx.fly(track, c2, { left: pr2.left + pr2.width / 2 - tr.width / 2, top: pr2.top + pr2.height / 2 - tr.height / 2 }, tr, 450);
        c2.remove();
        o.style.visibility = "";
        T.fx.pop(o);
      }
      if (my !== gen) return;
      info.textContent = s.info;
      procB.classList.remove("pipe-on");
      busy = false;
      run.disabled = false;
      emit("run", { i: cur });
    }
    setup(0);
    return {
      destroy: function () {
        gen++;
      },
    };
  });
})();

/* Widget "shapes": hai hình chồng nhau (vuông ở dưới, tròn ở trên, kéo được) và 6 phép ghép của lệnh Path: Union / Intersection / Difference / Exclusion / Division / Cut Path.
   Vẽ bằng SVG clipPath + mask. params: { mode: "union" } (phép mở đầu, tùy chọn) */
(function () {
  var T = window.TH,
    h = T.h,
    S = T.svg;
  var MODES = [
    ["none", "Hai hình", "Hình vuông nằm dưới, hình tròn nằm trên. Kéo hình tròn (hoặc dùng phím mũi tên) rồi chọn một phép ghép."],
    ["union", "Union", "Hợp: giữ mọi phần thuộc một trong hai hình, thành một hình liền."],
    ["inter", "Intersection", "Giao: chỉ giữ phần chung của hai hình."],
    ["diff", "Difference", "Hiệu: phần hình dưới (vuông) trừ đi phần hình trên (tròn)."],
    ["excl", "Exclusion", "Hiệu đối xứng: hợp trừ đi phần giao, chỉ còn các phần không chung."],
    ["div", "Division", "Chia: hình dưới bị cắt thành các mảnh theo đường viền hình trên (hai mảnh tách rời)."],
    ["cut", "Cut Path", "Cắt đường: chỉ cắt nét viền của hình dưới tại chỗ giao; kết quả là các đoạn nét, không có màu tô."],
  ];
  T.widget("shapes", function (host, p, ctx) {
    var emit = (ctx && ctx.emit) || function () {};
    var moved = false,
      id = T.uid("sh"),
      mode = p.mode || "none",
      cx = 125,
      cy = 100,
      R = 52,
      SQ = { x: 36, y: 48, w: 104 };
    var svg = S("svg", {
      class: "sh-svg thw-svg",
      viewBox: "0 0 240 190",
      role: "img",
      "aria-label": "Hình vuông và hình tròn chồng nhau",
      tabindex: "-1",
    });
    var defs = S("defs"),
      layer = S("g"),
      hit = S("circle", {
        class: "sh-hit",
        r: R + 6,
        fill: "transparent",
        tabindex: "0",
        role: "slider",
        "aria-label": "Hình tròn: kéo hoặc dùng phím mũi tên để di chuyển",
        "aria-valuetext": "",
      });
    svg.append(defs, layer, hit);
    var say = h("div", { class: "thw-box thw-read", role: "status", "aria-live": "polite" }),
      modes = h("div", { class: "sh-modes", role: "radiogroup", "aria-label": "Chọn phép ghép" });
    MODES.forEach(function (m) {
      modes.append(
        h(
          "button",
          {
            class: "thw-tab",
            type: "button",
            role: "radio",
            "aria-checked": "false",
            "data-m": m[0],
            on: {
              click: function () {
                mode = m[0];
                draw();
                T.fx.pop(svg);
                emit("mode", { mode: mode, moved: moved });
              },
            },
          },
          m[1],
        ),
      );
    });
    var rst = h(
      "button",
      {
        class: "th-btn sec",
        type: "button",
        on: {
          click: function () {
            cx = 125;
            cy = 100;
            draw();
          },
        },
      },
      T.icon("reset", 18),
      "Đặt lại vị trí",
    );
    host.append(h("div", { class: "thw" }, svg, modes, say, h("div", { class: "thw-btns" }, rst)));
    function sq(a) {
      return S("rect", Object.assign({ x: SQ.x, y: SQ.y, width: SQ.w, height: SQ.w }, a));
    }
    function ci(a) {
      return S("circle", Object.assign({ cx: cx, cy: cy, r: R }, a));
    }
    var A = "fill:var(--accent)",
      Al = "fill:color-mix(in srgb,var(--accent) 38%,var(--panel))",
      I = "fill:color-mix(in srgb,var(--ink) 18%,var(--panel))";
    function draw() {
      defs.textContent = "";
      layer.textContent = "";
      var cC = S("clipPath", { id: id + "c" }, ci()),
        cS = S("clipPath", { id: id + "s" }, sq()),
        big = { x: -10, y: -10, width: 260, height: 210, fill: "#fff" };
      var mD = S("mask", { id: id + "d" }, S("rect", big), ci({ fill: "#000" })),
        mE = S("mask", { id: id + "e" }, S("rect", big), sq({ fill: "#000" }));
      defs.append(cC, cS, mD, mE);
      var ol = { fill: "none", stroke: "var(--ink)", "stroke-width": 1.5, "stroke-dasharray": "4 3", opacity: ".55" };
      if (mode === "none")
        layer.append(sq({ style: Al, stroke: "var(--ink)", "stroke-width": 2 }), ci({ style: I, stroke: "var(--ink)", "stroke-width": 2 }));
      else {
        if (mode === "union") layer.append(sq({ style: A }), ci({ style: A }));
        if (mode === "inter") layer.append(ci({ style: A, "clip-path": "url(#" + id + "s)" }));
        if (mode === "diff") layer.append(sq({ style: A, mask: "url(#" + id + "d)" }));
        if (mode === "excl") layer.append(sq({ style: A, mask: "url(#" + id + "d)" }), ci({ style: A, mask: "url(#" + id + "e)" }));
        if (mode === "div")
          layer.append(
            g("translate(-4,-3)", sq({ style: Al, mask: "url(#" + id + "d)", stroke: "var(--ink)", "stroke-width": 2 })),
            g("translate(4,3)", ci({ style: A, "clip-path": "url(#" + id + "s)" })),
          );
        if (mode === "cut")
          layer.append(
            sq({ fill: "none", stroke: "var(--accent)", "stroke-width": 5, mask: "url(#" + id + "d)", "stroke-linecap": "round" }),
            S(
              "g",
              { "clip-path": "url(#" + id + "c)" },
              sq({ fill: "none", stroke: "var(--ink)", "stroke-width": 5, "stroke-dasharray": "2 7", "stroke-linecap": "round" }),
            ),
          );
        if (mode !== "div") layer.append(sq(ol), ci(ol));
      }
      hit.setAttribute("cx", cx);
      hit.setAttribute("cy", cy);
      hit.setAttribute("aria-valuetext", "tâm tại " + Math.round(cx) + ", " + Math.round(cy));
      MODES.forEach(function (m, i) {
        var b = modes.children[i];
        b.setAttribute("aria-checked", String(m[0] === mode));
        if (m[0] === mode) say.textContent = m[2];
      });
    }
    function g(t, c) {
      return S("g", { transform: t }, c);
    }
    function pt(e) {
      var r = svg.getBoundingClientRect();
      return { x: ((e.clientX - r.left) / r.width) * 240, y: ((e.clientY - r.top) / r.height) * 190 };
    }
    function clamp() {
      cx = Math.max(R * 0.5, Math.min(240 - R * 0.5, cx));
      cy = Math.max(R * 0.5, Math.min(190 - R * 0.5, cy));
    }
    var drag = false;
    hit.addEventListener("pointerdown", function (e) {
      drag = true;
      hit.setPointerCapture(e.pointerId);
      e.preventDefault();
    });
    hit.addEventListener("pointermove", function (e) {
      if (!drag) return;
      var q = pt(e);
      cx = q.x;
      cy = q.y;
      clamp();
      draw();
    });
    hit.addEventListener("pointerup", function () {
      if (drag) {
        moved = true;
        emit("move", { mode: mode });
      }
      drag = false;
    });
    hit.addEventListener("pointercancel", function () {
      drag = false;
    });
    hit.addEventListener("keydown", function (e) {
      var d = { ArrowLeft: [-6, 0], ArrowRight: [6, 0], ArrowUp: [0, -6], ArrowDown: [0, 6] }[e.key];
      if (!d) return;
      e.preventDefault();
      cx += d[0];
      cy += d[1];
      clamp();
      draw();
    });
    draw();
    return {
      destroy: function () {
        host.textContent = "";
      },
    };
  });
})();

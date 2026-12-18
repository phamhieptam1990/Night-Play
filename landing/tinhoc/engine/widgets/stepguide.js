/* Widget "stepguide": thực hành từng bước, mỗi bước có hình minh họa và nút "Em làm xong". Phát "step" {i, done, total}, "all".
   params: { prompt?, doneLabel?, steps: [{ t, x, art?: [hình], tip? }] }
   hình (khung 160x90): { k:"rect", x,y,w,h,r?,f?,s? } { k:"circle", x,y,r,f?,s? } { k:"line", x1,y1,x2,y2,s? } { k:"text", x,y,t,size?,f? }
     { k:"path", d,f?,s? } { k:"icon", n,x,y,size? } { k:"hot", x,y,r? } (vòng nhấp nháy "bấm ở đây"); f/s: a=accent p=panel i=ink m=muted o=ok l=line */
(function () {
  var T = window.TH,
    h = T.h,
    s = T.svg;
  function art(list) {
    var g = s("svg", { viewBox: "0 0 160 90", class: "sg-art", role: "img", "aria-hidden": "true", focusable: "false" });
    (list || []).forEach(function (o) {
      var c = "sg-f-" + (o.f || "p") + (o.s ? " sg-s-" + o.s : "");
      if (o.k === "rect") g.append(s("rect", { x: o.x, y: o.y, width: o.w, height: o.h, rx: o.r == null ? 4 : o.r, class: c }));
      else if (o.k === "circle") g.append(s("circle", { cx: o.x, cy: o.y, r: o.r, class: c }));
      else if (o.k === "line") g.append(s("line", { x1: o.x1, y1: o.y1, x2: o.x2, y2: o.y2, class: "sg-ln sg-s-" + (o.s || "i") }));
      else if (o.k === "path") g.append(s("path", { d: o.d, class: c }));
      else if (o.k === "text")
        g.append(s("text", { x: o.x, y: o.y, "font-size": o.size || 9, "text-anchor": o.a || "middle", class: "sg-tx sg-t-" + (o.f || "i") }, o.t));
      else if (o.k === "icon") {
        var ic = T.icon(o.n, o.size || 16);
        ic.setAttribute("x", o.x);
        ic.setAttribute("y", o.y);
        ic.setAttribute("class", "sg-ic");
        g.append(ic);
      } else if (o.k === "hot") g.append(s("circle", { cx: o.x, cy: o.y, r: o.r || 9, class: "sg-hot" }));
    });
    return g;
  }
  T.widget("stepguide", function (host, p, api) {
    var st = p.steps || [],
      cur = 0,
      done = {},
      n = 0,
      fired = false,
      pips = [];
    var pipRow = h("div", { class: "sg-pips", role: "radiogroup", "aria-label": "Các bước" }),
      body = h("div", { class: "sg-body", "aria-live": "polite" }),
      prev = h(
        "button",
        {
          class: "th-btn sec",
          type: "button",
          "aria-label": "Bước trước",
          on: {
            click: function () {
              go(cur - 1);
            },
          },
        },
        T.icon("back", 18),
      ),
      nxt = h(
        "button",
        {
          class: "th-btn sec",
          type: "button",
          "aria-label": "Bước sau",
          on: {
            click: function () {
              go(cur + 1);
            },
          },
        },
        T.icon("next", 18),
      ),
      ok = h("button", { class: "th-btn pri sg-ok", type: "button", on: { click: finish } });
    st.forEach(function (_, i) {
      var b = h("button", {
        class: "thw-key sg-pip",
        type: "button",
        role: "radio",
        "aria-checked": "false",
        text: i + 1,
        on: {
          click: function () {
            go(i);
          },
        },
      });
      pips.push(b);
      pipRow.append(b);
    });
    host.append(
      h(
        "div",
        { class: "thw sg" },
        p.prompt ? h("div", { class: "thw-read" }, p.prompt) : null,
        pipRow,
        body,
        h("div", { class: "sg-nav" }, prev, ok, nxt),
      ),
    );
    function go(i) {
      cur = Math.max(0, Math.min(st.length - 1, i));
      draw();
    }
    function finish() {
      if (!done[cur]) {
        done[cur] = 1;
        n++;
        api.ok && api.ok();
        api.emit("step", { i: cur, done: n, total: st.length });
        if (!fired && n >= st.length) {
          fired = true;
          api.emit("all", { done: n });
        }
      }
      if (cur < st.length - 1) cur++;
      draw();
    }
    function draw() {
      var d = st[cur] || {};
      pips.forEach(function (b, i) {
        b.classList.toggle("cur", i === cur);
        b.classList.toggle("done", !!done[i]);
        b.textContent = done[i] ? "✓" : String(i + 1);
        b.setAttribute("aria-label", "Bước " + (i + 1) + (done[i] ? " (đã xong)" : ""));
        b.setAttribute("aria-checked", String(i === cur));
      });
      body.textContent = "";
      if (d.art) body.append(art(d.art));
      body.append(
        h(
          "div",
          { class: "sg-tt" },
          h("b", { text: "Bước " + (cur + 1) + ": " + (d.t || "") }),
          h("p", { class: "rv-dx", text: d.x || "" }),
          d.tip ? h("p", { class: "sg-tip", text: "Mẹo: " + d.tip }) : null,
        ),
      );
      ok.textContent = done[cur] ? "Đã xong ✓" : p.doneLabel || "Em làm xong bước này";
      prev.disabled = cur === 0;
      nxt.disabled = cur === st.length - 1;
    }
    draw();
    return {
      destroy: function () {
        host.textContent = "";
      },
    };
  });
})();

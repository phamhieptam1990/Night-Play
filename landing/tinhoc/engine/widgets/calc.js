/* Widget "calc": máy tính theo tham số. Kéo thanh trượt / nhập số, công thức chạy lại, hiện từng bước.
   params: { prompt?, inputs: [{ id, label, unit?, min, max, step?, value }], stepsOpen? (mặc định: mở nếu < 3 ô nhập),
     outputs: [{ id?, label, expr: "w*h/8", unit?, dec?: 0 }],
     steps?: ["{w} × {h} = {w*h:0} điểm ảnh"],   // {biểu thức:số chữ số thập phân}
     tiers?: { input: "kwh", unit: "kWh", cur: "đồng", rows: [{ upto: 50, rate: 1806 }, ..., { rate: 3151 }], vat?: 0.08, label? } }
   Công thức: số, tên ô nhập, + - * / ^ %, ngoặc, min max round ceil floor sqrt log2 pow abs. */
(function () {
  var T = window.TH,
    h = T.h;
  var FN = {
    min: Math.min,
    max: Math.max,
    round: Math.round,
    ceil: Math.ceil,
    floor: Math.floor,
    sqrt: Math.sqrt,
    log2: Math.log2,
    pow: Math.pow,
    abs: Math.abs,
  };
  function evalExpr(src, vars) {
    var tk = String(src).match(/\d+\.?\d*|[A-Za-z_][A-Za-z_0-9]*|[-+*/^%(),]/g) || [],
      i = 0;
    function peek() {
      return tk[i];
    }
    function sum() {
      var v = prod();
      while (peek() === "+" || peek() === "-") v = tk[i++] === "+" ? v + prod() : v - prod();
      return v;
    }
    function prod() {
      var v = pw();
      while (peek() === "*" || peek() === "/" || peek() === "%") {
        var o = tk[i++],
          r = pw();
        v = o === "*" ? v * r : o === "/" ? v / r : v % r;
      }
      return v;
    }
    function pw() {
      var v = un();
      if (peek() === "^") {
        i++;
        v = Math.pow(v, pw());
      }
      return v;
    }
    function un() {
      if (peek() === "-") {
        i++;
        return -un();
      }
      if (peek() === "+") {
        i++;
        return un();
      }
      return atom();
    }
    function atom() {
      var t = tk[i++];
      if (t === "(") {
        var v = sum();
        i++;
        return v;
      }
      if (/^\d/.test(t)) return parseFloat(t);
      if (peek() === "(" && FN[t]) {
        i++;
        var a = [];
        if (peek() !== ")") {
          a.push(sum());
          while (peek() === ",") {
            i++;
            a.push(sum());
          }
        }
        i++;
        return FN[t].apply(null, a);
      }
      return vars[t] == null ? NaN : vars[t];
    }
    try {
      return sum();
    } catch (e) {
      return NaN;
    }
  }
  function fmt(v, dec) {
    if (!isFinite(v)) return "—";
    return v.toLocaleString("vi-VN", { minimumFractionDigits: 0, maximumFractionDigits: dec == null ? 2 : dec });
  }
  T.calc = { evalExpr: evalExpr, fmt: fmt };
  T.widget("calc", function (host, p, api) {
    var vars = {},
      ins = p.inputs || [],
      outs = p.outputs || [];
    ins.forEach(function (d) {
      vars[d.id] = d.value != null ? d.value : d.min || 0;
    });
    var wrap = h("div", { class: "thw cc" });
    ins.forEach(function (d) {
      var num = h("input", {
          type: "number",
          min: d.min,
          max: d.max,
          step: d.step || 1,
          value: vars[d.id],
          inputmode: "decimal",
          "aria-label": d.label + (d.unit ? " (" + d.unit + ")" : ""),
        }),
        rng = h("input", { type: "range", class: "thw-range", min: d.min, max: d.max, step: d.step || 1, value: vars[d.id], "aria-label": d.label });
      function set(v, from) {
        v = parseFloat(v);
        if (isNaN(v)) v = d.min || 0;
        v = Math.max(d.min, Math.min(d.max, v));
        vars[d.id] = v;
        if (from !== "r") rng.value = v;
        if (from !== "n") num.value = v;
        calc();
      }
      num.addEventListener("input", function () {
        set(num.value, "n");
      });
      rng.addEventListener("input", function () {
        set(rng.value, "r");
      });
      wrap.append(
        h(
          "div",
          { class: "cc-in" },
          h("span", { class: "thw-lab", text: d.label }),
          h("div", { class: "cc-ctl" }, rng, h("label", { class: "thw-field" }, num, d.unit ? h("span", { text: d.unit }) : null)),
        ),
      );
    });
    var res = h("div", { class: "cc-out", role: "status", "aria-live": "polite" }),
      stp = h("div", { class: "thw-box cc-steps" }),
      tbl = h("div", { class: "thw-box cc-tiers" });
    wrap.append(res);
    if (p.tiers) wrap.append(tbl);
    if (p.steps) {
      var open = p.stepsOpen != null ? !!p.stepsOpen : ins.length < 3,
        tg = h("button", {
          class: "th-btn sec cc-tg",
          type: "button",
          "aria-expanded": String(open),
          on: {
            click: function () {
              open = !open;
              sync();
            },
          },
        });
      var sync = function () {
        stp.hidden = !open;
        tg.setAttribute("aria-expanded", String(open));
        tg.textContent = open ? "Ẩn các bước tính" : "Xem từng bước tính";
      };
      wrap.append(tg, stp);
      sync();
    }
    host.append(wrap);
    function calc() {
      var o = {};
      res.textContent = "";
      outs.forEach(function (d) {
        var v = evalExpr(d.expr, vars);
        if (d.id) vars[d.id] = v;
        o[d.id || d.label] = v;
        res.append(
          h(
            "div",
            { class: "thw-box cc-o" },
            h("div", { class: "thw-lab", text: d.label }),
            h("div", { class: "thw-big", text: fmt(v, d.dec) + (d.unit ? " " + d.unit : "") }),
          ),
        );
      });
      if (p.tiers) o.tiers = tiers();
      stp.textContent = "";
      (p.steps || []).forEach(function (s) {
        stp.append(
          h("div", {
            class: "cc-st",
            text: s.replace(/\{([^}]+)\}/g, function (m, e) {
              var k = e.match(/^(.*):(\d+)$/),
                dec = k ? +k[2] : null;
              return fmt(evalExpr(k ? k[1] : e, vars), dec);
            }),
          }),
        );
      });
      api.emit("value", { v: vars, out: o });
    }
    function tiers() {
      var t = p.tiers,
        left = vars[t.input] || 0,
        prev = 0,
        sub = 0;
      tbl.textContent = "";
      var ul = h("div", { class: "cc-tl" });
      t.rows.forEach(function (r, i) {
        var cap = r.upto == null ? Infinity : r.upto - prev,
          use = Math.max(0, Math.min(left, cap)),
          money = use * r.rate;
        left -= use;
        if (r.upto != null) prev = r.upto;
        sub += money;
        ul.append(
          h(
            "div",
            { class: "cc-tr" + (use ? " on" : "") },
            h("span", { text: "Bậc " + (i + 1) }),
            h("span", { text: fmt(use, 2) + " " + (t.unit || "") + " × " + fmt(r.rate, 0) }),
            h("b", { text: fmt(money, 0) }),
          ),
        );
      });
      var tot = sub * (1 + (t.vat || 0));
      tbl.append(h("div", { class: "thw-lab", text: t.label || "Tính theo từng bậc" }), ul);
      if (t.vat)
        tbl.append(h("div", { class: "cc-tr" }, h("span", { text: "Thuế " + Math.round(t.vat * 100) + "%" }), h("b", { text: fmt(sub * t.vat, 0) })));
      tbl.append(h("div", { class: "cc-tot", text: "Tổng: " + fmt(tot, 0) + " " + (t.cur || "") }));
      return tot;
    }
    calc();
    return {
      destroy: function () {
        host.textContent = "";
      },
    };
  });
})();

/* Widget "color": màu số (B6, B13, B15). Ba công cụ: rgb (3 thanh trượt R,G,B + mã nhị phân + mã hex), depth (độ sâu màu → số màu, dải xám, dung lượng ảnh),
   gradient (chuyển màu giữa 2 màu, thanh trượt xem màu ở giữa).
   params: { tools?: ["rgb","depth","gradient"], start?: [200,60,90], depth?: { start?: 8, depths?: [1,2,4,8,24], w?: 100, h?: 100 },
     gradient?: { from?: "#ff2d55", to?: "#2d6bff", t?: 50 } }
   Sự kiện: rgb {r,g,b,hex}, depth {bits,colors,bytes}, gradient {t,r,g,b,hex}, value {tool,...}. Một công cụ thì không hiện thanh chọn.
   Dùng lại .thw .thw-seg .thw-key .thw-range .thw-box .thw-field .thw-lab; CSS riêng th-w-color.css (tiền tố co-). */
(function () {
  var T = window.TH,
    h = T.h,
    NAMES = ["Đỏ", "Lục", "Lam"];
  function hex2(n) { return (n < 16 ? "0" : "") + n.toString(16).toUpperCase(); }
  function toHex(c) { return "#" + hex2(c[0]) + hex2(c[1]) + hex2(c[2]); }
  function fromHex(s) {
    var m = /^#?([0-9a-f]{6})$/i.exec(String(s).trim());
    return m ? [0, 2, 4].map(function (i) { return parseInt(m[1].substr(i, 2), 16); }) : null;
  }
  function bin8(n) { return ("00000000" + n.toString(2)).slice(-8); }
  function css(c) { return "rgb(" + c[0] + "," + c[1] + "," + c[2] + ")"; }
  function big(n) { return n.toLocaleString("vi-VN"); }
  T.widget("color", function (host, p, api) {
    api = api || {};
    var emit = api.emit || function () {}, tools = p.tools || ["rgb", "depth", "gradient"], LB = { rgb: "RGB", depth: "Độ sâu", gradient: "Chuyển màu" };
    var rgb = (p.start || [200, 60, 90]).slice(), dp = p.depth || {}, gp = p.gradient || {};
    var bits = dp.start || 8, depths = dp.depths || [1, 2, 4, 8, 24], pw = dp.w || 100, ph = dp.h || 100;
    var gA = fromHex(gp.from || "#ff2d55"), gB = fromHex(gp.to || "#2d6bff"), gt = gp.t == null ? 50 : gp.t, tool;
    var swatch = h("div", { class: "co-sw", role: "img" }), swLab = h("span", { class: "co-swl" }), body = h("div", { class: "co-body" }),
      read = h("div", { class: "thw-box thw-read co-read", role: "status", "aria-live": "polite" }),
      segEl = tools.length > 1 ? h("div", { class: "thw-seg", role: "radiogroup", "aria-label": "Công cụ" }) : null;
    swatch.append(swLab);
    var top = h("div", { class: "co-top" }, swatch);
    host.append(h("div", { class: "thw co" }, segEl, top, body, read));
    if (segEl) tools.forEach(function (t) {
      segEl.append(h("button", { class: "thw-key", type: "button", role: "radio", "aria-checked": "false", "data-t": t, on: { click: function () { setTool(t); } } }, LB[t]));
    });
    function setTool(t) {
      tool = t; body.textContent = ""; read.hidden = t === "rgb"; top.hidden = t !== "rgb"; [].forEach.call(top.querySelectorAll(".co-hex"), function (x) { x.remove(); }); body.className = "co-body co-" + t;
      if (segEl) [].forEach.call(segEl.children, function (b) { b.setAttribute("aria-checked", String(b.getAttribute("data-t") === t)); });
      ({ rgb: buildRgb, depth: buildDepth, gradient: buildGrad })[t]();
    }
    function paint(c, label) {
      swatch.style.background = css(c); swLab.textContent = label; swatch.setAttribute("aria-label", "Màu " + label);
    }
    /* ---- RGB ---- */
    function buildRgb() {
      var rows = [], hexIn = h("input", { type: "text", value: toHex(rgb), "aria-label": "Mã hex của màu", maxlength: 7, autocomplete: "off", autocapitalize: "off", spellcheck: "false",
        on: { input: function () { var c = fromHex(hexIn.value); if (c) { rgb = c; sync(true); } } } });
      var hexRow = h("label", { class: "thw-field co-hex" }, h("span", { text: "Mã hex" }), hexIn);
      NAMES.forEach(function (nm, k) {
        var num = h("b", { class: "co-num" }), bn = h("span", { class: "co-bin" }), r = h("input", { type: "range", class: "thw-range", min: 0, max: 255, step: 1, value: rgb[k],
          "aria-label": nm + ", giá trị từ 0 đến 255", on: { input: function () { rgb[k] = +r.value; sync(); } } });
        rows.push({ r: r, num: num, bn: bn });
        body.append(h("div", { class: "co-ch" }, h("span", { class: "co-cl", text: nm }), r, h("span", { class: "co-val" }, num, bn)));
      });
      top.append(hexRow);
      function sync(fromHex) {
        rows.forEach(function (x, k) { x.r.value = rgb[k]; x.num.textContent = rgb[k]; x.bn.textContent = bin8(rgb[k]); });
        var hx = toHex(rgb); if (!fromHex) hexIn.value = hx;
        paint(rgb, hx);
        read.textContent = "(" + rgb.join(", ") + ") = " + hx + ". Mỗi màu cơ bản dùng 8 bit, cả màu 24 bit.";
        emit("rgb", { r: rgb[0], g: rgb[1], b: rgb[2], hex: hx }); emit("value", { tool: "rgb", r: rgb[0], g: rgb[1], b: rgb[2], hex: hx });
      }
      sync();
    }
    /* ---- Độ sâu màu ---- */
    function buildDepth() {
      var ramp = h("div", { class: "co-ramp", role: "img" }), sg = h("div", { class: "thw-seg", role: "radiogroup", "aria-label": "Độ sâu màu (bit)" });
      depths.forEach(function (d) {
        sg.append(h("button", { class: "thw-key", type: "button", role: "radio", "aria-checked": String(d === bits), "data-d": d, "aria-label": d + " bit",
          on: { click: function () { bits = d; sync(); } } }, d + " bit"));
      });
      body.append(sg, ramp);
      function sync() {
        [].forEach.call(sg.children, function (b) { b.setAttribute("aria-checked", String(+b.getAttribute("data-d") === bits)); });
        var N = Math.pow(2, bits), show = Math.min(N, 16), by = pw * ph * bits / 8;
        ramp.textContent = "";
        if (bits > 8) ramp.style.background = "linear-gradient(90deg,#000,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#fff)";
        else if (N > 16) ramp.style.background = "linear-gradient(90deg,#000,#fff)";
        else { ramp.style.background = ""; for (var i = 0; i < show; i++) { var g = Math.round(255 * i / (show - 1)); ramp.append(h("i", { style: "background:rgb(" + g + "," + g + "," + g + ")" })); } }
        ramp.setAttribute("aria-label", N > 16 ? "Dải màu mịn, " + big(N) + " mức" : "Dải " + N + " mức xám, thấy rõ từng bậc");
        paint(bits === 24 ? [150, 80, 200] : [127, 127, 127], bits === 24 ? "24 bit: 3 × 8 bit" : bits + " bit → " + N + " mức");
        read.textContent = bits + " bit mỗi điểm ảnh → 2^" + bits + " = " + big(N) + " màu. Ảnh " + pw + "×" + ph + " cần " + big(pw * ph) + " × " + bits + " bit = " + big(by) + " byte.";
        emit("depth", { bits: bits, colors: N, bytes: by }); emit("value", { tool: "depth", bits: bits, colors: N, bytes: by });
      }
      sync();
    }
    /* ---- Chuyển màu ---- */
    function buildGrad() {
      var bar = h("div", { class: "co-bar", role: "img", "aria-label": "Dải chuyển màu" }), pin = h("i", { class: "co-pin" });
      function pick(lab, c, set) {
        var i = h("input", { type: "color", value: toHex(c), "aria-label": lab, on: { input: function () { set(fromHex(i.value)); sync(); } } });
        return h("label", { class: "thw-field co-pk" }, h("span", { text: lab }), i);
      }
      var tr = h("input", { type: "range", class: "thw-range", min: 0, max: 100, step: 1, value: gt, "aria-label": "Vị trí trên dải, phần trăm", on: { input: function () { gt = +tr.value; sync(); } } });
      bar.append(pin);
      body.append(h("div", { class: "co-two" }, pick("Màu đầu", gA, function (c) { gA = c; }), pick("Màu cuối", gB, function (c) { gB = c; })), bar, tr);
      function sync() {
        var c = [0, 1, 2].map(function (k) { return Math.round(gA[k] + (gB[k] - gA[k]) * gt / 100); }), hx = toHex(c);
        bar.style.background = "linear-gradient(90deg," + css(gA) + "," + css(gB) + ")"; pin.style.left = gt + "%";
        paint(c, hx + " tại " + gt + "%");
        read.textContent = "Tại " + gt + "%: (" + c.join(", ") + ") = " + hx;
        emit("gradient", { t: gt, r: c[0], g: c[1], b: c[2], hex: hx }); emit("value", { tool: "gradient", t: gt, hex: hx });
      }
      sync();
    }
    setTool(tools[0]);
    return { destroy: function () { host.textContent = ""; } };
  });
})();

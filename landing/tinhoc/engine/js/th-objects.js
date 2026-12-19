/* Hình vũ trụ của bản đồ Tin học (SVG tự vẽ): TH.planet(i, o) = hành tinh thật thứ i theo thứ tự từ Mặt Trời (Thủy, Kim, Trái Đất, Hỏa, Mộc, Thổ, Thiên Vương, Hải Vương);
   TH.PLANETS = tên + kích thước tương đối (đã nén log); TH.sun(), TH.bit() (phi hành gia đội tai nghe), TH.sky(n) (nền sao nhiều lớp + sao băng).
   Ánh sáng: phần bóng/đốm sáng nằm trong nhóm .pl-lit, layout xoay nhóm này (biến --la) cho đúng hướng Mặt Trời. TH.objSrc dành cho màn mở đầu cũ (img/fluent/). */
(function () {
  var T = window.TH, h = T.h, uid = 0, R = 42;
  var IMG = { chip: "laptop_3d", router: "globe_with_meridians_3d", shield: "shield_3d", palette: "artist_palette_3d", terminal: "snake_3d", compass: "briefcase_3d" };
  T.objSrc = function (k) { return "/tinhoc/engine/img/fluent/" + (IMG[k] || IMG.chip) + ".png"; };
  /* name: tên hành tinh; r: cỡ tương đối (đường kính thật nén log: Thủy 0,38 … Mộc 11,2 Trái Đất = 1); hue: màu nhấn của chip (token --z-*) */
  T.PLANETS = [
    { name: "Sao Thủy", r: 0.62, hue: "var(--z-violet)" }, { name: "Sao Kim", r: 0.75, hue: "var(--z-amber)" }, { name: "Trái Đất", r: 0.76, hue: "var(--z-blue)" },
    { name: "Sao Hỏa", r: 0.66, hue: "var(--z-rose)" }, { name: "Sao Mộc", r: 1.09, hue: "var(--z-amber)" }, { name: "Sao Thổ", r: 1.05, hue: "var(--z-green)" },
    { name: "Thiên Vương", r: 0.95, hue: "var(--z-blue)" }, { name: "Hải Vương", r: 0.94, hue: "var(--z-violet)" },
  ];
  var ring = function (rx, ry, rot, w, col, op, front) {
    var d = front ? "M" + (60 - rx) + " 60a" + rx + " " + ry + " 0 0 0 " + rx * 2 + " 0" : "M" + (60 - rx) + " 60a" + rx + " " + ry + " 0 0 1 " + rx * 2 + " 0";
    return '<path d="' + d + '" transform="rotate(' + rot + ' 60 60)" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-opacity="' + op + '"/>';
  };
  var crater = function (x, y, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#4a453f" fill-opacity=".34"/><path d="M' + (x - r) + " " + y + "a" + r + " " + r + ' 0 0 1 ' + r * 2 + ' 0" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="1"/>'; };
  var band = function (y, hgt, col, op) { return '<rect x="14" y="' + y + '" width="92" height="' + hgt + '" fill="' + col + '" fill-opacity="' + (op || 1) + '"/>'; };
  /* mỗi kiểu: base [sáng, tối]; face (trong thân, bị cắt tròn); wob = nhóm mặt được uốn bằng nhiễu; atm = màu quầng khí quyển; back/front = vành, vệ tinh */
  var K = [
    { base: ["#c9c4bc", "#7d776f"], face: crater(48, 52, 7) + crater(74, 64, 9) + crater(58, 80, 5) + crater(40, 72, 4) + crater(80, 46, 4) + crater(64, 44, 3) + crater(52, 66, 3) + crater(88, 74, 3) },
    { base: ["#f1d79a", "#c08f3e"], atm: "#ffe9a8", wob: '<path d="M18 50c20-10 40 8 84-4M18 66c24 8 44-10 84 2M22 82c22-6 40 6 76-2" stroke="#fff6dc" stroke-opacity=".5" stroke-width="7" fill="none"/><path d="M18 58c24-6 44 8 84-2M20 74c26 8 44-8 80 0" stroke="#b07a2c" stroke-opacity=".4" stroke-width="6" fill="none"/>' },
    { base: ["#2c78d6", "#0a2f78"], atm: "#7ccbff",
      face: '<path d="M30 40c8-6 18-4 24 2 4 6-2 10-6 14-6 4-4 14-10 16-6-2-8-12-8-20z" fill="#4ca457"/><path d="M60 38c8-2 14 2 16 8 2 6 10 6 12 14-2 8-8 12-14 12-6-4-4-12-8-16-4-4-10-8-6-18z" fill="#6aa04a"/><path d="M58 72c6-2 14 2 14 8-2 6-10 8-14 4z" fill="#b69a58"/><ellipse cx="60" cy="25" rx="16" ry="5" fill="#fff" fill-opacity=".9"/><ellipse cx="60" cy="96" rx="14" ry="4" fill="#fff" fill-opacity=".85"/>',
      wob: '<path d="M26 52q16-10 34 0t30-4M22 70q18 8 36-2t34 4M36 36q16-6 30 2M30 84q14 4 34-2" stroke="#fff" stroke-opacity=".78" stroke-width="5" fill="none" stroke-linecap="round"/>',
      front: '<circle cx="102" cy="96" r="5.5" fill="#c9c6c0"/><circle cx="104" cy="94" r="2" fill="#fff" fill-opacity=".5"/>' },
    { base: ["#d8683a", "#8a2f14"], atm: "#ffb07a", face: '<path d="M38 56c8-6 16-2 20 4-4 8-14 8-20 2zM66 70c6-4 14 0 14 6-6 6-14 4-14-6zM52 44c4-2 8 0 8 4z" fill="#5a1d0e" fill-opacity=".5"/><ellipse cx="60" cy="25" rx="13" ry="4.500" fill="#fff" fill-opacity=".92"/><path d="M30 84c10 4 22 4 32 0" stroke="#f2a070" stroke-opacity=".5" stroke-width="3" fill="none"/>' },
    { base: ["#e8d2ac", "#a8744a"], wob: band(26, 9, "#f2e4c8") + band(36, 8, "#b8794a") + band(45, 7, "#eddcbd") + band(53, 9, "#9b5f3a") + band(63, 8, "#e6cba0") + band(72, 7, "#b3774a") + band(80, 8, "#efe0c4") + band(89, 10, "#a8744a"),
      face: '<ellipse cx="74" cy="70" rx="10" ry="6.500" fill="#b9472b"/><ellipse cx="74" cy="70" rx="10" ry="6.500" fill="none" stroke="#f4dfc0" stroke-opacity=".6" stroke-width="1.500"/>' },
    { base: ["#ecd9a6", "#b9965a"], face: band(30, 8, "#f6e8c0", 0.6) + band(48, 7, "#c9ac70", 0.5) + band(66, 10, "#d9bf86", 0.5) + band(84, 8, "#b8935a", 0.5) + '<ellipse cx="60" cy="64" rx="40" ry="8" transform="rotate(-20 60 60)" fill="#000" fill-opacity=".22"/>',
      back: ring(58, 15, -20, 5, "#cdb88a", 0.85) + ring(48, 12, -20, 6, "#eadcb6", 0.9) + ring(40, 10, -20, 3, "#b9a47a", 0.7),
      front: ring(58, 15, -20, 5, "#cdb88a", 0.95, 1) + ring(48, 12, -20, 6, "#eadcb6", 1, 1) + ring(40, 10, -20, 3, "#b9a47a", 0.8, 1) },
    { base: ["#bdf0ee", "#5fb3bf"], atm: "#c8fbff", face: band(46, 5, "#fff", 0.16) + band(66, 4, "#2b7f90", 0.14), back: ring(54, 6, 78, 2.200, "#d5f3f5", 0.55), front: ring(54, 6, 78, 2.200, "#d5f3f5", 0.75, 1) },
    { base: ["#4a73e8", "#16288a"], atm: "#7fa0ff", face: '<ellipse cx="46" cy="60" rx="9" ry="5" fill="#0c1a66" fill-opacity=".6"/><path d="M60 46q12-6 28 0M30 74q16 6 34-2M52 84q14 3 26-2" stroke="#e8f0ff" stroke-opacity=".6" stroke-width="2.500" fill="none" stroke-linecap="round"/>' },
  ];
  T.planet = function (i, o) {
    var p = T.PLANETS[i % 8], k = K[i % 8], id = "p" + ++uid, el = h("span", { class: "pl-art", "aria-hidden": "true" });
    var wob = k.wob ? '<g filter="url(#f' + id + ')">' + k.wob + "</g>" : "";
    el.innerHTML =
      '<svg viewBox="0 0 120 120" focusable="false"><defs>' +
      '<radialGradient id="g' + id + '" cx=".36" cy=".32" r=".8"><stop offset="0" stop-color="' + k.base[0] + '"/><stop offset="1" stop-color="' + k.base[1] + '"/></radialGradient>' +
      '<radialGradient id="a' + id + '"><stop offset=".78" stop-color="' + (k.atm || "#fff") + '" stop-opacity="0"/><stop offset=".9" stop-color="' + (k.atm || "#fff") + '" stop-opacity="' + (k.atm ? 0.55 : 0) + '"/><stop offset="1" stop-color="' + (k.atm || "#fff") + '" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="s' + id + '" cx=".3" cy=".27" r=".88"><stop offset=".42" stop-color="#050816" stop-opacity="0"/><stop offset=".8" stop-color="#050816" stop-opacity=".5"/><stop offset="1" stop-color="#050816" stop-opacity=".86"/></radialGradient>' +
      '<radialGradient id="l' + id + '" cx=".3" cy=".26" r=".26"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="hg' + id + '"><stop offset=".55" stop-color="' + (k.atm || "#9fb4ff") + '" stop-opacity=".8"/><stop offset="1" stop-color="' + (k.atm || "#9fb4ff") + '" stop-opacity="0"/></radialGradient>' +
      '<clipPath id="c' + id + '"><circle cx="60" cy="60" r="' + R + '"/></clipPath>' +
      '<filter id="f' + id + '" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".02 .06" numOctaves="2" seed="' + (i + 3) + '"/><feDisplacementMap in="SourceGraphic" scale="5"/></filter></defs>' +
      '<circle class="pl-halo" cx="60" cy="60" r="58" fill="url(#hg' + id + ')"/>' + (k.back || "") +
      '<circle cx="60" cy="60" r="' + R + '" fill="url(#g' + id + ')"/><g clip-path="url(#c' + id + ')">' + (k.face || "") + wob + "</g>" +
      '<circle cx="60" cy="60" r="' + (R + 4) + '" fill="url(#a' + id + ')"/>' +
      '<g class="pl-lit"><g clip-path="url(#c' + id + ')"><circle cx="60" cy="60" r="' + R + '" fill="url(#s' + id + ')"/></g><circle cx="60" cy="60" r="' + R + '" fill="url(#l' + id + ')"/></g>' +
      (k.front || "") + '<g class="pl-moon"><circle cx="60" cy="9" r="6" fill="#ffe27a" stroke="#fff" stroke-width="1.500"/></g></svg>';
    el.dataset.pname = p.name;
    return el;
  };
  /* Mặt Trời: cầu cam-vàng + quầng + tia; r = bán kính px */
  T.sun = function (r) {
    var el = h("span", { class: "th-sunart", "aria-hidden": "true", style: { width: r * 5 + "px", height: r * 5 + "px" } });
    el.innerHTML =
      '<svg viewBox="0 0 200 200" focusable="false"><defs><radialGradient id="sg1"><stop offset=".3" stop-color="#ffb12e" stop-opacity=".75"/><stop offset=".55" stop-color="#ff7a1a" stop-opacity=".25"/><stop offset="1" stop-color="#ff5a1a" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="sg2" cx=".42" cy=".4" r=".7"><stop offset="0" stop-color="#fffbe0"/><stop offset=".45" stop-color="#ffd84a"/><stop offset="1" stop-color="#ff8a1f"/></radialGradient></defs>' +
      '<circle cx="100" cy="100" r="100" fill="url(#sg1)"/><g class="sun-rays" stroke="#ffc233" stroke-linecap="round" stroke-width="1.6" stroke-opacity=".55">' +
      [0,15,30,45,60,75,90,105,120,135,150,165,180,195,210,225,240,255,270,285,300,315,330,345].map(function (a) { return '<path d="M100 ' + (a % 30 ? 34 : 30) + 'v-' + (a % 30 ? 6 : 12) + '" transform="rotate(' + a + " 100 100)\"/>"; }).join("") +
      '</g><circle cx="100" cy="100" r="40" fill="url(#sg2)"/><g fill="#ff9a2a" fill-opacity=".35"><circle cx="86" cy="94" r="5"/><circle cx="112" cy="110" r="7"/><circle cx="104" cy="80" r="3.500"/></g>' +
      '<path d="M66 70c-8 14-6 34 4 46" stroke="#ff9a2a" stroke-opacity=".6" stroke-width="3" fill="none" stroke-linecap="round"/></svg>';
    return el;
  };
  T.bit = function () {
    var el = h("span", { class: "th-bit", "aria-hidden": "true" });
    el.innerHTML =
      '<svg viewBox="0 0 40 48" focusable="false"><rect x="11" y="27" width="18" height="15" rx="7" fill="#f2f5ff" stroke="#6f7ea6" stroke-width="1.500"/>' +
      '<rect x="12" y="40" width="6" height="6" rx="3" fill="#f2f5ff" stroke="#6f7ea6" stroke-width="1.300"/><rect x="22" y="40" width="6" height="6" rx="3" fill="#f2f5ff" stroke="#6f7ea6" stroke-width="1.300"/>' +
      '<circle cx="20" cy="31" r="2.200" style="fill:var(--accent)"/><circle cx="20" cy="17" r="13" fill="#f2f5ff" stroke="#6f7ea6" stroke-width="1.500"/><ellipse cx="20" cy="18.500" rx="9" ry="7.500" fill="#14233f"/>' +
      '<path d="M15 16c1.500-2 4-2.800 6-2.500" stroke="#7fe8ff" stroke-width="1.800" fill="none" stroke-linecap="round"/><circle cx="17" cy="19" r="1.200" fill="#7fe8ff"/><circle cx="23" cy="19" r="1.200" fill="#7fe8ff"/>' +
      '<path d="M7.500 16a12.500 12.500 0 0 1 25 0" fill="none" style="stroke:var(--accent)" stroke-width="2.600" stroke-linecap="round"/>' +
      '<rect x="3.500" y="14" width="5" height="9" rx="2.400" style="fill:var(--accent)" stroke="#fff" stroke-width="1"/><rect x="31.500" y="14" width="5" height="9" rx="2.400" style="fill:var(--accent)" stroke="#fff" stroke-width="1"/></svg>';
    return el;
  };
  /* nền sao 3 lớp (to/sáng, vừa, nhỏ mờ), một phần lấp lánh; 3 sao băng (CSS) */
  T.sky = function (n) {
    var s = 7, r = function () { s = (s * 9301 + 49297) % 233280; return s / 233280; }, out = "";
    for (var i = 0; i < n; i++) {
      var L = i % 7 === 0 ? 1 : i % 3 === 0 ? 2 : 3, tw = i % 4 === 0;
      out += '<circle class="st' + L + (tw ? " tw" : "") + '" cx="' + (r() * 100).toFixed(1) + '%" cy="' + (r() * 100).toFixed(1) + '%" r="' + (L === 1 ? 1.6 + r() * 0.8 : L === 2 ? 1 + r() * 0.5 : 0.6 + r() * 0.4).toFixed(2) + '"' + (tw ? ' style="animation-delay:-' + (r() * 4).toFixed(1) + 's"' : "") + "/>";
    }
    var el = h("span", { class: "th-sky", "aria-hidden": "true" });
    el.innerHTML = '<i class="th-milky"></i><svg width="100%" height="100%" focusable="false">' + out + '</svg><i class="th-shoot"></i><i class="th-shoot s2"></i><i class="th-shoot s3"></i>';
    return el;
  };
})();

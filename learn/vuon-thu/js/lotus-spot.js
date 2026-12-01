/* NHẢY LÁ SEN · ao sen ngoài cảnh chính (như đài phun nước ở Khu Chợ): chạm vào để chơi. Cần ít nhất một thú con đã nở (V.ready); chưa có thì nhắc ấp trứng. */
(function (V) {
  "use strict";
  const SVG = '<svg viewBox="0 0 160 110" aria-hidden="true"><ellipse cx="80" cy="66" rx="76" ry="38" fill="#4FB7D6" stroke="#fff" stroke-width="4"/><ellipse cx="80" cy="62" rx="64" ry="28" fill="#7ED9EE"/><g fill="none" stroke="#fff" stroke-width="2" opacity=".6"><ellipse cx="40" cy="80" rx="16" ry="5"/><ellipse cx="124" cy="52" rx="12" ry="4"/></g>' +
    [[44, 70, 22], [112, 74, 20], [78, 84, 24], [100, 50, 16]].map(p => '<g transform="translate(' + p[0] + " " + p[1] + ')"><ellipse rx="' + p[2] + '" ry="' + p[2] * .42 + '" fill="#43B35A" stroke="#2D8F45" stroke-width="2"/><path d="M0 0 L' + p[2] + " " + -p[2] * .1 + '" stroke="#7BE08A" stroke-width="2"/></g>').join("") +
    '<g transform="translate(78 78)"><path d="M0 0 C-18 -4 -22 -22 -4 -26 C-2 -14 -2 -6 0 0Z M0 0 C18 -4 22 -22 4 -26 C2 -14 2 -6 0 0Z M0 0 C-8 -6 -8 -30 0 -34 C8 -30 8 -6 0 0Z" fill="#FF8FB5" stroke="#E0527F" stroke-width="2"/><circle cx="0" cy="-8" r="4" fill="#FFD24D"/></g></svg>';
  V.lotusSpot = function () {
    const b = V.el("button", "lotus-spot", SVG + '<span class="lotus-hint">' + (window.WorldKit ? WorldKit.svg("play") : "▶") + '</span><span class="plate lotus-plate">Nhảy lá sen</span>'); b.type = "button"; b.setAttribute("aria-label", "Nhảy lá sen");
    b.onclick = function (e) { e.stopPropagation(); if (!V.ready()) { V.say("Ấp một quả trứng trước để có bạn thú chơi nhé!"); const t = V.el("div", "ac-toast", "🥚 Ấp một quả trứng trước nhé!"); document.body.appendChild(t); setTimeout(() => t.remove(), 2400); return; } if (V.sfx) V.sfx(); V.lotus(function () { if (V.hudSync) V.hudSync(); }); };
    return b;
  };
})(window.VT);

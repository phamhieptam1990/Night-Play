/* TRƯỢT NƯỚC · phông cảnh 3D giả (góc nhìn phía sau bé, chân trời): bảng màu 3 vùng (bãi hồ bơi → rừng → đêm tiệc), trời + mặt trời/trăng + đồi/thành phố xa cuộn theo khúc cua, cảnh hai bên (vẽ đứng, đã nhân tỉ lệ theo độ sâu). */
(function () {
  "use strict";
  const S = KC.slideScene = {}, img = s => { const i = new Image(); i.src = s; return i; };
  S.TREE = img("art/tree.svg"); S.CROWD = ["us", "au", "br", "fr", "jp"].map(c => img("art/khach-" + c + "-vui.svg"));
  S.rd = i => !!i && (i.getContext ? true : i.complete && i.naturalWidth > 0);
  const Z = [{ sky: ["#8FD3FF", "#FFEFC2"], gr: ["#F2C985", "#FFE9B0"], hill: ["#E7B8D8", "#B9D8F0"], tr: ["#7ED3FF", "#62C2F6"], rail: "#3F8FD8" },
    { sky: ["#7FD8FF", "#D6F5B0"], gr: ["#3FA84A", "#A8E070"], hill: ["#2F8A55", "#4FA85A"], tr: ["#6FE8C8", "#4CCFB0"], rail: "#2B8F7A" },
    { sky: ["#2A1B6B", "#FF9DB8"], gr: ["#5A3FA0", "#B07AE0"], hill: ["#3A2A7A", "#5B3FA0"], tr: ["#D4B3FF", "#BC93F8"], rail: "#6B3FC0" }];
  const hx = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)), mix = (a, b, t) => { const A = hx(a), B = hx(b); return "rgb(" + A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(",") + ")"; };
  S.mix = mix; S.hash = k => { const v = Math.sin(k * 127.1 + 311.7) * 43758.5; return v - Math.floor(v); };
  S.zone = f => { const z = Math.min(2, Math.floor(f * 3)), t = Math.min(1, Math.max(0, (f * 3 - z - .7) * 3.3)); return { a: Z[z], b: Z[Math.min(2, z + 1)], t: t, z: z }; };
  S.col = (q, k, i) => { const A = q.a[k], B = q.b[k]; return mix(Array.isArray(A) ? A[i] : A, Array.isArray(B) ? B[i] : B, q.t); };
  /* trời + vật thể xa; hz = y chân trời; camx = vị trí ngang camera (để đồi trôi theo khúc cua) */
  S.backdrop = (c, W, H, hz, q, t, camx) => {
    let g = c.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, S.col(q, "sky", 0)); g.addColorStop(1, S.col(q, "sky", 1)); c.fillStyle = g; c.fillRect(-30, -30, W + 60, hz + 31);
    const sx = W * .72 - camx * W * .15, sy = hz * (q.z === 2 ? .45 : .32), r = W * .09; g = c.createRadialGradient(sx, sy, 2, sx, sy, r * 2); g.addColorStop(0, q.z === 2 ? "#FFF6D0" : "#FFF3A8"); g.addColorStop(.4, q.z === 2 ? "rgba(255,246,208,.9)" : "rgba(255,230,120,.9)"); g.addColorStop(1, "rgba(255,230,120,0)"); c.fillStyle = g; c.beginPath(); c.arc(sx, sy, r * 2, 0, 7); c.fill();
    [0, 1].forEach(L => { c.fillStyle = S.col(q, "hill", L); c.beginPath(); c.moveTo(-10, hz + 2); for (let x = -10; x <= W + 10; x += 10) c.lineTo(x, hz - (hz * (L ? .12 : .2)) * (.55 + .45 * Math.sin(x * (L ? .021 : .011) + (L ? 2 : 0) + camx * (L ? 3 : 1.6)))); c.lineTo(W + 10, hz + 2); c.fill(); });
    g = c.createLinearGradient(0, hz, 0, H); g.addColorStop(0, S.col(q, "gr", 1)); g.addColorStop(1, S.col(q, "gr", 0)); c.fillStyle = g; c.fillRect(-30, hz, W + 60, H - hz + 30);
  };
  /* cảnh đứng hai bên: chọn đồ vật theo vùng + số ngẫu nhiên ổn định (xem 85-slide-props.js) */
  const PL = [["palm", "umbrella", "palm", "lounger", "hut", "bush", "umbrella", "palm"], ["jtree", "jtree", "bush", "bamboo", "rock", "jtree", "bush", "bamboo"], ["lamp", "tent", "lamp", "balloons", "lamp", "tent", "lamp", "balloons"]];
  S.scenery = (c, k, side, u, q, t) => {
    const h = S.hash(k * 2 + (side > 0 ? 1 : 0)); if (u < 14) { c.fillStyle = ["#3FB04A", "#2F8F45", "#8E6BFF"][q.z]; c.beginPath(); c.arc(0, -u * .9, u * .55, 0, 6.3); c.fill(); return; }   /* xa: chấm màu thay cho vật chi tiết (nhẹ) */
    const f = KC.slideProps[PL[q.z][Math.floor(S.hash(k * 3 + side) * 8)]]; if (h < .08 || !f) return; f(c, u, k + (side > 0 ? 7 : 0), t);
  };
})();

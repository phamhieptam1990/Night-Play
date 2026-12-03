/* Bi Phủ Hết Mê Cung — hiển thị NHIỀU TẦNG: tấm tầng xếp chồng mờ phía sau, nhãn "Tầng n/z", ô chuyển tầng (ống) trên tầng đang xem,
   hàng tầng thu nhỏ ở dưới (tầng đang xem sáng, tầng khác mờ; chạm một tầng để xem nó). Bi tự chuyển tầng hiển thị khi chui ống. */
const PIPE = "#b66bff";
const stripGeo = D => { const nz = D.nz, tw = Math.min(60, (W - 2 * PADX) / nz - 8), gap = 8, tot = nz * tw + (nz - 1) * gap; return { tw, gap, x0: (W - tot) / 2, y0: H - PADB - STRIP + 6 }; };
/* chạm vào hàng tầng thu nhỏ → số tầng, hoặc -1 */
function thumbAt(D, p) {
  if (!D || D.nz < 2) return -1; const s = stripGeo(D); if (p[1] < s.y0 - 6 || p[1] > H - 4) return -1;
  const k = Math.floor((p[0] - s.x0 + s.gap / 2) / (s.tw + s.gap)); return k >= 0 && k < D.nz ? k : -1;
}
function layerCounts(D) {   /* [tô, tổng] theo từng tầng */
  const S = D.M.S, a = []; for (let z = 0; z < D.nz; z++) a.push([0, 0]);
  for (let i = 0; i < D.cov.length; i++) if (!D.M.blk[i]) { const z = (i / S) | 0; a[z][1]++; if (D.cov[i]) a[z][0]++; }
  return a;
}
function drawPlates(c, D, g, sk) {   /* các tấm tầng khác xếp chồng mờ phía sau tầng đang xem */
  const k = Math.min(D.nz - 1, 3); c.save();
  for (let j = k; j >= 1; j--) { c.globalAlpha = .5 - j * .1; c.fillStyle = sk.floorB; c.strokeStyle = sk.wall; c.lineWidth = 3; rr(c, g.x0 + j * 5, g.y0 - j * 5, D.gw * g.cs, D.gh * g.cs, 8); c.fill(); c.stroke(); }
  c.restore();
}
function drawPipes(c, D, g, tm, sk) {   /* ống chuyển tầng trên tầng đang xem: vòng xoáy tím + mũi tên ▲/▼ + số tầng đích */
  const S = D.M.S, base = D.view * S, cs = g.cs;
  for (let r = 0; r < S; r++) {
    const q = D.M.pt[base + r]; if (q < 0) continue; const x = g.x0 + (r % D.gw + .5) * cs, y = g.y0 + (((r / D.gw) | 0) + .5) * cs, to = layOf(D, q), up = to > D.view, pu = 1 + Math.sin(tm * 4 + r) * .06;
    c.save(); c.shadowColor = PIPE; c.shadowBlur = 8; c.fillStyle = "rgba(60,20,110,.55)"; c.beginPath(); c.arc(x, y, cs * .4 * pu, 0, 6.283); c.fill();
    c.strokeStyle = PIPE; c.lineWidth = Math.max(2, cs * .07); c.beginPath(); c.arc(x, y, cs * .4 * pu, 0, 6.283); c.stroke(); c.restore();
    c.fillStyle = "#fff"; c.font = "800 " + Math.round(cs * .3) + "px Inter,system-ui,sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText((up ? "▲" : "▼") + (to + 1), x, y + 1); c.textBaseline = "alphabetic";
  }
  if (D.zap && layOf(D, D.zap.c) === D.view) { const r = D.zap.c % S, k = 1 - D.zap.t / .5, x = g.x0 + (r % D.gw + .5) * cs, y = g.y0 + (((r / D.gw) | 0) + .5) * cs; c.strokeStyle = "rgba(220,170,255," + (1 - k) + ")"; c.lineWidth = 4; c.beginPath(); c.arc(x, y, cs * (.4 + k * .9), 0, 6.283); c.stroke(); }
}
function drawLayerUI(c, D, sk, bp) {   /* nhãn tầng + hàng tầng thu nhỏ */
  const z = D.nz, tx = T("lay", { n: D.view + 1, z }); c.font = "800 15px Inter,system-ui,sans-serif"; const tw = c.measureText(tx).width + 28;
  rr(c, (W - tw) / 2, 46, tw, 24, 12); c.fillStyle = "rgba(90,30,150,.8)"; c.fill(); c.strokeStyle = "rgba(255,255,255,.4)"; c.lineWidth = 1; c.stroke();
  c.fillStyle = "#fff"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(tx, W / 2, 59);
  const s = stripGeo(D), cnt = layerCounts(D), S = D.M.S, cw = (s.tw - 6) / D.gw, ch = (s.tw - 6) / D.gh, cz = Math.min(cw, ch), ox = (s.tw - cz * D.gw) / 2, oy = (s.tw - cz * D.gh) / 2;
  for (let k = 0; k < z; k++) {
    const X = s.x0 + k * (s.tw + s.gap), Y = s.y0, on = k === D.view; c.save(); c.globalAlpha = on ? 1 : .55;
    rr(c, X, Y, s.tw, s.tw, 6); c.fillStyle = "rgba(15,10,35,.78)"; c.fill(); c.strokeStyle = on ? "#fff" : "rgba(255,255,255,.35)"; c.lineWidth = on ? 2.5 : 1; c.stroke();
    for (let r = 0; r < S; r++) {
      const i = k * S + r, px = X + ox + (r % D.gw) * cz, py = Y + oy + ((r / D.gw) | 0) * cz; if (D.CF.fog && !D.seen.has(i)) continue;
      if (D.M.blk[i]) c.fillStyle = sk.wall; else if (D.M.pt[i] >= 0) c.fillStyle = PIPE; else c.fillStyle = D.cov[i] ? "#ffb84a" : "rgba(255,255,255,.3)";
      c.fillRect(px + .4, py + .4, cz - .8, cz - .8);
    }
    if (layOf(D, D.pos) === k) { const r = D.pos % S; c.fillStyle = sk.marbleB; c.strokeStyle = "#fff"; c.lineWidth = 1.5; c.beginPath(); c.arc(X + ox + (r % D.gw + .5) * cz, Y + oy + (((r / D.gw) | 0) + .5) * cz, Math.max(2.5, cz * .45), 0, 6.283); c.fill(); c.stroke(); }
    c.restore(); c.fillStyle = on ? "#fff" : "rgba(255,255,255,.7)"; c.font = "800 11px Inter,system-ui,sans-serif"; c.textAlign = "center"; c.textBaseline = "alphabetic";
    c.fillText((k + 1) + " · " + cnt[k][0] + "/" + cnt[k][1], X + s.tw / 2, Y + s.tw + 14);
  }
  c.textAlign = "center"; c.textBaseline = "alphabetic";
}

// Linh vật phi hành gia (SVG của trang /vu-tru/), tô lại ánh sáng cho khớp cảnh: tối xanh phía dưới trái, viền ấm phía mặt trời.
export async function paintBuddy(L, canvas) {
  const { W, H, K } = L;
  canvas.width = W * K; canvas.height = H * K;
  const svg = (await (await fetch('mascot.svg')).text())
    .replace(/<ellipse cx="80" cy="195"[^>]*\/>/, '').replace('viewBox="0 0 160 200"', 'viewBox="0 0 160 200" width="1600" height="2000"');
  const img = new Image(); img.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })); await img.decode();
  const [bx, by, bw] = L.buddy, w = bw * K, h = w * 1.25, pad = 30 * K;
  const layer = () => { const c = document.createElement('canvas'); c.width = w + pad * 2; c.height = h + pad * 2; return [c, c.getContext('2d')]; };
  const [body, b] = layer();
  b.drawImage(img, pad, pad, w, h);
  b.globalCompositeOperation = 'source-atop';
  const shade = b.createLinearGradient(body.width, 0, 0, body.height);
  shade.addColorStop(0, 'rgba(255,190,120,.10)'); shade.addColorStop(0.4, 'rgba(40,60,130,.20)'); shade.addColorStop(1, 'rgba(8,16,54,.66)');
  b.fillStyle = shade; b.fillRect(0, 0, body.width, body.height);
  const rim = (dx, dy, color, blur) => {
    const [c, x] = layer();
    x.drawImage(img, pad, pad, w, h);
    x.globalCompositeOperation = 'destination-out'; x.filter = `blur(${blur}px)`; x.drawImage(img, pad + dx, pad + dy, w, h);
    x.filter = 'none'; x.globalCompositeOperation = 'source-in'; x.fillStyle = color; x.fillRect(0, 0, c.width, c.height);
    b.drawImage(c, 0, 0);
  };
  rim(-7 * K, 4 * K, 'rgba(255,196,118,.95)', 3);
  rim(6 * K, -3 * K, 'rgba(96,156,255,.55)', 4);
  rim(-2.5 * K, -4.5 * K, 'rgba(100,175,255,.85)', 3);
  const g = canvas.getContext('2d');
  g.translate(bx * K, by * K); g.rotate(0.2);
  g.save(); g.filter = `brightness(0) blur(${11 * K}px)`; g.globalAlpha = 0.55;
  g.drawImage(body, -body.width / 2 - 12 * K, -body.height / 2 + 18 * K); g.restore();
  g.shadowColor = 'rgba(90,150,255,.55)'; g.shadowBlur = 34 * K;
  g.drawImage(body, -body.width / 2, -body.height / 2);
}

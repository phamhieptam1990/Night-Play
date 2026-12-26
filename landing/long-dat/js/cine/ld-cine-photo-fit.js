// Ảnh thật phủ màn, không lộ khung chữ nhật: khung ảnh đúng tỉ lệ, rộng hết màn trở lên, canh theo con vật (box trong data/photos.json);
// cạnh nào còn nằm trong màn thì tan dần (mép dưới tan dài vào nền tối), phía sau là chính ảnh đó làm mờ (css/ld-cine.css).
// Lia/phóng chậm do bộ phim chung lo, chỉ đổi transform nên mặt nạ đi theo ảnh.
const soft = (dir, a, b) => `linear-gradient(${dir}, transparent, rgba(0,0,0,.18) ${a * 0.3}%, rgba(0,0,0,.6) ${a * 0.62}%, #000 ${a}%, `
  + `#000 ${100 - b}%, rgba(0,0,0,.6) ${100 - b * 0.62}%, rgba(0,0,0,.18) ${100 - b * 0.3}%, transparent)`;

function place(img, box) {
  const host = img.parentElement, nw = img.naturalWidth, nh = img.naturalHeight;
  const W = host?.clientWidth, H = host?.clientHeight;
  if (!W || !H || !nw) return;
  const [x0, y0, x1, y1] = (box || [0, 0, 100, 100]).map((v) => v / 100);
  const bw = (x1 - x0) * nw, bh = (y1 - y0) * nh, tall = H > W;
  let k = Math.min(Math.max(W / nw, (H * 0.66) / nh), W / bw, (H * (tall ? 0.52 : 0.7)) / bh, (W / nw) * 2.4);
  if (tall) k = Math.max(k, Math.min(W / nw, (H * 0.8) / bh));
  const w = nw * k, h = nh * k, clamp = (v, size, room) => Math.min(Math.max(v, Math.min(0, room - size)), Math.max(0, room - size));
  const left = w >= W ? clamp(W / 2 - ((x0 + x1) / 2) * w, w, W) : (W - w) / 2;
  let top = clamp(H * (tall ? 0.4 : 0.47) - ((y0 + y1) / 2) * h, h, H);
  top = Math.min(top, H * (tall ? 0.74 : 0.7) - y1 * h);   // con vật không chui xuống vùng phụ đề
  Object.assign(img.style, { width: `${w}px`, height: `${h}px`, left: `${left}px`, top: `${top}px`, right: 'auto', bottom: 'auto', objectFit: 'cover' });
  // cạnh sát mép màn chỉ cần tan ngắn (đủ che lúc lia); cạnh nằm hẳn trong màn thì tan dài
  const edge = (gap, long, size) => (gap > 2 ? long : gap > -0.03 * size ? 5 : 0);
  const t = edge(top, 22, H), b = edge(H - top - h, Math.min(36, Math.max(14, (1 - y1) * 100 + 8)), H), l = edge(left, 20, W), r = edge(W - left - w, 20, W);
  const mask = [t || b ? soft('180deg', t, b) : null, l || r ? soft('90deg', l, r) : null].filter(Boolean).join(',') || 'none';
  img.style.maskImage = mask; img.style.webkitMaskImage = mask;
  img.style.maskComposite = 'intersect'; img.style.webkitMaskComposite = 'source-in';
}

export function fitPhotos(host, photos) {
  const boxOf = (img) => Object.values(photos).find((p) => p.file === img.getAttribute('src'))?.box;
  const run = () => host.querySelectorAll('.kp-photo-front').forEach((img) => {
    if (img.complete && img.naturalWidth) place(img, boxOf(img));
    else img.addEventListener('load', () => place(img, boxOf(img)), { once: true });
  });
  new MutationObserver(run).observe(host, { childList: true, attributes: true, attributeFilter: ['hidden'] });
  addEventListener('resize', run);
  run();
}

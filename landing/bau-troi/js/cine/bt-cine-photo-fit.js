// Ảnh thật phủ màn không lộ khung chữ nhật: khung ảnh đúng tỉ lệ ảnh, phóng tối đa 1,06 lần mức "vừa trọn" (không cắt mất sải cánh),
// chỗ còn hở thì mép ảnh tan dần vào nền nhoè của chính ảnh đó.
function fit(img) {
  const host = img.parentElement;
  if (!host || !img.naturalWidth) return;
  const W = host.clientWidth, H = host.clientHeight;
  if (!W || !H) return;
  const a = W / img.naturalWidth, b = H / img.naturalHeight, k = Math.min(Math.max(a, b), Math.min(a, b) * 1.06);
  const w = img.naturalWidth * k, h = img.naturalHeight * k;
  const top = h < H - 1 ? (H - h) * (H > W ? 0.4 : 0.5) : (H - h) / 2;
  Object.assign(img.style, { width: `${w}px`, height: `${h}px`, left: `${(W - w) / 2}px`, top: `${top}px`, right: 'auto', bottom: 'auto' });
  const fade = (dir, on) => (on ? `linear-gradient(${dir}, transparent, rgba(0,0,0,.35) 9%, rgba(0,0,0,.85) 19%, #000 28%, #000 72%, rgba(0,0,0,.85) 81%, rgba(0,0,0,.35) 91%, transparent)` : null);
  const masks = [fade('180deg', h < H - 1), fade('90deg', w < W - 1)].filter(Boolean).join(',');
  for (const p of ['maskImage', 'webkitMaskImage']) img.style[p] = masks;
  img.style.maskComposite = 'intersect'; img.style.webkitMaskComposite = 'source-in';
}
export function fitPhotos(host) {
  if (!host) return;
  const run = () => host.querySelectorAll('.kp-photo-front').forEach((img) => (img.complete ? fit(img) : img.addEventListener('load', () => fit(img), { once: true })));
  new MutationObserver(run).observe(host, { childList: true, attributes: true, attributeFilter: ['hidden'] });
  addEventListener('resize', run);
  run();
}

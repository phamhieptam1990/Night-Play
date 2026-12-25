/* Nén thật bằng bộ mã PNG/JPEG của trình duyệt: số byte và ảnh vỡ là số đo, không phải số bịa. */
import { pixels, BASE_W, BASE_H } from "./cat.js";

/* ảnh mèo 128×96 kèm chút hạt như ảnh chụp */
let shot;
export function photo() {
  if (shot) return shot;
  const c = document.createElement("canvas");
  c.width = BASE_W; c.height = BASE_H;
  const g = c.getContext("2d", { willReadFrequently: true }), im = g.createImageData(BASE_W, BASE_H);
  let s = 7;
  pixels(BASE_W, BASE_H).forEach((p, i) => {
    s = (s * 16807) % 2147483647;
    const n = (s % 9) - 4;
    for (let k = 0; k < 3; k++) im.data[i * 4 + k] = p[k] + n;
    im.data[i * 4 + 3] = 255;
  });
  g.putImageData(im, 0, 0);
  return (shot = c);
}
export const RAW = BASE_W * BASE_H * 3;
export const urlBytes = (url) => {
  const d = url.slice(url.indexOf(",") + 1);
  return (d.length * 3) / 4 - (d.endsWith("==") ? 2 : d.endsWith("=") ? 1 : 0);
};
/* nén src rồi mở lại: {bytes, image (canvas), changed: phần trăm điểm khác ảnh gốc} */
export async function squeeze(src, type, q) {
  const url = src.toDataURL("image/" + type, q), im = new Image();
  im.src = url;
  await im.decode();
  const c = document.createElement("canvas");
  c.width = src.width; c.height = src.height;
  const g = c.getContext("2d", { willReadFrequently: true });
  g.drawImage(im, 0, 0);
  const a = src.getContext("2d").getImageData(0, 0, c.width, c.height).data, b = g.getImageData(0, 0, c.width, c.height).data;
  let diff = 0;
  for (let i = 0; i < a.length; i += 4) if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2]) diff++;
  return { bytes: urlBytes(url), image: c, changed: Math.round((diff / (a.length / 4)) * 100) };
}

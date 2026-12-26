// Loài không có mô hình 3D: ảnh thật giấy phép tự do, phủ màn hình, lia/zoom chậm (không giả xoay 3D). Kéo để lia, chụm/cuộn để lại gần.
import { h } from '../js/kp-dom.js';
import { classes } from './kp-cine-cls.js';

const MOVES = [[1.06, 1.22, -2, 2, 1, -1], [1.25, 1.08, 3, -2, -1, 1], [1.1, 1.3, 0, 0, 2, -2]];
// photos: { <id loài>: [{ src, author, license, cover, note?, sourceUrl }] }
export function createPhoto(host, photos = {}, ns) {
  const c = classes(ns);
  let list = [], idx = -1, clock = 0, imgs = null;
  const user = { x: 0, y: 0, zoom: 1, idle: 99 };
  function show(i) {
    idx = i; clock = 0; user.x = user.y = 0; user.zoom = 1;
    const p = list[i], back = h('img', { class: c('photo-back'), src: p.src, alt: '' }), front = h('img', { src: p.src, alt: p.alt });
    imgs = { back, front, cover: p.cover };
    if (!p.cover) front.className = c('photo-front');
    host.replaceChildren(back, front);
  }
  return {
    has: (id) => !!photos[id],
    open(id, alt) { list = photos[id].map((p) => ({ ...p, alt })); show(0); host.hidden = false; return list; },
    close() { host.hidden = true; host.replaceChildren(); list = []; idx = -1; },
    drag(dx, dy) { user.x += dx; user.y += dy; user.idle = 0; },
    zoom(f) { user.zoom = Math.max(0.7, Math.min(3, user.zoom / f)); user.idle = 0; },
    get index() { return idx; }, get current() { return list[idx]; }, get count() { return list.length; },
    // mỗi ảnh ~9 giây; reduceMotion: đứng yên
    update(dt, still, held) {
      if (idx < 0) return false;
      user.idle += dt;
      let changed = false;
      if (!held && user.idle > 4) { clock += dt; if (clock > 9 && list.length > 1) { show((idx + 1) % list.length); changed = true; } }
      const m = MOVES[idx % MOVES.length], k = still ? 0.3 : 0.5 - 0.5 * Math.cos(Math.min(2, clock / 12) * Math.PI);
      const s = (m[0] + (m[1] - m[0]) * k) * user.zoom;
      imgs.front.style.transform = `translate(${user.x}px, ${user.y}px) translate(${m[2] + m[4] * k}%, ${m[3] + m[5] * k}%) scale(${imgs.cover ? s : 1 + (s - 1) * 0.6})`;
      return changed;
    }
  };
}

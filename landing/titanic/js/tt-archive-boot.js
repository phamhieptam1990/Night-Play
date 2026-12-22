// Khởi tạo Ảnh tư liệu: lớp ảnh mở đầu cảnh phim, thư viện toàn màn hình, nút vào cạnh nút phim, sự kiện 'tt:archive-open' (hub/menu gọi được). Gọi một lần từ tt-voyage.js.
import { h } from './tt-dom.js';
import { createArchive } from './tt-archive.js';
import { createGallery, setGallery, icon } from './tt-archive-gallery.js';
import { at } from './tt-archive-i18n.js';
import { onChange } from './tt-state.js';

export function initArchive({ root, scene }) {
  const gallery = createGallery(root); setGallery(gallery);
  const arch = createArchive({ root, canvas: scene.renderer.domElement, openGallery: (id) => gallery.open(id) });
  const btn = h('button', { class: 'tt-ar-btn tt-glass', type: 'button', onclick: () => gallery.open() }, icon('photo'));
  const label = () => { btn.setAttribute('aria-label', at('btn')); btn.title = at('btn'); };
  label(); onChange((p) => { if ('lang' in p) label(); }); root.append(btn);
  window.addEventListener('tt:archive-open', (e) => gallery.open(e.detail && e.detail.id));
  window.__ttArchive = { open: (id) => gallery.open(id), close: () => gallery.close() };
  return { arch, gallery };
}

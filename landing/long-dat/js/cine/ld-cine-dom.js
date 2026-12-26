// Lớp DOM của phim Lòng Đất: vệt đèn quét trên ảnh thật, ảnh xương mở đầu, nhãn "Dựng lại" (nút đổi xương ↔ con vật), ghi công ảnh,
// và nút "Xem phim" trên cảnh chung khi ở độ sâu đó chỉ có loài chụp ảnh.
import { h, icon } from '../../../kham-pha/engine/js/kp-dom.js';
import { fitPhotos } from './ld-cine-photo-fit.js';
import { t, tr } from '../../../kham-pha/engine/js/kp-state.js';

const dust = () => h('span', { class: 'ld-motes', 'aria-hidden': 'true' }, Array.from({ length: 16 }, (_, i) =>
  h('i', { style: `--x:${(i * 37 + 11) % 100}%;--y:${(i * 53 + 7) % 90}%;--d:${5 + (i % 5) * 1.7}s;--s:${1 + (i % 3)}px` })));

export function createFilmDom(box, onToggle, photos) {
  const photoBox = box.querySelector('.kp-cine-photo'), veil = box.querySelector('.kp-cine-veil');
  fitPhotos(photoBox, photos);
  // đèn quét trên phim ảnh thật
  const lamp = h('div', { class: 'ld-lamp', 'aria-hidden': 'true' }, h('span', { class: 'ld-beam' }), dust());
  photoBox.after(lamp);
  const boneImg = h('img', { alt: '' }), boneCap = h('figcaption'), bone = h('figure', { class: 'ld-bone', hidden: true }, boneImg, boneCap, dust());
  box.insertBefore(bone, veil);
  const restart = (el) => { el.classList.remove('ld-go'); void el.offsetWidth; el.classList.add('ld-go'); };
  new MutationObserver(() => { if (photoBox.childElementCount) restart(lamp); }).observe(photoBox, { childList: true });
  const badgeKind = h('b'), badgeText = h('span'), swap = h('button', { class: 'ld-swap', type: 'button', onclick: () => onToggle() });
  const badge = h('div', { class: 'ld-badge', role: 'status', hidden: true }, h('p', null, badgeKind, badgeText), swap);
  const credit = h('p', { class: 'ld-credit', hidden: true });
  box.append(badge, credit);
  let shown = '';
  return {
    // p = ảnh trong data/photos.json; null = tắt
    bone(p, alt) {
      if (!p) { bone.hidden = true; bone.classList.remove('ld-go', 'ld-out'); return; }
      boneImg.src = p.file; boneImg.alt = alt; boneCap.textContent = t('ld.cine.boneCap', { who: p.author, lic: p.license });
      bone.hidden = false; bone.classList.remove('ld-out'); restart(bone);
    },
    boneOut() { bone.classList.add('ld-out'); },
    boneBack() { bone.classList.remove('ld-out'); },
    // kind: chữ in đậm (null = ẩn nhãn); text: thời đại / chú thích; action: chữ trên nút đổi (null = không có nút)
    badge(kind, text = '', action = null) {
      const key = [kind, text, action].join('|');
      if (key === shown) return;
      shown = key;
      badge.hidden = !kind;
      badgeKind.textContent = kind || ''; badgeText.textContent = text; swap.hidden = !action; swap.textContent = action || '';
    },
    credit(p) { credit.hidden = !p; credit.textContent = p ? t('ld.cine.photo', { who: p.author, lic: p.license }) : ''; }
  };
}

export function createPill(root, onOpen, openSheetOf) {
  const btn = h('button', { class: 'ld-pill', type: 'button', hidden: true });
  root.append(btn);
  let list = [];
  btn.addEventListener('click', () => (list.length === 1 ? onOpen(list[0]) : openSheetOf(list, btn)));
  const paint = () => {
    btn.hidden = !list.length;
    if (!list.length) return;
    btn.replaceChildren(icon('play'), h('span', null, t('ld.cine.pill', { name: tr(list[0].name) }) + (list.length > 1 ? ` +${list.length - 1}` : '')));
  };
  return { show(next) { list = next; paint(); }, repaint: paint };
}

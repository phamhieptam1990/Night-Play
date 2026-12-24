// Nút chạm trên từng buồng của tổ cắt ngang: đặt theo toạ độ chiếu mỗi khung hình; chạm mở thẻ buồng (tên, công dụng, độ sâu + ghi chú ước tính, nguồn của tổ).
import { h } from '../../kham-pha/engine/js/kp-dom.js';
import { t, tr, onLang } from '../../kham-pha/engine/js/kp-state.js';
import { openSheet } from '../../kham-pha/engine/js/kp-sheet.js';
import { group } from '../../kham-pha/engine/js/kp-cells.js';
import { sourceLabel } from '../../kham-pha/engine/fauna/kp-species.js';
import { fmtDepth } from './ld-data.js';

export function createRoomUi(root, scene) {
  let btns = [],
    cur = null;
  const open = (room, b) =>
    openSheet({
      opener: b,
      title: () => tr(room.name),
      build: () =>
        h(
          'div',
          null,
          h('p', { class: 'ld-line' }, tr(room.role)),
          h('p', { class: 'ld-line' }, h('b', null, t('ld.roomDepth') + ': '), room.depth > 0 ? '≈ ' + fmtDepth(room.depth) : t('ld.roomSurface')),
          h('p', { class: 'ld-act' }, t('ld.roomEst')),
          group(
            t('card.sources'),
            h(
              'ul',
              { class: 'kp-srcs' },
              (cur.sp.nest.sources || []).map(sourceLabel).map((s) => h('li', null, h('a', { href: s.url, target: '_blank', rel: 'noopener' }, s.title)))
            )
          )
        )
    });
  function rebuild() {
    btns.forEach((b) => b.el.remove());
    btns = [];
    cur = scene.nests.current;
    if (!cur) return;
    btns = cur.rooms.map((room) => {
      const el = h('button', { class: 'ld-room', type: 'button' }, h('i', { class: 'ld-room-dot' }), h('span', null, tr(room.name)));
      el.addEventListener('click', () => open(room, el));
      root.append(el);
      return { el, room };
    });
  }
  const v = new scene.R.THREE.Vector3();
  const rect = (sel) => document.querySelector(sel)?.getBoundingClientRect();
  scene.R.onTick(() => {
    const de = document.documentElement;
    if (!btns.length) {
      delete de.dataset.ldNest;
      return;
    }
    de.dataset.ldNest = '1'; // bảng số nhỏ ẩn khi xem tổ (CSS) để không che mặt cắt
    const hide = !!de.dataset.kpCard,
      W = innerWidth,
      top = (rect('.ld-region')?.bottom || 0) + 8,
      bot = (rect('.kp-tabbar, .kp-dock')?.top || innerHeight) - 8,
      depthBar = rect('.ld-depth'),
      right = W < 700 && depthBar ? depthBar.left - 6 : W - 8;
    for (const b of btns) {
      v.set(b.room.x, b.room.y - 1.4, -3.2).project(scene.R.camera);
      const on = !hide && v.z < 1 && v.y < 0.9 && v.y > -0.85;
      b.el.hidden = !on;
      if (!on) continue;
      const w = b.el.offsetWidth || 120,
        hh = b.el.offsetHeight || 44,
        x = Math.min(right - w / 2, Math.max(8 + w / 2, (v.x * 0.5 + 0.5) * W)),
        y = Math.min(bot - hh / 2, Math.max(top + hh / 2, (-v.y * 0.5 + 0.5) * innerHeight));
      b.el.style.transform = `translate(${x.toFixed(0)}px, ${y.toFixed(0)}px) translate(-50%, -50%)`;
    }
  });
  onLang(rebuild);
  return { rebuild };
}

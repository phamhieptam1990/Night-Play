// Màn ngang rộng: lớp phủ "Máy móc · Thí nghiệm · Sổ" thành bảng bên phải (như sheet), cảnh 3D/dock/HUD dịch theo --pw; đóng thì trả lại trạng thái bảng cũ.
import { panel, wideMode } from './tt-panel.js';

export function bindWide(ov, root) {
  const prev = { px: panel.px, dp: root.dataset.panel, pw: root.style.getPropertyValue('--pw') };
  let on = false;
  const apply = () => {
    const w = wideMode();
    if (w === on) { if (w) set(); return; }
    on = w;
    if (w) set(); else restore();
  };
  const set = () => { panel.px = Math.round(ov.getBoundingClientRect().width + 12); root.dataset.panel = '1'; root.style.setProperty('--pw', panel.px + 'px'); };
  const restore = () => { panel.px = prev.px; if (prev.dp != null) root.dataset.panel = prev.dp; else delete root.dataset.panel; root.style.setProperty('--pw', prev.pw || '0px'); };
  addEventListener('resize', apply); apply();
  return () => { removeEventListener('resize', apply); if (on) restore(); };
}

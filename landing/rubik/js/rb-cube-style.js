/* Kiểu khối (V9): thân viền đen / Stickerless (thân liền màu, nhãn phủ cả mặt) / viền trắng; độ bo góc; khe hở. Đổi tại chỗ, không tải lại trang.
 * API: RB.cubeStyle = { get() -> {kind, round, gap}, set(patch), refresh(themeScale, themeBody) (rb-themes.js gọi mỗi lần đổi bộ màu), KINDS, ROUNDS, GAPS }.
 * Lưu RB.set 'cubeKind' · 'cubeRound' · 'cubeGap'. Màu thân: stickerless = thân tối mờ (khe gần như không thấy), white = nhựa trắng; border = theo bộ màu. */
import { geoParams } from './rb-cubies.js';
import { get, set as save } from './rb-set.js';

export const KINDS = ['border', 'stickerless', 'white'], ROUNDS = ['low', 'mid', 'high'], GAPS = ['tight', 'mid'];
const BODY = { stickerless: { light: '#2a2a30', dark: '#1d1d22' }, white: { light: '#f4f4ef', dark: '#e2e2db' } };
const pick = (v, list, d) => (list.indexOf(v) >= 0 ? v : d);

export function createCubeStyle(scene) {
  const mats = scene.mats, theme = { scale: 1, body: null };
  const read = () => ({ kind: pick(get('cubeKind', 'border'), KINDS, 'border'), round: pick(get('cubeRound', 'mid'), ROUNDS, 'mid'), gap: pick(get('cubeGap', 'mid'), GAPS, 'mid') });
  function apply() {
    const s = read(), cube = scene.cube;
    cube.restyle(geoParams(s.kind, s.round, s.gap));
    const k = s.kind === 'stickerless' ? 1 : theme.scale;
    cube.cubies.forEach((cb) => cb.stickers.forEach((st) => st.mesh.scale.set(k, k, 1)));
    if (window.RB.anim && window.RB.anim.merge) window.RB.anim.merge.dirty();
    const b = BODY[s.kind] || theme.body; mats.bodyColors = b ? { light: b.light, dark: b.dark } : null; mats.setTheme(mats.mode);
    document.documentElement.dataset.rbCube = s.kind; scene.frame();
  }
  const api = {
    KINDS, ROUNDS, GAPS, get: read,
    set(patch) { const m = { kind: 'cubeKind', round: 'cubeRound', gap: 'cubeGap' }; Object.keys(patch).forEach((k) => save(m[k], patch[k])); apply(); },
    refresh(scale, body) { theme.scale = scale || 1; theme.body = body || null; apply(); }
  };
  window.RB.cubeStyle = api;
  return api;
}

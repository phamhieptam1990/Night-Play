/* Tab Cài đặt kiểu Settings iOS (inset grouped, hàng có ô icon màu, UISwitch) + thẻ XEM TRƯỚC (khối + băng công thức) ở đầu.
 * Nhóm: Giao diện (Chế độ, Bộ màu -> sheet, Kiểu khối -> màn con, Băng công thức -> màn con) · Điều khiển · Âm thanh và rung · Hiệu ứng · Trợ năng · Ngôn ngữ · Về trang chủ.
 * Màn con có nút ‹ quay lại = nút ← chung góc trên trái (trong màn con nó quay về Cài đặt). Mọi giá trị lưu RB.set (rb-set.js); giao diện sáng/tối và cỡ chữ ghi thêm
 * khoá 'theme' / 'rb-fs' dùng chung. createSettings({ scene }) -> { sync(), motion() }. Dựng hàng: rb-settings-kit.js · xem trước: rb-settings-preview.js ·
 * màn con: rb-settings-pages.js · sheet bộ màu: rb-settings-colors.js. "Giảm chuyển động": RB.set 'reduce' hoặc theo prefers-reduced-motion; ghi html[data-rb-motion]. */
import { get, set, unset } from './rb-set.js';
import { createKit } from './rb-settings-kit.js';
import { previewCard } from './rb-settings-preview.js';
import { tapePage, cubePage } from './rb-settings-pages.js';
import { createColorSheet } from './rb-settings-colors.js';
import { createReset } from './rb-settings-reset.js';
import { holdGroup } from './rb-settings-hold.js';

const store = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } };
const read = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };

export function createSettings({ scene }) {
  const root = document.getElementById('rb-screen-cai'), RB = window.RB, kit = createKit(), { $, group, seg, sw, rng, nav, sync } = kit;
  const mq = matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = () => { const v = get('reduce', null); return v === null || v === undefined ? mq.matches : !!v; };
  function motion() {
    const r = reduced(); document.documentElement.dataset.rbMotion = r ? 'reduce' : '';
    if (scene) { scene.setReduceMotion(r); if (r) scene.setSpin(false); }
    if (r && RB.gyro && RB.gyro.isOn()) RB.gyro.set(false).then(sync);
  }
  // --- khung trang: trang chính + màn con xếp chồng ---
  root.replaceChildren(); root.classList.add('rb-settings');
  const pages = {}; let openId = null;
  function page(id, title, build) {
    const el = $('div', 'rbst-page' + (id === 'main' ? ' main' : ' sub')), body = $('div', 'rbst-scroll');
    el.appendChild($('div', 'rbst-head', '<div class="rbst-t"><h2>' + title + '</h2></div>')); body.setAttribute('role', 'group'); body.setAttribute('aria-label', title);
    el.appendChild(body); el.hidden = id !== 'main'; root.appendChild(el); pages[id] = el; build(body); return el;
  }
  const backBtn = document.getElementById('rb-back');
  function go(id) {   // id = null: về trang chính
    openId = id; Object.keys(pages).forEach((k) => { pages[k].hidden = k !== (id || 'main'); });
    const sc = pages[id || 'main'].querySelector('.rbst-scroll'); if (sc) sc.scrollTop = 0;
    if (backBtn) backBtn.setAttribute('aria-label', id ? 'Quay lại Cài đặt' : 'Về trang chủ'); sync();
  }
  if (backBtn) backBtn.addEventListener('click', (e) => { if (openId && document.body.dataset.tab === 'cai') { e.preventDefault(); e.stopImmediatePropagation(); go(null); } }, true);
  new MutationObserver(() => { if (document.body.dataset.tab !== 'cai') { sheet.close(); if (openId) go(null); } }).observe(document.body, { attributes: true, attributeFilter: ['data-tab'] });
  function resetAll() {   // đưa về RB.DEFAULTS rồi xoá khoá; áp ngay, không tải lại trang
    const D = window.RB.DEFAULTS, V = D.values;
    if (RB.themes) RB.themes.set(V.color);
    if (RB.cubeStyle) RB.cubeStyle.set({ kind: V.cubeKind, round: V.cubeRound, gap: V.cubeGap });
    if (RB.tapeStyle) RB.tapeStyle.preset(V.tape.preset);
    if (RB.xray) { RB.xray.setAlways(false); RB.xray.setStyle(V.xrayStyle); }
    if (RB.gyro && RB.gyro.isOn()) RB.gyro.set(false);
    // ngôn ngữ giữ nguyên; khối đang chơi dở thì giữ cả cỡ khối (đổi cỡ sẽ dựng khối mới), chỉ xoay về hướng chuẩn
    const busy = RB.anim && !(RB.dim.eng().isSolved(RB.anim.getState()) && !(RB.controls && RB.controls.history().length));
    D.LOCAL.forEach((k) => store(k, null)); unset(D.KEYS.filter((k) => k !== 'size' || !busy));
    dispatchEvent(new CustomEvent('rb:reset')); dispatchEvent(new CustomEvent('rb:voice'));
    if (RB.ui) { RB.ui.setTheme(); RB.ui.applyFs(); }
    motion(); sync(); go(null);
  }
  const sheet = { open() { /* gán sau khi có trang chính */ }, close() { /* idem */ } };
  const openColors = () => sheet.open();

  const themeMode = () => { const t = read('theme'); return t === 'light' || t === 'dark' || t === 'glass' ? t : 'auto'; };
  const colorNow = () => (RB.themes ? RB.themes.get() : get('color', 'chuan'));
  const colorLabel = () => { const t = RB.themes && RB.themes.list.find((x) => x.id === colorNow()); return t ? t.label : ''; };
  const kindLabel = () => ({ border: 'Viền đen', stickerless: 'Stickerless', white: 'Viền trắng' }[RB.cubeStyle ? RB.cubeStyle.get().kind : 'border']);
  const tapeLabel = () => ({ ios: 'iOS', tiktok: 'TikTok vàng', min: 'Tối giản', custom: 'Tuỳ chỉnh' }[RB.tapeStyle ? RB.tapeStyle.get().preset : 'ios']);
  page('cube', 'Kiểu khối', (b) => cubePage(kit, b, { openColors }));
  page('tape', 'Băng công thức', (b) => tapePage(kit, b));
  page('main', 'Cài đặt', (b) => {
    b.appendChild(previewCard(kit));
    group(b, 'Giao diện', null,
      seg('Chế độ', [{ v: 'auto', label: 'Tự động' }, { v: 'light', label: 'Sáng' }, { v: 'dark', label: 'Tối' }, { v: 'glass', label: 'Kính mờ' }], themeMode, (v) => {
        store('theme', v === 'auto' ? null : v); set('themeMode', v); if (RB.ui) RB.ui.setTheme();
      }, ['sun', '#ff9500']),
      nav(['palette', '#af52de'], 'Bộ màu', colorLabel, openColors),
      nav(['cube', '#0a84ff'], 'Kiểu khối', kindLabel, () => go('cube')),
      seg('Mặt khuất (giữ nút con mắt)', [{ v: 'flip', label: 'Lật xem phía sau' }, { v: 'pip', label: 'Ô nhìn phía sau' }, { v: 'frame', label: 'Khung trong suốt' }],
        () => (RB.xray ? RB.xray.style() : 'flip'), (v) => RB.xray && RB.xray.setStyle(v), ['eye', '#5ac8fa']),
      sw('Luôn bật ô / khung', 'Giữ nút con mắt thì lật xem phía sau', () => (RB.xray ? RB.xray.always() : false), (v) => RB.xray && RB.xray.setAlways(v), false, ['eye', '#32ade6']),
      nav(['tape', '#34c759'], 'Băng công thức', tapeLabel, () => go('tape')));
    holdGroup(kit, b);
    // --- Điều khiển (chế độ điều khiển của V4 thêm tiếp vào đây) ---
    const ctlDef = () => (matchMedia('(pointer: coarse)').matches ? 'zones' : 'drag');
    const ctlOpts = [{ v: 'zones', label: 'Vuốt vùng' }, { v: 'drag', label: 'Kéo theo ô' }, { v: 'keys', label: 'Bàn phím' }];
    group(b, 'Điều khiển', 'Vuốt vùng: vuốt ở hàng/cột nào xoay lớp đó, không cần trúng ô. Kéo theo ô: kéo đúng ô muốn xoay. ' +
      'Bàn phím: hai ngón cái bấm phím; tay trái lật gương bố cục.',
      seg('Cách xoay lớp', ctlOpts, () => get('ctl', ctlDef()), (v) => set('ctl', v), ['touch', '#ff9f0a']),
      rng('Độ nhạy kéo xoay', 0.5, 2, 0.1, 'sens', 1, ['touch', '#5856d6']),
      sw('Bàn phím cho tay trái', '', () => !!get('kp-lefty', false), (v) => set('kp-lefty', v), false, ['hand', '#5ac8fa']),
      seg('Cỡ phím', [{ v: 'S', label: 'Nhỏ' }, { v: 'M', label: 'Vừa' }, { v: 'L', label: 'Lớn' }], () => get('kp-size', 'M'), (v) => set('kp-size', v), ['kbd', '#8e8e93']),
      seg('Phím máy tính', [{ v: 'letters', label: 'Đúng chữ' }, { v: 'cstimer', label: 'Chơi tốc độ' }], () => get('kb-map', 'letters'), (v) => set('kb-map', v), ['kbd', '#5856d6']));
    const gyroOk = typeof DeviceOrientationEvent !== 'undefined' && !!RB.gyro;
    group(b, 'Âm thanh và rung', 'iPhone đang gạt im lặng thì không có tiếng. ' + (gyroOk ? 'Nghiêng khối cần máy có cảm biến.' : 'Máy này chưa hỗ trợ nghiêng khối.'),
      sw('Âm thanh hiệu ứng', '', () => get('sound', true) !== false, (v) => set('sound', v), false, ['sound', '#ff3b30']),
      rng('Âm lượng', 0, 1, 0.05, 'vol', 0.8, ['sound', '#ff9500']),
      sw('Giọng Rubi', 'Rubi đọc lời hướng dẫn trong bài học', () => get('voice', true) !== false, (v) => (RB.voice ? RB.voice.set(v) : set('voice', v)), false, ['sound', '#34c759']),
      nav(['sound', '#af52de'], 'Nghe thử', null, () => { if (RB.sfx) RB.sfx.preview(); }),
      sw('Rung nhẹ', '', () => get('haptic', true) !== false, (v) => set('haptic', v), false, ['haptic', '#ff2d55']),
      sw('Nghiêng điện thoại để nghiêng khối', '', () => (RB.gyro ? RB.gyro.isOn() : false), (v) => { if (RB.gyro) RB.gyro.set(v).then(sync); }, !gyroOk, ['tilt', '#30b0c7']));
    group(b, 'Hiệu năng', 'Tự động: đo khi mở, máy chậm thì giảm độ nét và bỏ bóng bóng. Thấp hơn = mượt hơn. Mời cài ứng dụng chỉ hiện từ lần dùng thứ 2.',
      seg('Chất lượng đồ hoạ', [{ v: 'auto', label: 'Tự động' }, { v: '0', label: 'Cao' }, { v: '1', label: 'Vừa' }, { v: '2', label: 'Thấp' }],
        () => String(get('quality', 'auto')), (v) => set('quality', v === 'auto' ? v : +v), ['gauge', '#34c759']),
      sw('Nhắc cài ứng dụng', '', () => !get('install-off', false), (v) => set('install-off', !v), false, ['phone', '#0a84ff']));
    group(b, 'Hiệu ứng', 'Pháo và quay điện ảnh. Giảm chuyển động nằm ở mục Trợ năng.',
      sw('Khối tự xoay khi chờ', 'Chỉ lúc khối đã giải, chạm là dừng', () => !!get('spin', false), (v) => set('spin', v), false, ['motion', '#5ac8fa']),
      sw('Pháo giấy khi giải xong', '', () => get('fx', true) !== false, (v) => set('fx', v), false, ['sparkle', '#ffcc00']),
      sw('Quay điện ảnh khi tự giải', '', () => get('cine', true) !== false, (v) => set('cine', v), false, ['film', '#ff9500']));
    const fsNow = () => { const v = root.ownerDocument.documentElement.getAttribute('data-rb-fs'); return /^[1-4]$/.test(v) ? v : '2'; };
    const prevColor = () => get('colorPrev', 'chuan');
    group(b, 'Trợ năng', 'Giảm chuyển động tắt xoay nền, pháo và quay điện ảnh; tự bật nếu máy bạn đã yêu cầu. Mù màu thêm hoa văn lên từng ô.',
      sw('Giảm chuyển động', '', reduced, (v) => { set('reduce', v); motion(); }, false, ['motion', '#007aff']),
      sw('Hoa văn cho người mù màu', '', () => colorNow() === 'mumau', (v) => {
        if (v) { set('colorPrev', colorNow()); RB.themes.set('mumau'); } else RB.themes.set(prevColor() === 'mumau' ? 'chuan' : prevColor());
      }, false, ['eye', '#af52de']),
      seg('Cỡ chữ', [{ v: '1', label: 'Nhỏ' }, { v: '2', label: 'Vừa' }, { v: '3', label: 'Lớn' }, { v: '4', label: 'Rất lớn' }], fsNow, (v) => {
        store('rb-fs', v); set('fs', v); if (RB.ui) RB.ui.applyFs();
      }, ['text', '#5856d6']));
    group(b, 'Ngôn ngữ', null, seg('Ngôn ngữ', [{ v: 'vi', label: 'Tiếng Việt' }, { v: 'en', label: 'English' }], () => RB.i18n.lang, (v) => RB.i18n.setLang(v), ['globe', '#0a84ff']));
    group(b, null, null, nav(['help', '#34c759'], 'Xem lại hướng dẫn', null, () => { if (RB.coach) RB.coach.start(true); }));
    group(b, null, null, nav(['home', '#8e8e93'], 'Quay về trang chủ', null, null, 'a'));
    b.querySelector('a.rbst-nav').href = '/';
    group(b, null, 'Đưa giao diện, điều khiển, âm thanh và hiệu ứng về mặc định. Tiến độ học, thời gian và huy hiệu được giữ nguyên.', createReset(kit, { apply: resetAll }).row);
  });
  Object.assign(sheet, createColorSheet(kit, document.body));   // trên thanh tab: gắn vào body (root có z-index thấp hơn thanh tab)

  addEventListener('rb:set', sync); addEventListener('rb:lang', sync); addEventListener('storage', sync);
  mq.addEventListener('change', () => { if (get('reduce', null) == null) { motion(); sync(); } });
  if (RB.i18n) RB.i18n.apply(root);
  motion(); sync();
  return { sync, motion };
}

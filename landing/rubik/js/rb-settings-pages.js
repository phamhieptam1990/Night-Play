/* Màn con của Cài đặt: "Băng công thức" (mẫu nhanh, màu nền/chữ, in đậm, cỡ chữ, nước hiện tại, số dòng) và "Kiểu khối" (kiểu, bo góc, khe hở).
 * tapePage(kit, page, ctx), cubePage(kit, page, ctx): đổ nội dung vào phần tử cuộn của màn con. ctx = { openColors }. Giá trị lưu qua RB.tapeStyle / RB.cubeStyle (RB.set). */
import { previewCard } from './rb-settings-preview.js';

export function tapePage(kit, body) {
  const RB = window.RB, T = () => RB.tapeStyle, warn = kit.$('p', 'rbst-foot rbst-warn');
  body.appendChild(previewCard(kit));
  kit.group(body, 'Mẫu nhanh', null, kit.seg('Mẫu', [{ v: 'ios', label: 'iOS' }, { v: 'tiktok', label: 'TikTok vàng' }, { v: 'min', label: 'Tối giản' }],
    () => T().get().preset, (v) => T().preset(v), ['palette', '#ff9f0a']));
  const g = kit.group(body, 'Màu', null,
    kit.swatches('Màu nền', T().SWATCHES, () => T().get().bg, (v) => T().set({ bg: v }), [{ v: null, name: 'Mặc định' }, { v: 'none', name: 'Trong suốt' }], ['palette', '#ff9f0a']),
    kit.swatches('Màu chữ', ['#000000', '#ffffff', '#ffd60a', '#ff453a', '#0a84ff', '#30d158'], () => T().get().fg, (v) => T().set({ fg: v }), [{ v: 'auto', name: 'Tự động' }], ['text', '#5856d6']));
  g.appendChild(warn);
  kit.syncs.push(() => {
    const r = T().resolved(); warn.hidden = !r.fixed;
    warn.textContent = r.fixed ? 'Màu chữ gần giống màu nền nên đã tự chỉnh sang ' + (r.vars['--tp-fg'] === '#000000' ? 'đen' : 'trắng') + ' để dễ đọc.' : '';
  });
  kit.group(body, 'Chữ', null,
    kit.sw('In đậm', '', () => T().get().bold, (v) => T().set({ bold: v }), false, ['text', '#ff3b30']),
    kit.seg('Cỡ chữ', [{ v: 's', label: 'S' }, { v: 'm', label: 'M' }, { v: 'l', label: 'L' }, { v: 'xl', label: 'XL' }], () => T().get().size, (v) => T().set({ size: v }), ['size', '#0a84ff']));
  kit.group(body, 'Bố cục', 'Nước đang chạy; kiểu ô đảo màu giống video hướng dẫn trên TikTok.',
    kit.seg('Nước hiện tại', [{ v: 'tint', label: 'Nền nhạt' }, { v: 'invert', label: 'Ô đảo màu' }, { v: 'underline', label: 'Gạch chân' }],
      () => T().get().cur, (v) => T().set({ cur: v }), ['tape', '#34c759']),
    kit.seg('Số dòng', [{ v: '1', label: '1 dòng cuộn' }, { v: '2', label: 'Tối đa 2 dòng' }], () => T().get().lines, (v) => T().set({ lines: +v }), ['gap', '#5ac8fa']));
}

export function cubePage(kit, body, ctx) {
  const C = () => window.RB.cubeStyle;
  body.appendChild(previewCard(kit));
  kit.group(body, 'Khối', 'Cỡ khối: 2×2 đến 5×5 (bài học và tab Giải nhập/quét màu hiện chỉ cho 3×3). Stickerless: thân liền màu, không viền đen. Đổi ngay trên khối.',
    kit.seg('Cỡ khối', [2, 3, 4, 5].map((n) => ({ v: String(n), label: n + '×' + n })), () => window.RB.dim.get(), (v) => window.RB.dim.set(+v), ['size', '#34c759']),
    kit.nav(['palette', '#af52de'], 'Bộ màu', () => { const t = window.RB.themes; return t ? (t.list.find((x) => x.id === t.get()) || {}).label || '' : ''; }, ctx.openColors),
    kit.seg('Kiểu khối', [{ v: 'border', label: 'Viền đen' }, { v: 'stickerless', label: 'Stickerless' }, { v: 'white', label: 'Viền trắng' }],
      () => C().get().kind, (v) => C().set({ kind: v }), ['cube', '#0a84ff']),
    kit.seg('Độ bo góc', [{ v: 'low', label: 'Ít' }, { v: 'mid', label: 'Vừa' }, { v: 'high', label: 'Nhiều' }], () => C().get().round, (v) => C().set({ round: v }), ['round', '#ff9500']),
    kit.seg('Khe hở', [{ v: 'tight', label: 'Khít' }, { v: 'mid', label: 'Vừa' }], () => C().get().gap, (v) => C().set({ gap: v }), ['gap', '#30b0c7']));
}

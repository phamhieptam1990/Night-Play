/* Bộ màu khối: Chuẩn · Stickerless · Pop · Neon đêm · Tươi (TikTok) · Mù màu (hoa văn trên ô). Đổi bằng cách sửa vật liệu dùng chung (không dựng lại khối).
 * API: RB.themes = { set(id) -> id, get(), colors() -> {U..L}, list: [{id,label,colors,patterns}] }. Lưu 'rb-set'.color. Khởi tạo: createThemes(scene) trong rb-main.js. */
import { COLORS, FACES, stickerTexture } from './rb-materials.js';
import { get, set as save } from './rb-set.js';
import { createCubeStyle } from './rb-cube-style.js';
import { createXray } from './rb-xray.js';

const INK = 'rgba(20,22,34,.62)';
const PATTERNS = {   // mỗi mặt một hoa văn khác nhau: vòng · sọc chéo · hai thanh · chấm · tam giác · dấu X
  U: (g, n) => { g.strokeStyle = INK; g.lineWidth = n * .09; g.beginPath(); g.arc(n / 2, n / 2, n * .27, 0, 7); g.stroke(); },
  D: (g, n) => {
    g.strokeStyle = INK; g.lineWidth = n * .09;
    for (let i = -2; i < 3; i++) { g.beginPath(); g.moveTo(n * (.2 + i * .2), n * .85); g.lineTo(n * (.8 + i * .2), n * .15); g.stroke(); }
  },
  F: (g, n) => { g.fillStyle = INK; g.fillRect(n * .2, n * .3, n * .6, n * .12); g.fillRect(n * .2, n * .58, n * .6, n * .12); },
  B: (g, n) => {
    g.fillStyle = INK;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { g.beginPath(); g.arc(n * (.27 + i * .23), n * (.27 + j * .23), n * .06, 0, 7); g.fill(); }
  },
  R: (g, n) => { g.fillStyle = INK; g.beginPath(); g.moveTo(n / 2, n * .22); g.lineTo(n * .78, n * .74); g.lineTo(n * .22, n * .74); g.closePath(); g.fill(); },
  L: (g, n) => { g.strokeStyle = INK; g.lineWidth = n * .1; g.beginPath(); g.moveTo(n * .26, n * .26); g.lineTo(n * .74, n * .74); g.moveTo(n * .74, n * .26); g.lineTo(n * .26, n * .74);
    g.stroke(); }
};
const BASE = { rough: .6, cc: .06, env: .4, emis: 0, scale: 1, body: null };
const DEFS = {
  chuan: { label: 'Chuẩn', colors: COLORS },
  stickerless: {
    label: 'Stickerless', colors: { U: '#f2f2ea', D: '#fcd116', F: '#0f9d58', B: '#1b5fd0', R: '#d3202c', L: '#f26a10' }, rough: .5, cc: .04, env: .4, scale: 1.13
  },
  pop: {
    label: 'Pop', colors: { U: '#fffaf0', D: '#ffe14d', F: '#2fd67b', B: '#3d8bff', R: '#ff4d6d', L: '#ff9f1a' }, rough: .5, cc: .1, env: .5,
    body: { light: '#f3efe6', dark: '#d9d4c8' }
  },
  neon: { label: 'Neon đêm', colors: { U: '#eaf7ff', D: '#fff23a', F: '#19ff7a', B: '#2f7bff', R: '#ff2d55', L: '#ff8a00' }, rough: .5, cc: .1, env: .35, emis: .6,
    body: { light: '#0b0d18', dark: '#04050a' } },
  tuoi: {   // "Tươi" theo mẫu TikTok: trắng, đỏ, cam, xanh dương, xanh lá, vàng rực; thân liền màu
    label: 'Tươi (TikTok)', colors: { U: '#fbfbfb', D: '#ffe500', F: '#10c43c', B: '#1466ff', R: '#f0201f', L: '#ff8a00' }, rough: .5, cc: .05, env: .5, emis: .4
  },
  mumau: { label: 'Mù màu', colors: { U: '#f4f4f4', D: '#f0e442', F: '#009e73', B: '#0072b2', R: '#cf3a26', L: '#e8a317' }, patterns: true }
};

/* Danh sách cho tab Cài đặt (xem thử): id, nhãn, 6 màu mặt, có hoa văn không. */
export const LIST = Object.keys(DEFS).map((id) => ({ id, label: DEFS[id].label, colors: DEFS[id].colors, patterns: !!DEFS[id].patterns }));

export function createThemes(scene) {
  const mats = scene.mats, tex = {}, cur = { id: 'chuan' }, cs = createCubeStyle(scene);
  function pat(f) { return tex[f] || (tex[f] = stickerTexture(PATTERNS[f])); }
  function apply(id) {
    const d = Object.assign({}, BASE, DEFS[id]);
    for (const f of FACES) {
      const m = mats.stickers[f]; m.color.set(d.colors[f]); m.map = d.patterns ? pat(f) : mats.baseMap;
      m.roughness = d.rough; m.userData.cc = d.cc; m.clearcoat = mats.noCoat ? 0 : d.cc; m.envMapIntensity = d.env; m.emissive.set(d.emis ? d.colors[f] : 0x000000); m.emissiveIntensity = d.emis; m.needsUpdate = true;
    }
    document.documentElement.dataset.rbColor = id; cs.refresh(d.scale, d.body);   // kiểu khối: cỡ nhãn + màu thân + khung hình
  }
  const api = {
    list: LIST,
    colors: () => DEFS[cur.id].colors,
    get: () => cur.id,
    reapply: () => apply(cur.id),
    set(id) { if (!DEFS[id]) id = 'chuan'; cur.id = id; apply(id); save('color', id); return id; }
  };
  const first = get('color', 'chuan'); cur.id = DEFS[first] ? first : 'chuan';
  apply(cur.id);   // luôn áp: kiểu khối đã lưu (bo góc/khe hở) cần tạo lại hình học
  window.RB.themes = api; createXray(scene);
  return api;
}

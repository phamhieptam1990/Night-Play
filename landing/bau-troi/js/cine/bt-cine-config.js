// Phim từng loài Bầu Trời "Bay cùng đàn": mỗi loài bay kiểu gì (chuỗi cú máy, nhịp vỗ, lượn nghiêng), quay ở độ cao nào,
// ngày hay đêm, trên đất hay trên biển.
import { S } from '../../../kham-pha/engine/js/kp-state.js';
import { range, wingM, modelId, FLOCKS, CLIP_SPEED } from '../bt-data.js';

// đoạn hoạt ảnh bay (không dùng đoạn đậu); vỗ cánh bằng shader cho mô hình tĩnh: [nhịp/giây, biên độ]
const CLIP = { 'chim-ruoi': /Hover_Idle/, 'doi-qua': /Wing_Flap/, 'buom-vua': /Flight_Loop/, 'ong-mat': /hover/ };
// Quá 4-5 nhịp/giây ở 60 khung/giây là nhìn như run; chim lượn gần như giữ cánh
const FLAP = { 'boi-ca': [3.5, 0.35], 'cat-lon': [1.4, 0.1], 'chuon-chuon': [4.5, 0.12], 'ca-chuon': [0.5, 0.012], 'soc-bay-lon': [0.4, 0.01],
  // mô hình tĩnh chim lớn: lượn, cánh chỉ khẽ nhịp
  'dai-bang-bien-bung-trang': [0.45, 0.04], 'sau-dau-do': [0.8, 0.07], 'seu-co-dau': [0.9, 0.07], 'dieu-hau-den': [0.45, 0.04],
  'ken-ken-griffon': [0.35, 0.03], 'ken-ken-himalaya': [0.35, 0.03], 'ken-ken-ruppell': [0.35, 0.03], 'ken-ken-rau': [0.35, 0.03],
  // bản quét bướm ép phẳng: bướm vỗ mạnh
  'buom-phuong-polytes': [3, 0.45], 'buom-phuong-agamemnon': [3.4, 0.45] };
const SEQ = {
  insect: ['explore', 'top', 'head', 'wide'],
  'vo-canh': ['explore', 'track', 'head', 'pass', 'wide'],
  luon: ['explore', 'top', 'head', 'low', 'wide'],
  'bo-nhao': ['explore', 'head', 'pass', 'top', 'wide'],
  'lo-lung': ['explore', 'head', 'front', 'low', 'wide'],
  luot: ['explore', 'track', 'top', 'head', 'wide']
};
// độ cao quay (m); không ghi = giữa dải sống. Chim lớn quay đủ cao để máy không chạm đất khi nhìn từ dưới lên.
const HEIGHT = { 'buom-vua': 4, 'chuon-chuon-ngo': 6, 'ong-mat-chau-a': 3, 'chim-ruoi-hong-do': 4, 'boi-ca-thuong': 3, 'ca-chuon': 40, 'sau-dau-do': 400, 'chim-se': 30, 'nhan-bien-bac-cuc': 60,
  'doi-ngua-lyle': 70, 'doi-qua-leschenault': 60, 'cat-lon': 500, 'dai-bang-dau-trang': 700, 'ngong-dau-soc': 5200, 'choc-nui-alpine': 4600,
  'buom-phuong-polytes': 4, 'buom-phuong-agamemnon': 5 };
// con vật bé: kéo mặt đất lên gần để cỏ hoa vào khung
const GROUND = { 'buom-vua': 1, 'chuon-chuon-ngo': 1.2, 'ong-mat-chau-a': 1.4, 'chim-ruoi-hong-do': 1.1, 'boi-ca-thuong': 1.3, 'buom-phuong-polytes': 1, 'buom-phuong-agamemnon': 1.1 };
const SEA = new Set(['ca-chuon', 'nhan-bien-bac-cuc', 'boi-ca-thuong', 'dai-bang-bien-bung-trang']);   // cả vùng dưới là mặt nước
// cỡ hiển thị riêng (nhuộm, bớt bóng)
const TUNE = { 'chim-se': { rough: 0.9 }, 'choc-nui-alpine': { rough: 0.7 } };

// chỉ có dáng đứng (cò trắng, cò thìa): đứng ở mép nước nông, không bay, không đàn, không cú máy chui xuống dưới
const wading = (sp) => ({ depth: 12, night: false, sea: false, meadow: false, model: true, stand: sp.stand, seq: ['explore', 'track', 'wide'], floor: false,
  spot: { x: 0, y: 0, z: 0, yaw: Math.PI / 2 }, wave: 'none', glide: false, flight: sp.flight, school: 0, note: sp.modelNote || null });

export function planOf(sp) {
  if (sp.stand) return wading(sp);
  const id = modelId(sp), r = range(sp), h = HEIGHT[sp.id] ?? Math.round((r.min + r.max) / 2);
  const insect = sp.group === 'con-trung', night = sp.active === 'dem';
  // loài mới có mô hình tự chạy được: tệp không có đoạn hoạt ảnh thì nhận nhịp vỗ mặc định (deform bỏ qua nếu có clip)
  const f = FLAP[id] || (id && !CLIP[id] ? [1.2, sp.flight === 'luot' ? 0.012 : 0.08, true] : null);
  const ground = sp.model ? GROUND[sp.id] ?? (insect ? 1.2 : undefined) : undefined;   // loài ảnh thật: không dựng cảnh nền
  // engine tăng uT theo cỡ con vật: đổi nhịp/giây ra hệ số của uT
  const rate = Math.min(7, 2.4 + 2.2 / Math.sqrt(wingM(sp) + 0.2));
  const seq = insect && sp.flight !== 'luon' ? SEQ.insect : SEQ[sp.flight] || SEQ['vo-canh'];
  return {
    depth: h, night, sea: SEA.has(sp.id), ground, meadow: !!ground && sp.id !== 'boi-ca-thuong', model: !!sp.model, seq: [...seq], floor: false,
    spot: { x: 0, y: 0, z: 0, yaw: Math.PI / 2 },
    wave: f ? { k: (f[0] * Math.PI * 2) / rate, amp: f[1], auto: f[2] } : 'none', clip: CLIP[id],
    glide: sp.id === 'sau-dau-do' || sp.flight === 'luon' || sp.flight === 'bo-nhao' || sp.flight === 'luot',
    flight: sp.flight, speed: CLIP_SPEED[id], school: FLOCKS[sp.id] && !S.kid ? 2 : 0, note: sp.modelNote || null, ...TUNE[sp.id]
  };
}

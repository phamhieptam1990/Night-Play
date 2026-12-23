// Đêm định mệnh: góc máy theo từng mốc (timeline.scene). Hệ 's' = toạ độ tàu (đi theo dáng nghiêng/chìm), 'w' = thế giới. Camera quỹ đạo của cảnh: yaw/pitch/dist quanh một điểm nhìn.
// Mạn phải = +z, mũi = +x. look: camera ở điểm `cam`, nhìn điểm `at` (mỗi điểm có hệ riêng).
export const ZONE = { 'marconi-room': 'marconi', 'marconi-morse': 'marconi', 'crows-nest-calm-sea': 'crows-nest', 'bridge-inspection': 'boat-deck-bridge', 'boat-deck-prep': 'boat-deck-bridge', 'boat-deck-music': 'boat-deck-bridge', 'corridor-flooding': 'gates-3' };
export const SHOTS = {
  'marconi-room': { focus: [50, 21, 3], yaw: 1.0, pitch: 0.15, dist: 80 },
  'crows-nest-calm-sea': { look: { cam: [105, 31, 3, 's'], at: [200, 22, 14, 's'] }, focus: [96, 28, 0], dist: 70 },
  'iceberg-pass': { focus: [60, 8, 22], yaw: -1.05, pitch: 0.42, dist: 270 },
  'bridge-inspection': { focus: [56, 21, 3], yaw: 0.9, pitch: 0.14, dist: 85 },
  'boat-deck-prep': { focus: [18, 21, 8], yaw: 1.35, pitch: 0.1, dist: 100 },
  'marconi-morse': { focus: [50, 24, 3], yaw: 0.9, pitch: 0.2, dist: 75 },
  'boat-deck-music': { focus: [-8, 21, 6], yaw: 1.35, pitch: 0.12, dist: 105 },
  'carpathia-steam': { focus: [0, 18, 0], yaw: 0.6, pitch: 0.1, wide: 1.05, x: [['v_cp_wireless', 'cpov', 'wireless'], ['v_cp_bridge', 'cpov', 'bridge']] },
  'boat-lowered-rockets': { focus: [10, 92, 0], yaw: 1.3, pitch: 0.06, wide: 1.25, x: [['v_cp_bridge', 'cpov', 'bridge']] },
  'corridor-flooding': { focus: [75, 8, 0], yaw: 0.55, pitch: 0.09, dist: 160 },
  'lifeboat-view': { look: { cam: [-6, 2.4, 'Z', 'w'], at: [-12, 16, 0, 's'] }, focus: [-12, 14, 0], z: 1.0 },
  'lights-out': { look: { cam: [-6, 2.4, 'Z', 'w'], at: [-12, 14, 0, 's'] }, focus: [-12, 14, 0], z: 1.1 },
  'hull-break-distant': { look: { cam: [-4, 2.4, 'Z', 'w'], at: [-12, 12, 0, 's'] }, focus: [-12, 12, 0], z: 1.25 },
  'sea-silence': { look: { cam: [40, 2.2, 190, 'w'], at: [-20, 3, 0, 'w'] }, focus: [-20, 3, 0] },
  'dawn-rescue': { look: { cam: [50, 2.5, -10, 'w'], at: 'carp' }, focus: [0, 3, 0], x: [['v_cp_arrive', 'cpov', 'arrive'], ['v_cp_deck', 'cpov', 'deck']] },
  'carpathia-deck': { look: { cam: [-20, 2.8, 40, 'w'], at: 'carp' }, focus: [0, 3, 0], x: [['v_cp_deck', 'cpov', 'deck'], ['v_cp_arrive', 'cpov', 'arrive']] }
};
// các góc khác của cùng một mốc ("Xem từ vị trí khác"): [khoá chuỗi, yaw, pitch, hệ số khoảng cách]
export const ALTS = [['v_main'], ['v_stbd', 1.25, 0.1, 1], ['v_bow', 0.18, 0.1, 1], ['v_high', 1.0, 0.75, 1.15], ['v_boat', 'boat'], ['v_stern', 3.5, 0.12, 1], ['v_close', 1.1, 0.16, 0.55]];
// khoảng cách vừa cả thân tàu (dài ~269 m) theo tỉ lệ khung hình, fov dọc 48 độ
export const fitDist = (aspect, k = 1) => (k * 140 * 1.12) / (Math.tan(24 * Math.PI / 180) * Math.min(aspect, 2.2));

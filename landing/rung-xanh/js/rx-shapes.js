// Bảng hình dạng dự phòng cho loài chưa có .glb: kiểu thân + màu (chính, bụng/phụ, nhấn). Hình dựng ở rx-fallback.js.
// c = [thân, bụng/mặt, nhấn]; vẽ theo ngoại hình thật ở mức khối mềm (không phải mô hình chính xác).
export const SHAPES = {
  'voc-mong-trang': { k: 'primate', c: [0x1a1a1e, 0x2a2a30, 0xf2f2ee], rump: 1 },
  'voc-cha-va-chan-nau': { k: 'primate', c: [0x8b8e93, 0xdad4c6, 0xb5452a], legs: 1 },
  'voc-cha-va-chan-xam': { k: 'primate', c: [0x7b7e84, 0xe6e2d8, 0xe6e2d8] },
  'vuon-den-ma-trang': { k: 'primate', c: [0x141417, 0x1b1b1e, 0xf1f1ee], cheek: 1, arms: 1 },
  'cu-li-nho': { k: 'loris', c: [0xb8946a, 0xe6d2b0, 0x3a2418] },
  'cu-li-lon': { k: 'loris', c: [0xa8845c, 0xdcc9a5, 0x3a2418] },
  'luoi-ba-ngon': { k: 'loris', c: [0x8b7d62, 0xd4c7a5, 0x4a4030], sloth: 1 },
  'sao-la': { k: 'ungulate', c: [0x7a3b22, 0xc9a889, 0x2b2420], horns: 1 },
  'okapi': { k: 'ungulate', c: [0x4a2a1c, 0xe8dcc8, 0x1c1410], stripes: 1 },
  'tuan-loc': { k: 'ungulate', c: [0x6a5a4c, 0xd9d2c4, 0xd9d2c4], antlers: 1 },
  'bao-gam': { k: 'feline', c: [0xc9a36a, 0xe8d8b8, 0x2a2018], spots: 1 },
  'te-te-java': { k: 'pangolin', c: [0x8a7458, 0xb9a581, 0x6a5a40] },
  'hong-hoang': { k: 'hornbill', c: [0x1c1c20, 0xf2f0e8, 0xf0b323] },
  'ga-loi-trang': { k: 'ground-bird', c: [0xf4f4f0, 0x1a1a1f, 0xd23a2a] },
  'cong-xanh': { k: 'ground-bird', c: [0x1c8a6a, 0x2650a8, 0xd9b14a], train: 1 },
  'cu-lon': { k: 'owl', c: [0xd9b97a, 0xf7f2e8, 0x5a4630] },
  'khuou-mao-trang': { k: 'bird', c: [0x8a6a4a, 0xf2eee8, 0xf2eee8], crest: 1 },
  'chao-mao': { k: 'bird', c: [0x6b5a4a, 0xf4f0e8, 0xd23a2a], crest: 1 },
  'yeng': { k: 'bird', c: [0x15151a, 0x1c1c22, 0xf0b323] },
  'vet-amazon': { k: 'parrot', c: [0x2ea04a, 0xf0d040, 0xd23a2a] },
  'dai-bang-den': { k: 'eagle', c: [0x2b2420, 0x6a5a48, 0xf0c040] },
  'dai-bang-harpy': { k: 'eagle', c: [0x6a6e74, 0xf1f1ee, 0xf0c040], crest: 1 },
  'dai-bang-vuong-mien': { k: 'eagle', c: [0x3a2c24, 0xe6d8c0, 0xf0c040], crest: 1 },
  'dai-bang-dau-trang': { k: 'eagle', c: [0x3a2a1c, 0xf5f5f2, 0xf0c040], white: 1 },
  'ran-luc-xanh': { k: 'snake', c: [0x4fb04a, 0xd9e8a0, 0xd23a2a] },
  'ho-mang-chua': { k: 'snake', c: [0x5a5a3a, 0xd8d0a0, 0x2a2a1c], hood: 1 },
  'ech-cay-mep-trang': { k: 'frog', c: [0x9a8a5a, 0xe8e1c4, 0x1c1c1c] },
  'de-men': { k: 'frog', c: [0x4a3320, 0x6a4a30, 0x1c1c1c], cricket: 1 },
  'dom-dom': { k: 'firefly', c: [0x1c1c20, 0xd9ff5a, 0xd9ff5a] }
};
export const DEFAULT_SHAPE = { k: 'ungulate', c: [0x7a6a58, 0xcabda8, 0x2a2018] };

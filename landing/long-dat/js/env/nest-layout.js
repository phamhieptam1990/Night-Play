// Bố cục minh hoạ của các tổ (vị trí ngang từng buồng, đường hầm, gò mối); độ sâu buồng lấy từ species.nest.rooms.
// bố cục minh hoạ: x của từng buồng, đường hầm [[x, độ sâu m]], buồng phụ [x, độ sâu, bán kính], gò mối, màu buồng đặc biệt
export const LAYOUT = {
  'kien-cat-la': {
    x: { cua: 0, nam: -2.2, rac: 2.4 },
    tun: [
      [
        [0, 0],
        [0, 0.7],
        [-2.2, 1.5]
      ],
      [
        [0, 0.7],
        [1.1, 1.9],
        [2.4, 3]
      ],
      [
        [-2.2, 1.5],
        [-4, 1.1]
      ],
      [
        [-2.2, 1.5],
        [-1.6, 2.6]
      ],
      [
        [2.4, 3],
        [4, 2.4]
      ]
    ],
    extra: [
      [-4, 1.1, 0.7],
      [-1.6, 2.6, 0.7],
      [4, 2.4, 0.65],
      [3.4, 1.3, 0.55]
    ],
    kind: { nam: 'fungus', rac: 'refuse' },
    ants: '#f0b26a'
  },
  'moi-macrotermes': {
    x: { ong: 2.1, nam: -2.3, vua: 0 },
    mound: true,
    tun: [
      [
        [2.1, 0.5],
        [1.2, 1],
        [0, 1.5]
      ],
      [
        [-2.3, 1],
        [-1.2, 1.2],
        [0, 1.5]
      ],
      [
        [-2.3, 1],
        [-3.8, 0.6]
      ],
      [
        [2.1, 0.5],
        [3.6, 0.9]
      ]
    ],
    extra: [
      [-3.8, 0.6, 0.55],
      [3.6, 0.9, 0.55]
    ],
    kind: { nam: 'fungus', vua: 'royal', ong: 'vent' },
    ants: '#f7ecd2'
  },
  'cho-dong-co': {
    x: { go: 0, canh: -2.4, con: 2.2 },
    crater: true,
    tun: [
      [
        [0, 0],
        [0, 1],
        [-2.4, 1]
      ],
      [
        [0, 1],
        [0, 1.8],
        [2.2, 2.5]
      ],
      [
        [-2.4, 1],
        [-3.6, 1.6]
      ]
    ],
    extra: [
      [-3.6, 1.6, 0.6],
      [3.6, 1.1, 0.55]
    ],
    kind: { con: 'nursery' }
  },
  'lung-chau-au': {
    x: { cua: -3.4, ham: -0.8, ngu: 2.4 },
    entr2: 3.9,
    tun: [
      [
        [-3.4, 0],
        [-3.4, 0.5],
        [-0.8, 1]
      ],
      [
        [-0.8, 1],
        [0.8, 1.5],
        [2.4, 2]
      ],
      [
        [3.9, 0],
        [3.9, 0.7],
        [2.4, 2]
      ],
      [
        [-0.8, 1],
        [-1.8, 1.8]
      ]
    ],
    extra: [[-1.8, 1.8, 0.6]],
    kind: { ngu: 'nursery' }
  }
};
export const ROOM_RX = 1.5,
  ROOM_RY = 0.82;

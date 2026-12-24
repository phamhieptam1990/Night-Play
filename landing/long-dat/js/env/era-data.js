// Thông số 3 cảnh "Dựng lại". size = cạnh dài nhất trong cảnh (đơn vị), giữ tỉ lệ tương đối theo chiều dài thật của loài.
export const ERAS = {
  ice: {
    label: { vi: 'Kỷ Băng hà', en: 'Ice Age' },
    sky: [[0, '#41618c'], [0.4, '#9db8d4'], [0.56, '#f1d7bd'], [1, '#e9eef5']],
    fog: 0xc9d4e2, dens: 0.014, hemi: [0xcfe0ff, 0x8a7a6a, 1.5], sun: [0xffd9a8, 2.6, [-8, 6, 5]],
    ground: [0xdfe6ee, 0x8f8462], rock: 0x9aa0a8, bumps: 1.6,
    ridges: [[-62, 12, 0x6d83a4, 0xf4f7fc], [-52, 6, 0x8fa3bd, 0xf4f7fc]],
    cast: [
      { species: 'voi-ma-mut', file: 'song-mammoth', forward: '+x', clip: /Walk/, speed: 0.7, size: 6, back: [-9, 0, -14] },
      { species: 'ho-rang-kiem', file: 'song-smilodon', forward: '-z', clip: /Trot/, speed: 0.45, size: 2.4, back: [6, 0, -7] }
    ]
  },
  cret: {
    label: { vi: 'Rừng kỷ Phấn Trắng', en: 'Cretaceous forest' },
    sky: [[0, '#5a7fa8'], [0.4, '#c9c9a4'], [0.57, '#f3c98a'], [1, '#d9b680']],
    fog: 0xbfae84, dens: 0.016, hemi: [0xfff0d0, 0x3a4a20, 1.5], sun: [0xffcf8a, 2.8, [7, 7, 5]],
    ground: [0x6a5432, 0x4f6a2c], rock: 0x8a7a60, bumps: 1.4,
    ridges: [[-64, 11, 0x8a9a8a], [-54, 6, 0x6f805c]],
    cast: [
      { species: 'khung-long-bao-chua', file: 'song-rex', forward: '+z', size: 7, shift: -0.9, back: [-10, 0, -15] },
      { species: 'tam-giac-ba-sung', file: 'song-trice', forward: '+z', size: 5.6, back: [8, 0, -11] }
    ]
  },
  sea: {
    label: { vi: 'Biển kỷ Devon', en: 'Devonian sea' },
    sky: [[0, '#8fe0d8'], [0.35, '#1f8a90'], [0.6, '#0b4a5a'], [1, '#06303c']],
    fog: 0x0e5560, dens: 0.034, hemi: [0xbff8ee, 0x1a3a30, 1.8], sun: [0xd8fff2, 2.2, [-3, 10, 4]],
    ground: [0x9a8a62, 0x55684a], rock: 0x6a8078, bumps: 2, swim: true,
    cast: [{ species: 'ca-ham-sat', file: 'song-dunk', forward: '+z', size: 4.1, y: 1.9, shift: -1.1, back: [0, 0, 0] }]
  }
};

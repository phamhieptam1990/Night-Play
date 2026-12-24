// Thông số 3 cảnh "Dựng lại". size = cạnh dài nhất trong cảnh (đơn vị), giữ tỉ lệ tương đối theo chiều dài thật của loài.
// sunAt = chỗ mặt trời trên nền trời (u, v), mist = [z, y, cao, độ mờ], hills = [z, cao, màu, màu đỉnh]
export const ERAS = {
  ice: {
    label: { vi: 'Kỷ Băng hà', en: 'Ice Age' },
    sky: [[0, '#2f4d7c'], [0.34, '#7f9cc4'], [0.5, '#f0cfae'], [0.62, '#dfe6f0']], sunAt: [0.2, 0.4], sunColor: '255,222,168', clouds: '255,236,218',
    fog: 0xbfcbdd, dens: 0.017, hemi: [0xbcd4ff, 0x6e625a, 1.15], sun: [0xffd09a, 3.4, [-10, 6, 1]], rim: [0xa8c8ff, 1.1],
    ground: [0xf4f8ff, 0x8a7a5a], bumps: 1.8, rock: 0x8b929c,
    hills: [[-74, 19, 0x536b92, 0xf6f9ff], [-52, 9, 0x6c80a0, 0xeef3fb]],
    mist: [[-9, 0.4, 2.6, 0.3], [-20, 1.2, 4.5, 0.55], [-38, 2.6, 8, 0.7]], mistColor: 0xe6edf8, ray: [0xffdcae, 0.07],
    cast: [
      { species: 'voi-ma-mut', file: 'song-mammoth', forward: '+x', clip: /Walk/, speed: 0.7, size: 6, back: [-9, 0, -14] },
      { species: 'ho-rang-kiem', file: 'song-smilodon', forward: '-z', clip: /Trot/, speed: 0.45, size: 2.4, back: [6, 0, -7] }
    ]
  },
  cret: {
    label: { vi: 'Rừng kỷ Phấn Trắng', en: 'Cretaceous forest' },
    sky: [[0, '#416a94'], [0.36, '#a9bda6'], [0.52, '#f6c67e'], [0.64, '#c99a62']], sunAt: [0.76, 0.34], sunColor: '255,206,128', clouds: '255,226,180',
    fog: 0x9c9c74, dens: 0.019, hemi: [0xffe6bc, 0x26301a, 0.95], sun: [0xffc276, 3.8, [9, 7, 2]], rim: [0xffdca0, 1.3],
    ground: [0x9a7450, 0x4a3522], bumps: 1.4, rock: 0x84745c,
    hills: [[-76, 17, 0x5c7468], [-56, 9, 0x4a6046]],
    mist: [[-10, 0.1, 1.8, 0.22], [-22, 1.0, 3.8, 0.42], [-40, 2.8, 8, 0.6]], mistColor: 0xe8d6a4, ray: [0xffcf86, 0.11],
    cast: [
      { species: 'khung-long-bao-chua', file: 'song-rex', forward: '+z', size: 7, shift: -0.9, back: [-10, 0, -15] },
      { species: 'tam-giac-ba-sung', file: 'song-trice', forward: '+z', size: 5.6, back: [8, 0, -11] }
    ]
  },
  sea: {
    label: { vi: 'Biển kỷ Devon', en: 'Devonian sea' },
    sky: [[0, '#b4f2e4'], [0.22, '#3bb0ac'], [0.52, '#0d5a68'], [1, '#052a34']], sunAt: [0.4, -0.06], sunColor: '214,255,238', clouds: null,
    fog: 0x0d5560, dens: 0.042, hemi: [0x9ff0e4, 0x1c2c20, 1.25], sun: [0xd4fff0, 2.9, [-4, 11, 3]], rim: [0x6fe0ff, 1.0],
    ground: [0xc8b488, 0x6c7656], bumps: 1.9, rock: 0x6c8478, swim: true,
    hills: [[-44, 10, 0x1d5058], [-28, 4.5, 0x2c5c54]],
    mist: [[-12, 1, 4, 0.2], [-24, 2.5, 7, 0.4]], mistColor: 0x2f8a8c, ray: [0x9ff5da, 0.13],
    cast: [{ species: 'ca-ham-sat', file: 'song-dunk', forward: '+z', size: 4.1, y: 1.9, shift: -1.1, back: [3.5, -0.3, -10] }]
  }
};

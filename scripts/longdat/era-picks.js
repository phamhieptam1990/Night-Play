// Mô hình sống cho cảnh Dựng lại + dơi (đều CC BY, đọc lại giấy phép khi dựng). clips = hoạt ảnh giữ lại, fwd = hướng mũi.
module.exports = [
  { key: 'mammoth', speciesId: 'voi-ma-mut', uid: '5e0a1d6bb8a74c0f906bafa34cffa0c5', tris: 12000, fwd: '+x', clips: /^(IDLE|Walk)$/ },
  { key: 'smilodon', speciesId: 'ho-rang-kiem', uid: '2610092060b24576a85e6cfaa558dd39', tris: 9000, fwd: '-z', clips: /^(Trot|Layout)$/ },
  { key: 'rex', speciesId: 'khung-long-bao-chua', uid: '6465a297fa784598adc49f6e0042d449', tris: 16000, fwd: '+z' },
  { key: 'trice', speciesId: 'tam-giac-ba-sung', uid: '87527079bad44917ab1b98a456b46c7e', tris: 12000, fwd: '+z' },
  { key: 'dunk', speciesId: 'ca-ham-sat', uid: '739986a8369a49a0a789a6f95a459562', tris: 14000, fwd: '+z' },
  { key: 'bat1', speciesId: 'doi-qua-hang', uid: '8884c0ec25614dfb8838e13e052de425', tris: 9000, fwd: '+z', clips: /Flap/,
    note: { vi: 'Mô hình minh hoạ: dơi ăn quả (loài gần).', en: 'Illustrative model: a fruit bat (related species).' } }
];

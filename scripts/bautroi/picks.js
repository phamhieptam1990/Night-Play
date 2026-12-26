// Mô hình Sketchfab chọn cho Khám Phá Bầu Trời (giấy phép kiểm bằng API khi tải). Cấu trúc như scripts/rungxanh/picks.js, thêm sci (tên khoa học).
// id = speciesId dự kiến (kebab không dấu), len = chiều dài/sải thật (m), fwd = hướng mũi (xác nhận bằng ảnh nhìn từ trên xuống), uid = bản dùng, alt = dự phòng.
module.exports = [
  { id: 'dai-bang-dau-trang', sci: 'Haliaeetus leucocephalus', len: 0.9, fwd: '+z', uid: '8874cfcf83a54575ba8068376f8a63a8', alt: '31c6a60a650745faa173ce488a542b58' },
  { id: 'dieu-hau-duoi-do', sci: 'Buteo jamaicensis', len: 0.55, fwd: '+z', uid: '4abcab5af9044a939fb5a55bff9e5000' },
  { id: 'cat-lon', sci: 'Falco peregrinus', len: 0.45, fwd: '+z', note: 'Tư thế bay, không animation.', uid: '9edec05e5117454eb74373a6dfdc30e9', alt: '49cb0ef2fa2847b0aca92ab6deecf919' },
  { id: 'ngong-dau-soc', sci: 'Anser indicus', len: 0.75, fwd: '+z', note: 'Mô hình minh hoạ: ngỗng Canada (họ hàng ngỗng đầu sọc).', uid: '25fbbb9e607a4bccb05ae05c08fd0039', alt: 'd32e8f0c49a04dccbfdeb3593649197d' },
  { id: 'mong-bien', sci: 'Larus delawarensis', len: 0.5, fwd: '-z', note: 'Mô hình minh hoạ: mòng biển.', uid: 'fba809cd4766411bb8c4236e9da606bc', alt: '07dde3ea7d9048588d3c4edfd37ac20d' },
  { id: 'chim-se', sci: 'Melospiza melodia', len: 0.17, fwd: '+z', note: 'Mô hình minh hoạ: sẻ hót (họ hàng chim sẻ).', uid: '1617172435ed42cbbf2d410450398f85', alt: 'bb7cbf097231481788b06a2a062e32b0' },
  { id: 'chim-ruoi', sci: 'Trochilidae', len: 0.1, fwd: '-z', uid: 'd9b448ac1025485e843d54bebf35390a', alt: '102884713a2742ce829e368d2a790c45' },
  { id: 'doi-qua', sci: 'Pteropus', len: 0.9, fwd: '+z', uid: '8884c0ec25614dfb8838e13e052de425', alt: '8dedb13c18ea4d57b92c15c9feea44ae' },
  { id: 'doi-muoi', sci: 'Microchiroptera', len: 0.25, fwd: '+z', note: 'Mô hình minh hoạ: dơi nâu.', uid: '8719886cf8f645ca9d53d766976baf9c', alt: '28af38de4d2c401d809148c7f63a73f9' },
  { id: 'buom-vua', sci: 'Danaus plexippus', len: 0.1, fwd: '+z', uid: '9682aebc9f93491b9cf1d0b2f021a87f', alt: 'ed0a10f2aa4b41bb9b7a1bcb82cb369b' },
  { id: 'chuon-chuon', sci: 'Anax parthenope', len: 0.09, fwd: '-x', note: 'Tư thế bay, không animation.', uid: 'dfb6e8479b9245739a66e8d1b413969d' },
  { id: 'ong-mat', sci: 'Apis mellifera', len: 0.015, fwd: '+z', uid: 'd4683f98637745f1a989bb013215c8de', alt: 'd409a29997d34f6b82f2f1c2086ee4aa' },
];

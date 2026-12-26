// Mô hình Sketchfab chọn cho Khám Phá Lòng Đất (giấy phép đọc lại bằng API khi tải; chỉ CC0/CC BY/CC BY-SA).
// id = species id, len = chiều dài thật (m, từ species.size.len_m), fwd = hướng mũi, uid = bản dùng, alt = dự phòng, near = loài gần (ghi note), note = ghi chú riêng.
// giun-dat-lumbricus, tho-chau-au và các loài đợt B2: dựng bằng scripts/rungxanh/derive/picks-b2.js
module.exports = [
  { id: 'kien-cat-la', tris: 16000, sci: 'Atta cephalotes', len: 0.012, fwd: '+z', uid: 'a80a79d093ab4a0aa9a9530848b5b915', near: { vi: 'kiến Atta vollenweideri (chúa)', en: 'Atta vollenweideri queen' } },
  { id: 'cho-dong-co', sci: 'Cynomys ludovicianus', len: 0.35, fwd: '+z', uid: 'c90abcee4a96448b86015a6a6808075e', note: { vi: 'Hộp sọ thật (bản quét), không phải con vật nguyên vẹn.', en: 'Real skull (scan), not the whole animal.' } },
  { id: 'lung-chau-au', tris: 16000, sci: 'Meles meles', len: 0.8, fwd: '+z', uid: 'dbd716aed8e24091a32c171fd7a17cf7', alt: '6fe4deb37a7f433f9f58ca17027fe67b', cutBase: [0.2, 0.27] },
  { id: 'lung-lon', tris: 16000, sci: 'Arctonyx collaris', len: 0.7, fwd: '+z', uid: 'dbd716aed8e24091a32c171fd7a17cf7', cutBase: [0.2, 0.27], near: { vi: 'lửng châu Âu (Meles meles)', en: 'European badger (Meles meles)' } },
  { id: 'te-te-java', sci: 'Manis javanica', len: 0.6, fwd: '+z', uid: '93180e3e6e704212b670ae5b691321e7', near: { vi: 'tê tê', en: 'pangolin' } },
  { id: 'chuot-dong', tris: 16000, sci: 'Rattus argentiventer', len: 0.2, fwd: '+z', uid: '3db3acb4140d4de8bd62a171212bad9c', near: { vi: 'chuột đen (Rattus rattus)', en: 'black rat (Rattus rattus)' } },
  { id: 've-sau-17', sci: 'Magicicada septendecim', len: 0.03, fwd: '+z', uid: '262ce3759dcb40d284ae2c6e9d63c77c', alt: '24635f4d839c4c4ea87263b18d939c7f' },
  { id: 'doi-qua-hang', sci: 'Rousettus leschenaultii', len: 0.15, fwd: '+z', uid: '587896ef123745898d11922711d25c48', alt: '8f60a0496b8943699c6c94b194572f38', note: { vi: 'Mô hình minh hoạ (loài gần): hộp sọ dơi quả đầu búa (bản quét).', en: 'Illustrative model (related species): hammer-headed fruit bat skull (scan).' } },
  { id: 'ca-hang-nam', tris: 16000, sci: 'Typhlichthys subterraneus', len: 0.07, fwd: '+z', uid: 'e18b9f67bb0c4d2fbc3ba31f0f124d3d', alt: '94cbef65e3c94f0082772a58e62beddd', near: { vi: 'cá mù hang Satan eurystomus', en: 'widemouth blindcat (Satan eurystomus)' } },
  { id: 'khung-long-bao-chua', sci: 'Tyrannosaurus rex', len: 12, fwd: '+z', uid: '77e21c4e5d65468bbe11780ae0557b95', alt: 'cf48487de55d454b8adc92dce2840a0d' },
  { id: 'tam-giac-ba-sung', sci: 'Triceratops horridus', len: 8, fwd: '+z', rotZ: 90, uid: 'e9c507f179ed4455aac3b208c9e6c973', alt: '06cb55f941d94dc8b95ac46f92d89e7c' },
  { id: 'khung-long-lung-kiem', sci: 'Stegosaurus stenops', len: 8, fwd: '+z', uid: '795e5ee9eb8845259ac6a04a63c7e23f', alt: '81753a59a74145d59f99ee304f9f34e4', note: { vi: 'Bộ xương dựng lại bằng 3D (không phải bản quét hoá thạch).', en: 'A 3D-built skeleton reconstruction (not a fossil scan).' } },
  { id: 'archaeopteryx', sci: 'Archaeopteryx lithographica', len: 0.5, fwd: '+z', uid: 'eea4d66eaad34adb80969d9939835d05', alt: 'fecbea8e5cb94e268be50a7049909a0b', note: { vi: 'Bản quét bản đúc phiến đá hoá thạch (Đại học Dundee).', en: 'Scan of a cast of the fossil slab (University of Dundee).' } },
  { id: 'voi-ma-mut', sci: 'Mammuthus primigenius', len: 5, fwd: '+z', uid: '229976b3db4646b39c44e57a7e3d8744', alt: 'dc9d976a0a0749bca39857ccc9cbbf5d' },
  { id: 'ho-rang-kiem', sci: 'Smilodon fatalis', len: 2, fwd: '+z', uid: 'cbcf89e1310048e9b79c7f67f7b8b525', alt: '31366c27f22447fd869db6e0e98d2336' },
  { id: 'ca-ham-sat', sci: 'Dunkleosteus terrelli', len: 6, fwd: '+z', uid: '67481ecabaec4575a640404f993d4f1c', alt: '739986a8369a49a0a789a6f95a459562' },
  { id: 'tiktaalik', sci: 'Tiktaalik roseae', len: 2, fwd: '+z', uid: 'ebe12850825548cb8be50c5f6638cbf0', alt: 'e75aeb2880544a5b9114b7f6fee24715' },
  { id: 'bo-ba-thuy', sci: 'Trilobita', len: 0.05, fwd: '+z', uid: '03f611a973144635b4a9019afe7393f0' },
  { id: 'vuon-khong-lo', sci: 'Gigantopithecus blacki', len: 3, fwd: '+z', uid: '63a96dc570ef45209ece3b47b3713d64', alt: '97fa35aca538479eb96d9fecebd3e4be', note: { vi: 'Hình phục dựng theo nghệ sĩ (chỉ tìm được răng và hàm hoá thạch).', en: 'Artist reconstruction (only teeth and jaws are known as fossils).' } },
];

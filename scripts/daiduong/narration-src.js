// Nguồn lời kể Khám Phá Đại Dương: chữ đã chốt nằm ở narration-loi.json ({id: {vi: [đoạn…], en: [đoạn…]}}, đúng theo data/species.json + zones.json).
// Chạy `node scripts/daiduong/build-narration.js`. Mỗi mục xuất ra: [id, vi, en]; mảng đoạn giữ nguyên để giọng nghỉ đúng chỗ. kid-* = bản "bé".
const loi = Object.entries(require('./narration-loi.json')).map(([id, v]) => [id, v.vi, v.en]);
exports.MAIN = loi.filter((a) => !a[0].startsWith('kid-'));
exports.KID = loi.filter((a) => a[0].startsWith('kid-'));

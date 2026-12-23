// Cấu hình trang cho lõi quay Học Vui: phục vụ app THẬT ngay trong Chrome bằng chặn request (scripts/video/real/host.js: /landing trước, rồi gốc repo; /api trả rỗng, mạng ngoài chặn)
// nên không cần server riêng. Tiến độ của bé là DỮ LIỆU MẪU (real/seed.js, lớp 3) để màn theo dõi trông như bé đã học vài tuần; không có mặt/tên trẻ em.
const { serve } = require('../../real/host.js'), seed = require('../../real/seed.js');
// Mở khoá mẫu: 3/4 chủ đề Tiếng Việt (chuồng Vườn Thú) và Tiếng Anh (quầy Khu Chợ) của lớp 3 đã học, để cảnh có thú/quầy mở (chỉ ghi dữ liệu mẫu, không sửa app).
const lp = () => { const o = {}; ['VI', 'EN'].forEach((p) => { const t = {}; [1, 2, 3].forEach((i) => { t[p + '-G3-0' + i] = { l: Date.now() - i * 864e5, t: 1, b: 4, u: Date.now() }; }); o['learn:pf:1:lp:3:' + (p === 'VI' ? 'tviet' : 'tanh')] = JSON.stringify(t); }); return o; };
const LS = () => Object.assign({}, seed(3), lp(), { 'learn:subj': 'toan', lang: 'vi', 'learn:grade': '3' });
const SEED = () => { let a = 20261223; Math.random = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };   // câu hỏi quay lại ra y hệt
module.exports = {
  url: (sc) => 'http://localhost' + sc.path,
  prepare: async (pg) => { await serve(pg); await pg.evaluateOnNewDocument(() => { try { sessionStorage.setItem('learn:pg', String(Date.now())); } catch (e) {} }); await pg.evaluateOnNewDocument(SEED); },   // learn:pg: bỏ cổng phép tính của trang phụ huynh
  storage: () => LS(),
  hide: '*{cursor:none!important}',
};

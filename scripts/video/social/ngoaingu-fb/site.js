// Cấu hình trang Ngoại Ngữ cho lõi quay: app THẬT chạy trong Chrome bằng chặn request (scripts/video/real/host.js: /landing trước, rồi gốc repo; /api trả rỗng, mạng ngoài chặn) nên không cần server riêng và font/CSS tải đúng.
// Giao diện khung điện thoại, chế độ tối (neon), tiếng Việt, linh vật cố định Sunny (cafe-order); Math.random có hạt giống nên mỗi lần quay ra y hệt.
const { serve } = require('../../real/host.js');
const ST = { theme: 'dark', lang: 'vi', 'ng-rp-age': 'teen', 'ng-rp-persona': 'cafe-order' };
// xoá sạch bộ nhớ của lần quay trước (app nhớ tình huống/linh vật đã dùng) rồi ghi lại đúng khoá cần: mọi lần quay ra y hệt
const FRESH = (st) => { try { localStorage.clear(); sessionStorage.clear(); Object.keys(st).forEach((k) => localStorage.setItem(k, st[k])); } catch (e) {} };
const SEED = () => { let a = 20261223; Math.random = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
module.exports = { url: (sc) => 'http://localhost/ngoaingu/' + (sc.path || ''), hide: '*{cursor:none!important}',
  prepare: async (pg) => { await serve(pg); await pg.evaluateOnNewDocument(SEED); await pg.evaluateOnNewDocument(FRESH, ST); },
  storage: () => ST };

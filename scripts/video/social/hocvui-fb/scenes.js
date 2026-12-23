// Các cảnh quay của video Học Vui: mỗi cảnh = đường dẫn app thật + script thao tác (script(d), d = trình điều khiển trailer/record.js, thời gian thực, có ngón tay chạm).
// vw: bề ngang CSS của khung quay (9:16 = 390 như iPhone, 4:5 = 520 để không bị lùn); ngoài ra mọi thứ là giao diện thật.
const VW = (w, h) => (w / h > 1.5 ? 844 : w / h > 0.7 ? 470 : 390), INS = (w, h) => (w / h > 1.5 ? 0 : w / h > 0.7 ? 0.27 : 0.25);   // chừa dải chữ phía trên
const GATE = '.psg-s,#sgOff,.sgs';   // cổng bật loa: bấm "Không nghe" để quay im lặng
const sc = (o) => Object.assign({ vw: VW, inset: INS, boot: 1800, dpr: 2 }, o);
// trò chơi hỏi đáp: đưa câu chọn đáp án lên đầu; câu 1 chạm sai để thấy linh vật gợi ý (nếu wrong), rồi chạm đúng
const quiz = (n, wrong) => async (d) => {
  await d.click(GATE); await d.w(500);
  await d.eval(() => { const k = (b) => (/^(mc|pic)$/.test(b.kind || 'mc') ? 0 : 1); bank.sort((a, b) => k(a) - k(b)); cur = 0; showQ(); }); await d.w(1100);
  for (let q = 0; q < n; q++) {
    const info = await d.eval(() => { const b = bank[cur]; return b.o ? { ok: b.o.find((x) => x.ok).v, bad: b.o.filter((x) => !x.ok).map((x) => x.v) } : null; }); if (!info) break;
    const pick = async (t) => d.tap(await d.text(String(t), '.ab', true));
    if (q === 0 && wrong) { await pick(info.bad[0]); await d.w(1300); }
    await pick(info.ok); await d.w(1250);
  }
};
module.exports = [
  sc({ id: 'hook', path: '/hoc/', dur: 5, script: async (d) => { await d.w(500); await d.scroll(430, 2300); await d.w(300); await d.scroll(780, 1700); } }),
  sc({ id: 'subj', path: '/learn/lop/index.html?grade=3&subj=toan', dur: 4.4, script: async (d) => {
    await d.w(500); await d.tap(await d.text('Tiếng Việt', 'button', true)); await d.w(700); await d.tap(await d.text('Tiếng Anh', 'button', true)); await d.w(900); } }),
  sc({ id: 'game', path: '/learn/index.html?grade=3&subj=toan&topic=g3_numbers_100000', dur: 7, script: quiz(2, true) }),
  sc({ id: 'story', path: '/learn/story/index.html?grade=3&subj=toan', dur: 6, script: async (d) => {
    await d.click(GATE); await d.w(1500); await d.tap(await d.text('Thư viện', '.nb')); await d.w(1600); await d.tap(await d.text('Khởi hành', '.pb')); await d.w(1500); } }),
  sc({ id: 'zoo', path: '/learn/vuon-thu/index.html?lang=vi', dur: 4, script: async (d) => { await d.click(GATE); await d.w(800); await d.scroll(520, 2800); } }),
  sc({ id: 'market', path: '/learn/khu-cho/index.html?lang=vi', dur: 3.2, script: async (d) => { await d.click(GATE); await d.w(800); await d.scroll(300, 1800); } }),
  sc({ id: 'parent', path: '/learn/parent/index.html?lang=vi', dur: 5, script: async (d) => { await d.w(700); await d.scroll(430, 2000); await d.w(500); await d.scroll(760, 1500); } }),
];
// Cảnh điện thoại: app thật 390x844 DPR3 trong khung iPhone; ngón tay vẽ ngay trong trang (nên ngón của lõi bị đẩy ra ngoài khung hình bằng fx/fy)
module.exports.phone = { id: 'phone', path: '/learn/index.html?grade=2&subj=tanh&topic=vocab_things', dur: 5.2, mobile: true, inset: 0, boot: 1800, fx: '-3000', fy: '-3000', vw: 0,
  script: async (d) => { await d.click(GATE); await d.w(500);
    await d.eval(() => { const k = (b) => (/^(mc|pic)$/.test(b.kind || 'mc') ? 0 : 1); bank.sort((a, b) => k(a) - k(b)); cur = 0; showQ(); }); await d.w(1100);
    const ok = await d.eval(() => { const b = bank[cur]; return b.o ? b.o.find((x) => x.ok).v : null; });
    if (ok) { await d.tap(await d.text(String(ok), '.ab', true)); } await d.w(2200); } };

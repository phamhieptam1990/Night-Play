// Các cảnh quay của video Học Vui Ngoại Ngữ: giao diện app THẬT ở khung điện thoại (390 rộng cho 9:16, 440 cho 4:5), chế độ tối. setup chạy 1 lần (bấm như người dùng), fn chạy TRONG trang mỗi khung (u 0..1).
// Không dùng máy chủ API (404 -> app tự chạy chế độ cơ bản); không giả dữ liệu.
const VW = (w, h) => (h > w * 1.5 ? 390 : 440), M = { mobile: true, vw: VW };
const Z = { mobile: true, vw: (w, h) => (h > w * 1.5 ? 310 : 350) };   // phóng to: thẻ chính chiếm nửa trên khung, nửa dưới dành cho chữ
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const click = (pg, sel, i = 0) => pg.evaluate((s, k) => { const e = document.querySelectorAll(s)[k]; if (e) e.click(); }, sel, i);
// cuộn bộ cuộn chính của trang theo u: tìm phần tử cuộn được lớn nhất
const SCROLL = (maxPx, from = 0) => `const S=window.__sc||(window.__sc=[document.scrollingElement,...document.querySelectorAll("*")].filter(e=>e.scrollHeight>e.clientHeight+40&&e.clientHeight>300).sort((a,b)=>b.clientHeight-a.clientHeight)[0]);if(S)S.scrollTop=${from}+${maxPx}*u*u*(3-2*u);`;
const AGE = async (pg) => { await click(pg, '.rp-wl-age', 1); await wait(1200); };
const LEVEL = (lang, re) => async (pg) => { await click(pg, `.vs-chip[lang="${lang}"]`); await wait(500); await click(pg, '.vp-pick'); await wait(700);
  await pg.evaluate((src) => { [...document.querySelectorAll('button')].find((e) => e.offsetParent && new RegExp(src).test(e.textContent)).click(); }, re); await wait(2500); };
// Vào hội thoại với Sunny; nếu tiêu đề không phải Sunny thì tải lại trang làm lại (tối đa 4 lần). Ẩn dòng báo "AI đang bận" (không có máy chủ AI khi quay).
const TALK = async (pg) => {
  for (let t = 0; t < 4; t++) {
    if (t) { await pg.reload({ waitUntil: 'load' }); await wait(9000); }
    await AGE(pg);
    for (let k = 0; k < 8; k++) { await click(pg, '.rp-pers[data-id="cafe-order"]'); await wait(500);
      if (await pg.evaluate(() => { const e = document.querySelector('.rp-pers[aria-checked="true"]'); return !!e && e.dataset.id === 'cafe-order'; })) break; }
    await wait(500); await click(pg, '.rp-wl-go'); await wait(4500);
    if (await pg.evaluate(() => /^\s*Sunny/.test(document.body.innerText))) break;
    console.log('  talk: không phải Sunny, thử lại', await pg.evaluate(() => localStorage.getItem('ng-rp-persona') + ' | ' + document.body.innerText.slice(0, 40).replace(/\n/g, '|')));
  }
  await pg.evaluate(() => { document.querySelectorAll('p,div,span').forEach((e) => { if (!e.children.length && /AI đang bận/.test(e.textContent)) e.style.visibility = 'hidden'; }); });
};
module.exports = [
  { id: 'talk', path: 'hoc-cung-ai/', ...M, dur: 4.6, boot: 9000, fn: '', setup: TALK },   // vào hội thoại với linh vật Sunny (chế độ cơ bản khi không có máy chủ AI)
  { id: 'hook', path: 'hoc-cung-ai/', ...M, dur: 4.6, boot: 9000,   // linh vật + nền neon của app, ẩn lựa chọn để chừa chỗ cho chữ
    css: '.rp-wl-ages,.rp-persona,.rp-wl-go,.rp-wl-box>*:not(.rp-wl-ring){visibility:hidden!important} .rp-wl-ring{transform:translateY(150px) scale(2.1)!important} .rp-back,.rp-wl-back{visibility:hidden!important}', setup: AGE,
    fn: 'const r=document.querySelector(".rp-wl-ring");if(r)r.style.transform="translateY(150px) scale("+(2.1+0.35*u)+")";' },
  { id: 'pers', path: 'hoc-cung-ai/', ...M, dur: 3.6, boot: 9000, css: '.rp-wl-ages{visibility:hidden!important}', setup: AGE,   // chọn bạn đồng hành: bấm lần lượt vài linh vật
    fn: 'const a=[1,3,5,7],k=a[Math.min(3,Math.floor(u*4))];if(window.__pi!==k){window.__pi=k;const e=document.querySelectorAll(".rp-pers")[k];if(e)e.click();}' },
  { id: 'dict', path: 'tu-vung/?q=beautiful', ...M, dur: 4.6, boot: 9000, fn: '' },   // tra từ: nghĩa, IPA, loa, ví dụ, từ tương ứng Nhật/Hàn
  { id: 'sit', path: 'tinh-huong/', ...Z, dur: 3.6, boot: 9000, fn: SCROLL(520) },
  { id: 'course', path: 'hoc/', ...Z, dur: 3.6, boot: 9000, fn: SCROLL(240, 340) },   // cuộn qua hàng thẻ cấp, vào danh sách chương
  { id: 'jlpt', path: 'tu-vung/?lang=ja', ...Z, dur: 3.6, boot: 9000, fn: SCROLL(260), setup: LEVEL('ja', 'Theo cấp JLPT') },
  { id: 'topik', path: 'tu-vung/?lang=ko', ...Z, dur: 2.8, boot: 9000, fn: SCROLL(200), setup: LEVEL('ko', 'Theo cấp TOPIK') },
];
// Cảnh điện thoại: giao diện app thật ở khung 390x844 DPR3 trong khung iPhone; ngón tay vuốt lên (fx/fy theo khung 390x844) khi danh sách chủ đề từ vựng cuộn.
module.exports.phone = { id: 'phone', path: 'tu-vung/', dur: 4.2, mobile: true, keepUi: true, boot: 9000, css: '*{cursor:none!important}', fx: '260-20*u', fy: '700-420*(0.5-0.5*cos(PI*u))',
  fn: SCROLL(520) };

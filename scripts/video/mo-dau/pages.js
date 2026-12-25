// Cấu hình từng trang: địa chỉ, cài đặt, CSS ẩn giao diện, chờ tải xong, lệnh mở màn, thẻ kết.
const END = 2.5;
const SIZE = { ngang: { width: 1280, height: 720, deviceScaleFactor: 1.5 }, doc: { width: 720, height: 1280, deviceScaleFactor: 1.5 } };
const COMMON = '*{cursor:none!important} #np-fb-btn{display:none!important}';
const VUTRU = {
  name: 'vu-tru', length: 29.4, staleFirst: true, // khung 0 còn hình cảnh cũ (chưa kịp vẽ đen)
  url: (s) => s + '/vu-tru/?nointro&q=ultra',
  storage: { 'vt-set': JSON.stringify({ lang: 'vi', sound: true, titles: true, quality: 'ultra' }), 'vt-voice': JSON.stringify({ auto: true, subs: true, sub2: false }),
    'vt-intro-seen': '1' },
  css: (o) => COMMON + `
    body *{visibility:hidden!important}
    #vt-stage,#vt-stage *,#vt-fx,.vt-ttl,.vt-ttl *,.vt-lb,#mo-end,#mo-end *{visibility:visible!important}
    .vt-vsub:not([hidden]),.vt-vsub:not([hidden]) *{visibility:visible!important;opacity:1!important}
    .vt-vsub{z-index:20!important;top:auto!important;bottom:${o === 'doc' ? '23%' : '7%'}!important;left:${o === 'doc' ? '64px' : '16px'}!important;
      right:${o === 'doc' ? '96px' : '16px'}!important}
    .vt-ttl-hero .vt-ttl-d{font-size:${o === 'doc' ? '25px' : '23px'}!important}
    ${o === 'doc' ? '.vt-ttl-hero .vt-ttl-n{font-size:45px!important;white-space:nowrap!important}' : ''}
    .vt-vsub span{font-size:${o === 'doc' ? '30px' : '26px'}!important;text-shadow:0 1px 3px #000,0 0 14px #000}`,
  ready: () => { const l = window.__vtLoad, e = document.getElementById('vt-load'); return !!window.__vt && l && l.d === l.n && e && e.classList.contains('vt-done'); },
  start: () => {
    const s = document.querySelector('.vt-vsub'); if (s) document.body.append(s); // phụ đề nằm trong lớp UI bị mờ lúc mở màn: đưa ra ngoài để thấy
    window.__vt.cine.intro.play({ replay: true });
  },
  clock: () => window.__vt.cine.intro.clock,
  frame: () => { const i = window.__vt.cine.intro; if (i.clock >= 29.3) i.seek(29.3); }, // giữ tư thế cuối (bỏ cú chuyển sang xem tự do làm tối màn 0,6 s)
  endAt: 29.5, total: 29.5 + END, cover: 28.2,
  card: { keepTitle: true, url: 'nightplay.vn/vu-tru' }, // tiêu đề phim giữ nguyên, dòng phụ đổi thành địa chỉ
};
const TITANIC = {
  name: 'titanic', length: 11.5, url: (s) => s + '/titanic/?nointro&q=high&lod=near',
  storage: { 'tt-set': JSON.stringify({ lang: 'vi', theme: 'dark', fs: 1, tod: 'night', audio: true, narr: true, ob: true, battery: false, reduceMotion: false }) },
  css: (o) => COMMON + `
    #tt-ui>:not(.tt-intro):not(.tt-ct),.tt-in-skip,.tt-in-bar,.tt-in-go,.tt-load,.tt-vh{visibility:hidden!important}
    html.tt-intro-on .tt-ct-card{top:${o === 'doc' ? '14%' : '8%'}!important}
    .tt-ct-n{font-size:3.4rem!important} .tt-ct-k{font-size:1.05rem!important} .tt-ct-s{font-size:1.2rem!important}`,
  ready: () => !!window.__ttIntro && document.documentElement.classList.contains('tt-ready') && !document.querySelector('.tt-load:not(.tt-load-done)'),
  start: () => { window.dispatchEvent(new Event('pointerdown')); window.__ttIntro.play(); },
  clock: () => window.__ttIntro.clock,
  frame: () => { const i = window.__ttIntro; if (i.isRunning() && i.clock >= 11.44) i.freeze(11.45); }, // đứng máy ở tư thế cuối, biển vẫn động cho thẻ kết
  endAt: 11.5, total: 11.5 + END, cover: 6.4,
  card: { title: 'Khám Phá Titanic', url: 'nightplay.vn/titanic', hide: '.tt-ct',
    titleCss: 'font-family:Georgia,"Times New Roman",ui-serif,serif;font-weight:400;letter-spacing:.12em;text-indent:.12em;text-transform:uppercase',
    urlCss: 'font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text",system-ui,sans-serif;font-weight:500;letter-spacing:.06em;color:#e8ecf8' },
};
module.exports = { PAGES: { vutru: VUTRU, titanic: TITANIC }, SIZE, END };

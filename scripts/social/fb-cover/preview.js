// Ảnh xem thử: dải cắt trên máy tính (có vòng ảnh đại diện) và bản điện thoại rộng 390 px.
const fs = require('fs');

module.exports = async function preview(page, coverJpg, out, low) {
  // Khổ thấp: máy tính còn 1640x624 (820x312), điện thoại còn 1280x720 ở giữa thu về 390.
  const src = 'data:image/jpeg;base64,' + fs.readFileSync(coverJpg).toString('base64');
  await page.setViewport({ width: 900, height: 700, deviceScaleFactor: 2 });
  await page.setContent(`<!DOCTYPE html><style>
    body{margin:0;width:900px;height:700px;background:#f0f2f5;font:14px system-ui;color:#333}
    p{position:absolute;left:30px} .d{position:absolute;left:30px;top:44px;width:820px;height:312px;overflow:hidden}
    .d img{width:820px;margin-top:-${low ? 24 : 75}px} .a{position:absolute;left:54px;top:300px;width:132px;height:132px;border-radius:50%;
    background:#c9ccd4;border:4px solid #fff} .m{position:absolute;left:30px;top:466px;width:390px}
    ${low ? '.m{height:219.4px;overflow:hidden}.m img{width:499.7px;margin-left:-54.8px}' : '.m img{width:390px}'}</style>
    <p style="top:2px">Máy tính (dải giữa)</p><div class="d"><img src="${src}"></div><div class="a"></div>
    <p style="top:428px;left:220px">Điện thoại (390 px)</p><div class="m"><img src="${src}"></div>`);
  await page.screenshot({ path: out, type: 'jpeg', quality: 92 });
};

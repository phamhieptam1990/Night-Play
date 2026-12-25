/* Tính nhanh (một việc, một màn): ở 357x700, 375x553, 390x844 cả 5 công cụ phải thấy trọn số, tay chỉnh, nút Zalo trên thanh đáy;
   đổi việc bằng tấm danh sách và địa chỉ #; bấm + − và gõ số đều đổi kết quả. Gọi từ check.js. */
"use strict";
const nghi = ms => new Promise(r => setTimeout(r, ms));
const VIEC = ["so-bao", "so-con", "voi", "thuan-man", "thuc-an"];

module.exports = async function thuTn(p, url, bao) {
  for (const [w, h] of [[357, 700], [375, 553], [390, 844]]) {
    await p.setViewport({ width: w, height: h, hasTouch: true });
    await p.goto("about:blank");
    await p.goto(url, { waitUntil: "load", timeout: 20000 });
    for (const id of VIEC) {
      const ai = "tinh-nhanh " + w + "x" + h + " #" + id;
      await p.evaluate(t => { location.hash = t; }, id);
      await nghi(80);
      const loi = await p.evaluate(() => {
        const ra = [], R = s => document.querySelector(s).getBoundingClientRect();
        const tren = Math.min(R(".day").top, R(".day a.goi").top);
        for (const s of [".tn-so", ".tn-tay", "[data-gui]", ".tn-nho"]) {
          const b = R(s);
          if (!b.height || b.bottom > tren + 1 || b.top < 0 || b.right > innerWidth + 1) ra.push(s + " bị che hay khuất");
        }
        if (R(".tn-so span").right > innerWidth - 4) ra.push("đơn vị tràn phải");
        if (R(".tn-so").bottom > R(".tn-cau").top + 3 || R(".tn-cau").bottom > R(".tn-tay").top + 1) ra.push("số, câu, tay chỉnh đè nhau");
        return ra;
      });
      loi.forEach(s => bao(ai, s));
      const kq = () => p.$eval(".tn-so", e => e.textContent);
      const doi = async (ten, lam) => { const cu = await kq(); await lam(); await nghi(260); if ((await kq()) === cu) bao(ai, ten + " mà kết quả không đổi"); };
      const hang = id === "so-bao" ? "con" : id === "thuc-an" ? "n" : null;
      const o = hang ? '.tn-tay [data-luong="' + hang + '"]' : ".tn-tay .tn-hang";
      await doi("bấm +", () => p.$eval(o + ' [data-b="1"]', e => e.click()));
      await doi("bấm −", () => p.$eval(o + ' [data-b="-1"]', e => e.click()));
      await doi("gõ số", () => p.$eval(o + " .tn-go", (e, v) => { e.value = v; e.dispatchEvent(new Event("input", { bubbles: true })); }, id === "thuan-man" ? "18" : "200000"));
    }
    /* tấm danh sách việc */
    await p.evaluate(() => { location.hash = "so-bao"; });
    await nghi(80);
    await p.tap(".tn-tit button");
    await nghi(350);
    await p.tap('.tn-ds a[href="#voi"]');
    await nghi(350);
    const ok = await p.evaluate(() => location.hash === "#voi" && !document.querySelector("dialog[open]") && document.querySelector("[data-ten]").textContent.includes("vôi"));
    if (!ok) bao("tinh-nhanh " + w + "x" + h, "đổi việc bằng tấm danh sách không được");
  }
};

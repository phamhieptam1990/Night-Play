// Thẻ kết (chạy trong trang): làm mờ nhẹ cảnh cuối, hiện tên trang + địa chỉ, kiểu chữ theo tiêu đề phim. k = 0..1 (tiến độ hiện).
module.exports = function endcard(card, k, t) {
  if (card.keepTitle) { // giữ nguyên tiêu đề phim: chỉ làm tối nhẹ cảnh nền và mờ chuyển dòng phụ thành địa chỉ
    const s = (x) => { const v = Math.max(0, Math.min(1, x)); return v * v * (3 - 2 * v); };
    let dim = document.getElementById('mo-end');
    if (!dim) {
      dim = document.createElement('div'); dim.id = 'mo-end'; dim.style.cssText = 'position:fixed;inset:0;z-index:14;pointer-events:none';
      document.body.append(dim);
    }
    dim.style.background = 'rgba(0,0,0,' + (0.4 * s(k / 0.8)).toFixed(3) + ')';
    const d = document.querySelector('.vt-ttl-d'); if (!d) return;
    if (k >= 0.35 && d.textContent !== card.url) d.textContent = card.url;
    d.style.setProperty('transition', 'none', 'important');
    d.style.setProperty('opacity', (k < 0.35 ? 1 - s(k / 0.35) : s((k - 0.35) / 0.4)).toFixed(3), 'important');
    return;
  }
  let el = document.getElementById('mo-end');
  if (!el) {
    el = document.createElement('div'); el.id = 'mo-end';
    el.style.cssText = 'position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3.2vmin;'
      + 'text-align:center;color:#fff;background:rgba(0,0,0,0);text-shadow:0 2px 18px rgba(0,0,0,.9);padding:0 9vw';
    const a = document.createElement('div'), l = document.createElement('div'), b = document.createElement('div'), p = innerHeight > innerWidth;
    a.textContent = card.title; a.style.cssText = card.titleCss + ';line-height:1.3;text-wrap:balance;font-size:' + (p ? '6vw' : '5vw') + ';white-space:nowrap';
    l.style.cssText = 'width:38vmin;height:1px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.9),transparent)';
    b.textContent = card.url; b.style.cssText = card.urlCss + ';font-size:' + (p ? '5vw' : '2.5vw');
    el.append(a, l, b); document.body.append(el);
  }
  const s = (x) => { const v = Math.max(0, Math.min(1, x)); return v * v * (3 - 2 * v); };
  el.style.background = 'rgba(0,0,0,' + (0.55 * s(k / 0.6)).toFixed(3) + ')';
  [...el.children].forEach((c, i) => { c.style.opacity = s((k - 0.3 - i * 0.08) / 0.55).toFixed(3); c.style.transform = 'translateY(' + ((1 - s((k - 0.3) / 0.6)) * 10).toFixed(2) + 'px)'; });
  const o = 1 - s(k / 0.4); document.querySelectorAll(card.hide).forEach((n) => { n.style.setProperty('opacity', o.toFixed(3), 'important'); });
};

// Thanh tab dùng chung (Vũ Trụ, Titanic, 4 khu động vật): đủ chỗ cho MỌI nhãn trên một dòng thì hiện chữ; chỉ cần một nhãn không vừa thì cả thanh chỉ còn icon
// (data-tab-icon="1"; kiểu dáng ở tab-fit.css). Đo thật khi đổi cỡ thanh/cửa sổ, cỡ chữ, ngôn ngữ, dựng lại nút, tải xong phông; không đo mỗi khung hình.
const CSS = new URL('./tab-fit.css', import.meta.url).href;

function style(done) {
  let l = document.querySelector('link[data-tab-fit]');
  if (!l) { l = document.createElement('link'); l.rel = 'stylesheet'; l.href = CSS; l.dataset.tabFit = ''; document.head.append(l); }
  l.addEventListener('load', done);
}

export function tabFit(bar, labelSel, onChange) {
  let timer = 0;
  const fit = () => {
    if (!bar.offsetWidth) return; // thanh đang ẩn
    const was = bar.dataset.tabIcon === '1', labels = [...bar.querySelectorAll(labelSel)];
    bar.dataset.tabBar = ''; labels.forEach((n) => { n.dataset.tabLabel = ''; n.parentElement.dataset.tabItem = ''; });
    delete bar.dataset.tabIcon; // đo ở kiểu có chữ (một dòng, chiều rộng tự nhiên)
    const slack = was ? 6 : 0; // khoảng đệm: đang chỉ-icon thì phải dư chỗ hẳn mới hiện chữ lại
    const tight = bar.scrollWidth > bar.clientWidth + 1 || labels.some((n) => n.getBoundingClientRect().width > n.parentElement.clientWidth - 2 - slack);
    if (tight) bar.dataset.tabIcon = '1';
    labels.forEach((n) => { const b = n.parentElement; if (tight) b.title = n.textContent; else if (b.title === n.textContent) b.removeAttribute('title'); });
    if (tight !== was) onChange?.();
  };
  const later = () => { clearTimeout(timer); timer = setTimeout(fit, 80); };
  style(fit);
  new ResizeObserver(later).observe(bar); // thanh hẹp/rộng: xoay máy, mở/thu cột
  new MutationObserver(fit).observe(bar, { childList: true }); // đổi ngôn ngữ: nút dựng lại
  new MutationObserver(later).observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'data-vt-fs', 'data-tt-fs', 'data-kp-fs'] });
  addEventListener('resize', later); document.fonts?.ready.then(fit);
  fit();
  return fit;
}

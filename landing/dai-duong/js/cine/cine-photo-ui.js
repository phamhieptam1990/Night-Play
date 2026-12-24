// Phim ảnh thật của Đại Dương (loài chưa có mô hình 3D): ảnh tràn màn, mép tan mềm (cùng cách canh ảnh với Bầu Trời) + ghi công nhỏ theo từng ảnh.
import { t, onLang } from '../../../kham-pha/engine/js/kp-state.js';
import { fitPhotos } from '../../../bau-troi/js/cine/bt-cine-photo-fit.js';
import { PHOTOS } from './cine-photos.js';

export function initPhotoStage(root) {
  const box = root.querySelector('.dd-cine'), host = box.querySelector('.kp-cine-photo');
  const credit = document.createElement('p'); credit.className = 'dd-credit'; credit.hidden = true; box.append(credit);
  const all = Object.values(PHOTOS).flat(), bar = box.querySelector('.kp-cine-top');
  // ghi công nằm ngay dưới hàng nút trên (cỡ chữ lớn thì hàng nút cao hơn)
  const seat = () => { const b = bar.getBoundingClientRect().bottom; if (b) credit.style.top = `${b + 6}px`; };
  const paint = () => {
    const src = host.hidden ? null : host.querySelector('img:last-child')?.getAttribute('src');
    const p = all.find((x) => x.src === src);
    credit.hidden = !p; credit.textContent = p ? t('dd.cine.photo', { who: p.author, lic: p.license }) : '';
    if (p) seat();
  };
  fitPhotos(host);
  new MutationObserver(paint).observe(host, { childList: true, attributes: true, attributeFilter: ['hidden'] });
  onLang(paint);
  addEventListener('resize', () => requestAnimationFrame(seat));
}

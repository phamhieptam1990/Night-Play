import { motionKind } from '../../kham-pha/engine/fauna/kp-motion.js';
// Ánh xạ loài Rừng Xanh → mô hình (.glb) và tiếng (sounds.json), kích thước hiển thị, giờ hoạt động, cách di chuyển trong cảnh.
// Tiếng thay thế (loài khác họ hàng, ghi rõ "tiếng minh hoạ") chỉ dùng khi species.sound trống.
export const SUBST = { 'khi-dot-tay': 'tinh-tinh', 'vuon-den-ma-trang': 'vuon-mao', 'cong-xanh': 'cong', 'ga-loi-trang': 'ga-rung-xam', 'ech-cay-mep-trang': 'ech-cay' };
export function aliasOf(sp) {
  const own = typeof sp.model === 'string' && sp.model ? sp.model.replace(/^.*\//, '').replace(/\.glb$/, '') : null;
  return { model: own, sound: sp.sound || SUBST[sp.id] || null, substitute: !sp.sound && !!SUBST[sp.id] };
}
// chiều dài thật (m): size.len_m (species.json), thiếu thì scaleMeters của mô hình, cuối cùng 1 m
export const lengthM = (sp, meta) => (sp.size?.len_m > 0 ? sp.size.len_m : meta?.scaleMeters || 1);
// chiều dài hiển thị (đơn vị cảnh = mét độ cao): hàm ĐƠN ĐIỆU TĂNG theo chiều dài thật nên loài nhỏ không bao giờ to hơn loài lớn
export const displayLen = (m) => Math.max(0.5, Math.min(4.4, 2.1 * Math.pow(Math.max(m, 0.005), 0.35)));
// cỡ lớn nhất của khối mô hình (m): mô hình dựng có đuôi dựng/buông nên lớn hơn dài thân
export const spanM = (sp, meta) => meta?.spanMeters || lengthM(sp, meta);
export const PERSON_M = 1.7;
export const isNight = (sp) => sp.active === 'dem';
// đang hoạt động vào lúc này? (ca-hai = cả ngày lẫn đêm)
export const activeNow = (sp, night) => sp.active === 'ca-hai' || (night ? sp.active === 'dem' : sp.active === 'ngay');
export const range = (sp) => ({ min: +sp.height.min, max: +sp.height.max });
// cửa sổ độ cao quanh chỗ đang đứng (m): khớp cảnh 3D và nút "xem ảnh"
export const inWindow = (sp, h) => { const r = range(sp); return r.max >= h - 5.6 && r.min <= h + 4.4; };
// Loài gặp được ở độ cao này. Ban đêm ở tầng cao không còn loài nào thức thì trả các loài chim ngày đang NGỦ (roost: true).
export function presentAt(species, h, night, allow) {
  const near = species.filter((sp) => allow(sp) && inWindow(sp, h)), awake = near.filter((sp) => activeNow(sp, night));
  if (awake.length || !night || h < 30) return { list: awake, roost: false };
  return { list: near.filter((sp) => sp.group === 'chim'), roost: true };
}
export const FLAT = ['walk4', 'crawl', 'hop', 'climb'];
// kiểu chuyển động của bộ đổ bóng (kp-motion): climb → walk4, glide → fly (engine đổi)
export const motionOf = (sp) => motionKind(sp.move);
// Cách đứng trong cảnh: 'fly' bay giữa không trung; 'floor' đi trên nền rừng; 'perch' đứng trên cành
export function stance(sp, h) {
  if (sp.move === 'fly' || sp.move === 'glide') return 'fly';
  const r = range(sp);
  if (sp.move !== 'climb' && r.min <= 1 && h < 7) return 'floor';
  return 'perch';
}

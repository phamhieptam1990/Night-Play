// AR "Đặt hành tinh trên bàn": iOS = AR Quick Look (<a rel="ar" href=.usdz>), Android = Scene Viewer (intent, .glb). Máy tính / trình duyệt khác: không hỗ trợ -> ẩn nút.
// Mô hình sinh bằng scripts/vutru/ar-build.js (~30 cm; Sao Thổ 20 cm + vành). Texture: Solar System Scope (CC BY 4.0), NASA.
export const AR_IDS = ['mat-troi', 'sao-thuy', 'sao-kim', 'trai-dat', 'mat-trang', 'sao-hoa', 'sao-moc', 'sao-tho', 'sao-thien-vuong', 'sao-hai-vuong'];
const abs = (p) => new URL(p, location.href).href;
export function arMode() {
  const o = new URLSearchParams(location.search).get('ar'); if (o === 'ios' || o === 'android') return o; // ép để kiểm thử
  const ua = navigator.userAgent || '';
  if (/iP(hone|ad|od)/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'ios';
  return /Android/i.test(ua) ? 'android' : null;
}
export const arOk = (id) => AR_IDS.includes(id) && !!arMode();
export function launchAr(id, title) {
  const m = arMode(); if (!m || !AR_IDS.includes(id)) return false;
  if (m === 'ios') {
    const a = document.createElement('a'), im = new Image(); a.rel = 'ar'; a.href = abs(`img/ar/${id}.usdz`); im.alt = ''; im.src = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='; a.append(im);
    a.style.cssText = 'position:fixed;left:-99px;top:0;width:1px;height:1px;opacity:0'; document.body.append(a); a.click(); setTimeout(() => a.remove(), 1500); return true;
  }
  location.href = intentUrl(id, title); return true;
}
export function intentUrl(id, title) { // Scene Viewer: resizable=false giữ đúng kích thước thật (~30 cm)
  const q = `file=${encodeURIComponent(abs(`img/ar/${id}.glb`))}&mode=ar_preferred&resizable=false&title=${encodeURIComponent(title || id)}`;
  return `intent://arvr.google.com/scene-viewer/1.0?${q}#Intent;scheme=https;package=com.google.ar.core;action=android.intent.action.VIEW;S.browser_fallback_url=${encodeURIComponent('https://arvr.google.com/scene-viewer?' + q)};end;`;
}

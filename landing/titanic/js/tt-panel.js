// Chế độ bảng cạnh bên: màn ngang rộng (>= 900px) = bảng bên phải cao hết vùng; màn ngang thấp = bảng cạnh bên phía trên tab bar.
// panel.px = bề rộng bảng đang chiếm bên phải (0 khi thu gọn/đóng); cảnh 3D, tab bar, HUD lấy vùng còn lại làm khung.
export const panel = { px: 0 };
const WIDE = '(min-width: 900px) and (min-height: 521px) and (orientation: landscape)', LOW = '(max-height: 520px) and (orientation: landscape)';
export const wideMode = () => matchMedia(WIDE).matches;
export const sideMode = () => wideMode() || matchMedia(LOW).matches;
// tỉ lệ khung hình của vùng cảnh còn lại bên trái bảng
export const sceneAspect = (aspect, w) => (w > 0 ? aspect * Math.max(0.3, (w - panel.px) / w) * (panel.px ? 0.93 : 1) : aspect);

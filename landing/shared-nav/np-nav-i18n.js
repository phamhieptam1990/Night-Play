// Chuỗi giao diện menu chung (Việt/Anh) + liên kết nhanh cho ô tìm kiếm. Mục menu: xem nav-data.json.
// Dữ liệu menu + chân trang: MỘT tệp nav-data.json (vi + en). Thêm mục/cột/mục con chỉ cần sửa tệp đó, không sửa code.
import DATA from './nav-data.js'; // SINH từ nav-data.json bởi scripts/build-nav-shell.js (không fetch riêng nữa: bỏ một bước nối tiếp)
export const NAV = DATA.nav;
export const FOOTER = DATA.footer;
// Danh sách phẳng các trang (tìm kiếm, đổi ngôn ngữ): id = khoá icon của nhóm
export const ITEMS = NAV.filter((m) => m.id !== 'new').flatMap((m) => (m.type === 'menu' ? m.columns.flatMap((c) => c.items).filter((i) => !i.hidden).map((i) => ({ id: m.icon, name: i.label, short: i.label, href: i.href })) : [{ id: m.icon, name: m.label, short: m.short, href: m.href }])).filter((x, i, a) => a.findIndex((y) => y.href.vi === x.href.vi) === i);
export const HOME = { vi: '/', en: '/en/' };
// Liên kết nhanh cho ô tìm kiếm (ngoài 5 mục chính). k = từ khoá thêm (không dấu cũng khớp).
export const QUICK = [
  { name: { vi: 'Mới ra mắt', en: 'What is new' }, href: { vi: '/moi/', en: '/en/moi/' }, k: 'moi new launches' },
  { name: { vi: 'Trái Đất 3D', en: 'Earth in 3D' }, href: { vi: '/vu-tru/#earth', en: '/en/vu-tru/#earth' }, k: 'trai dat earth globe' },
  { name: { vi: 'Sao Hỏa', en: 'Mars' }, href: { vi: '/vu-tru/sao-hoa/', en: '/en/vu-tru/sao-hoa/' }, k: 'sao hoa mars' },
  { name: { vi: 'Việt Nam trên địa cầu', en: 'Vietnam on the globe' }, href: { vi: '/vu-tru/#country-VNM', en: '/en/vu-tru/#country-VNM' }, k: 'viet nam vietnam quoc gia country' },
  { name: { vi: 'Phụ huynh', en: 'For parents' }, href: { vi: '/hoc/phu-huynh/', en: '/en/hoc/parents/' }, k: 'phu huynh bo me parents' },
  { name: { vi: 'Hỗ trợ', en: 'Help' }, href: { vi: '/help.html', en: '/help.html' }, k: 'ho tro tro giup help support' },
  { name: { vi: 'Quyền riêng tư', en: 'Privacy' }, href: { vi: '/privacy.html', en: '/privacy.html' }, k: 'rieng tu privacy' }
];
const L = {
  vi: { nav: 'Điều hướng chính', more: 'Khác', moreTitle: 'Thêm', search: 'Tìm kiếm', sTitle: 'Tìm kiếm trên Night Play', sPh: 'Tìm trang, hành tinh, quốc gia…', sSug: 'Gợi ý nhanh', sRec: 'Tìm gần đây', sClear: 'Xoá', sNone: 'Chưa thấy kết quả cho', sTry: 'Thử một từ ngắn hơn hoặc chọn gợi ý bên dưới.', hSel: 'chọn', hOpen: 'mở', hClose: 'đóng', clearIn: 'Xoá nội dung', lang: 'Ngôn ngữ', langName: 'Tiếng Việt',
    langOther: 'English', theme: 'Giao diện tối', themeT: 'Giao diện', thLight: 'Sáng', thDark: 'Tối', thGlass: 'Kính mờ', qa: 'Thao tác nhanh', themeLight: 'Chuyển sang giao diện sáng', themeDark: 'Chuyển sang giao diện tối', close: 'Đóng', ph: 'Tìm mục, trang, hành tinh…', none: 'Không có kết quả', brand: 'Night Play', home: 'Night Play, trang chủ', sec: 'Mục chính', links: 'Liên kết nhanh', results: 'Kết quả', dark: 'Tối', light: 'Sáng' },
  en: { nav: 'Main navigation', more: 'More', moreTitle: 'More', search: 'Search', sTitle: 'Search Night Play', sPh: 'Search pages, planets, countries…', sSug: 'Quick picks', sRec: 'Recent searches', sClear: 'Clear', sNone: 'No results for', sTry: 'Try a shorter word or pick a suggestion below.', hSel: 'select', hOpen: 'open', hClose: 'close', clearIn: 'Clear input', lang: 'Language', langName: 'English',
    langOther: 'Tiếng Việt', theme: 'Dark mode', themeT: 'Appearance', thLight: 'Light', thDark: 'Dark', thGlass: 'Glass', qa: 'Quick actions', themeLight: 'Switch to light mode', themeDark: 'Switch to dark mode', close: 'Close', ph: 'Search sections, pages, planets…', none: 'No results', brand: 'Night Play', home: 'Night Play, home', sec: 'Sections', links: 'Quick links', results: 'Results', dark: 'Dark', light: 'Light' }
};
export const tx = (lang, k) => (L[lang] || L.vi)[k];
export const pick = (o, lang) => (typeof o === 'string' ? o : o[lang] || o.vi);

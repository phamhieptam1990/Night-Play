// Tiêu đề nguồn trong dữ liệu viết tiếng Việt: dịch ở lớp hiển thị khi giao diện tiếng Anh. Cụm dài đứng trước cụm ngắn.
const PAIRS = [
  ['tìm theo tên khoa học', 'search by scientific name'], ['BirdLife South Africa / SANCCOB: nâng hạng IUCN lên CR', 'BirdLife South Africa / SANCCOB: IUCN uplisting to CR'],
  ['hạng IUCN', 'IUCN category'], [' và cs.', ' et al.'], [' và de Roode', ' and de Roode'], ['khí quyển chuẩn', 'standard atmosphere'],
  ['tác phẩm chính phủ Mỹ', 'US government work'], ['tự dựng', 'made in-house'], ['Không rõ (xem trang nguồn)', 'Unknown (see source page)'],
  ['mắt lớn nhất (largest eye)', 'largest eye'], ['hạ xuống Ít quan ngại', 'downlisted to Least Concern'], ['kỷ lục cephalopod sâu nhất', 'deepest cephalopod record'],
  ['ảnh sống đầu tiên', 'first live photos'], ['cá sâu nhất', 'deepest fish'], ['đáy sâu nhất khoảng 11.000 m', 'deepest point about 11,000 m'],
  ['sâu nhất ghi được', 'deepest recorded'], ['cánh cụt châu Phi nhận nhau bằng kiểu đốm ngực', 'African penguins recognise each other by chest spots'],
  [' (đã chỉnh màu / recoloured)', ' (recoloured)'], ['50 buồng, 178 cửa', '50 chambers, 178 entrances'], ['thời tiết trong hang (12 °C ở sâu)', 'cave climate (12 °C deep inside)'],
  ['báo cáo độ ẩm trong hang Mammoth (95-100% vào mùa hè)', 'Mammoth Cave humidity report (95-100% in summer)'],
  ['thời tiết trong hang Sơn Đoòng (22-25 °C mùa hè, 17-22 °C mùa đông; nguồn công ty tour, không phải khảo sát khoa học)',
    'Son Doong cave climate (22-25 °C in summer, 17-22 °C in winter; tour company source, not a scientific survey)'],
  ['bảng thông tin', 'fact sheet'], ['burrows tới 1-2 m', 'burrows down to 1-2 m'],
  ['giun đất và hang đứng (nhiệt độ mùa đông chi phối độ sâu)', 'earthworms and vertical burrows (winter temperature drives depth)'], ['các tầng rừng', 'forest layers']
];
export const srcText = (s, lang) => (lang === 'en' && s ? PAIRS.reduce((out, [vi, en]) => out.split(vi).join(en), s.normalize('NFC')) : s);

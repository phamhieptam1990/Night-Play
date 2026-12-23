// Chuỗi Hub "Khám phá Titanic" (Vi/En). ht(khoá) theo S.lang; {n} được thay bằng số khi gọi ht(khoá, n).
import { S } from './tt-state.js';
export const D = {
  vi: {
    title: 'Khám phá Titanic', fab: 'Menu khám phá', back: 'Quay lại', search: 'Tìm địa điểm trên tàu', searchA: 'Tìm địa điểm', clear: 'Xoá', none: 'Không thấy địa điểm nào khớp.',
    hits: '{n} kết quả',
    g0: 'Lên tàu', cont: 'Tiếp tục', contRole: 'Tiếp tục hành trình của vai', contRoleS: 'Đã qua {n} điểm', contZone: 'Quay lại khu bạn vừa đứng',
    role: 'Chọn một vai', roleS: 'Đi theo hành trình của một hành khách hoặc thuỷ thủ, có lời kể và nguồn.', guide: 'Xem lại hướng dẫn', guideS: 'Ba bước làm quen với con tàu.',
    g1: 'Câu chuyện con tàu', g2: 'Dưới đáy biển và bản đồ', g3: 'Thêm',
    voyage: 'Chuyến đi đầu tiên', voyageS: 'Phim ngắn theo hải trình tháng 4 năm 1912, từ Southampton ra Đại Tây Dương.',
    zones: 'Tham quan theo khu', zonesS: '{n} khu để bay tới và đi bộ bên trong, từ Hạng nhất đến phòng máy.',
    night: 'Đêm định mệnh', nightS: 'Đêm 14 rạng 15/4/1912, từng mốc thời gian từ lúc thấy tảng băng.',
    why: 'Tại sao tàu chìm?', whyS: 'Va chạm, nước tràn các khoang và xuồng cứu sinh.',
    wreck: 'Xác tàu 2026 và so sánh', wreckS: 'Con tàu dưới đáy sâu khoảng 3.800 m; so sánh 1912 với hiện nay.',
    map: 'Bản đồ tàu', mapS: 'Mặt cắt dọc các boong, chạm một chấm để bay tới.',
    mem: 'Tưởng nhớ', memS: 'Một lời nhớ tới những người đã ở trên con tàu.',
    src: 'Nguồn và giấy phép', srcS: 'Tài liệu, ảnh và mô hình 3D dùng trong trang.',
    intro: 'Xem lại màn mở đầu', introS: 'Cảnh mở đầu điện ảnh khi con tàu hiện ra trong đêm.',
    z1: 'Hạng nhất', z2: 'Hạng nhì', z3: 'Hạng ba', z4: 'Thủy thủ đoàn và máy', z1s: 'Salon, phòng ăn, cầu thang lớn, khoang hạng sang', z2s: 'Phòng ăn, thư viện, phòng hút thuốc',
    z3s: 'Phòng ăn chung, khoang nhiều giường, cổng lên tàu',
    z4s: 'Cầu tàu, phòng vô tuyến, nồi hơi, máy và kho', zn: '{n} khu', pn: '{n} địa điểm'
  },
  en: {
    title: 'Explore Titanic', fab: 'Explore menu', back: 'Back', search: 'Search places on the ship', searchA: 'Search places', clear: 'Clear', none: 'No matching place found.', hits: '{n} results',
    g0: 'Board the ship', cont: 'Continue', contRole: 'Continue the role journey', contRoleS: '{n} stops visited', contZone: 'Return to where you were',
    role: 'Choose a role', roleS: 'Follow the journey of a passenger or crew member, with narration and sources.', guide: 'Replay the guide', guideS: 'Three steps to get started.',
    g1: 'The ship\'s story', g2: 'The seabed and the map', g3: 'More',
    voyage: 'The first voyage', voyageS: 'A short film of the April 1912 route, from Southampton into the Atlantic.',
    zones: 'Tour by area', zonesS: '{n} areas to fly to and walk through, from First Class to the engine room.',
    night: 'The fateful night', nightS: 'The night of 14 to 15 April 1912, moment by moment from the iceberg sighting.',
    why: 'Why did it sink?', whyS: 'The collision, the flooding compartments and the lifeboats.',
    wreck: 'The 2026 wreck and comparison', wreckS: 'The ship about 3,800 m down; compare 1912 with today.',
    map: 'Ship map', mapS: 'A side cutaway of the decks; tap a dot to fly there.',
    mem: 'In memory', memS: 'A remembrance for the people who were aboard.',
    src: 'Sources and licences', srcS: 'The documents, photos and 3D model used on this page.',
    intro: 'Replay the opening', introS: 'The cinematic opening as the ship appears in the night.',
    z1: 'First Class', z2: 'Second Class', z3: 'Third Class', z4: 'Crew and engineering', z1s: 'Lounges, dining saloon, Grand Staircase, luxury cabins',
    z2s: 'Dining saloon, library, smoking room', z3s: 'General room, dining, berths and gates',
    z4s: 'Bridge, wireless room, boilers, engines and holds', zn: '{n} areas', pn: '{n} places'
  }
};
export const ht = (k, n) => (D[S.lang]?.[k] ?? D.vi[k] ?? k).replace('{n}', n);

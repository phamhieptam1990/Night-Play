// Chuỗi giao diện chế độ Đêm định mệnh (Vi/En), tách riêng khỏi tt-i18n.js. nt(khoá) theo S.lang.
import { S } from './tt-state.js';
const D = {
  vi: {
    title: 'Đêm định mệnh', more: 'Xem thêm', lead: 'Đêm 14 rạng 15/4/1912, theo giờ tàu. Chạm một mốc để xem cảnh dựng; kéo thanh để tua.',
    notice: 'Đây là câu chuyện có thật về một thảm kịch. Cảnh được dựng tôn trọng, không có hình ảnh người bị nạn. Bạn có thể bật Chế độ nhẹ nhàng để bỏ âm thanh cầu cứu.', ack: 'Đã hiểu',
    gentle: 'Chế độ nhẹ nhàng', gentleNote: 'Bỏ âm thanh cầu cứu, vẫn hiện phụ đề.', ship: 'Giờ tàu', day14: '14/4/1912', day15: '15/4/1912',
    play: 'Phát', pause: 'Tạm dừng', prev: 'Mốc trước', next: 'Mốc sau', speed: 'Tốc độ tua', realtime: 'Thời gian thật', scrub: 'Thanh thời gian: mốc', markers: 'Các mốc trong đêm', end: 'Kết thúc, về tham quan',
    other: 'Xem từ vị trí khác', inside: 'Vào bên trong', src: 'Nguồn', c_certain: 'Chắc chắn', c_estimate: 'Ước tính', c_disputed: 'Còn tranh luận', illus: 'Minh hoạ',
    v_main: 'Góc đạo diễn', v_stbd: 'Mạn phải', v_bow: 'Từ mũi', v_boat: 'Từ xuồng cứu sinh', v_high: 'Từ trên cao', v_stern: 'Từ đuôi', v_close: 'Cận cảnh',
    v_cp_wireless: 'Carpathia, phòng vô tuyến (~00:20): Harold Cottam nhận tín hiệu CQD, báo thuyền trưởng Rostron (giờ lệch vài phút)',
    v_cp_bridge: 'Carpathia, đài chỉ huy: lao tới trên 17 hải lý/giờ, tắt sưởi dồn hơi cho máy, thêm người canh băng',
    v_cp_arrive: 'Carpathia tới nơi lúc rạng sáng (~04:00): băng quanh tàu, ánh pháo sáng của xuồng',
    v_cp_deck: 'Boong Carpathia: xuồng cập mạn, thang dây, ghế đu và túi bạt đón người (không dựng cảnh đau thương)',
    flood: 'Vào khoang ngập', floodNote: 'Mực nước theo giờ đang chọn. Một số khu dùng mực nước của khoang phía mũi để minh hoạ.', floodOpen: 'Mở khu', why: 'Tại sao tàu chìm?', whyS: 'Năm yếu tố, có hình minh hoạ',
    mem: 'Tưởng nhớ', memS: 'Số liệu công khai', back: 'Quay lại', model: 'Dáng nghiêng, mực nước và giờ hạ xuồng là minh hoạ dựng từ dải nghiên cứu đã công bố (ước tính), không phải đo đạc từng phút.',
    walkClock: 'Đồng hồ Đêm định mệnh', close: 'Thoát Đêm định mệnh', soon: 'Chưa có khu này',
    mem1: 'Khoảng 2.224 người trên tàu (ước tính). Số người mất nằm trong khoảng 1.490–1.517 tuỳ nguồn thống kê; 705 người được tàu Carpathia cứu lên.',
    mem2: 'Mỗi con số là một con người. Trang này không dựng hình ảnh người, không đặt lời cho ai và không dùng tên khi chưa có nguồn công khai. Danh sách hành khách có thể tra ở Encyclopedia Titanica và các biên bản điều tra 1912.',
    mem3: 'Hạng nhất, nhì, ba và thuỷ thủ đoàn có tỷ lệ sống sót rất khác nhau; nguyên nhân vẫn được bàn luận. Chế độ này chỉ nêu số liệu, không phán xét.',
    x1: 'Băng', x1d: 'Tảng băng không rạch một đường dài; các bản vẽ và khảo sát xác tàu gợi ý một loạt vết nứt hẹp ở các khoang phía mũi (khoảng năm khoang bị thủng).',
    x2: 'Tốc độ', x2d: 'Tàu chạy khoảng 22 hải lý/giờ (≈ 41 km/h) trên mặt biển lặng; từ lúc thấy băng đến lúc va chạm chỉ khoảng một phút nên không kịp tránh hẳn.',
    x3: 'Đinh tán', x3d: 'Một số nghiên cứu về mảnh thân tàu vớt lên cho rằng đinh tán sắt rèn ở mũi và đuôi yếu hơn, dễ bung đường nối. Điều này còn tranh luận.',
    x4: 'Vách kín nước', x4d: 'Tàu có 16 khoang kín nước, nổi được khi tối đa bốn khoang đầy. Năm khoang bị thủng; khi mũi chúi xuống, nước tràn qua đỉnh vách (chưa lên tới boong trên) sang khoang kế tiếp.',
    x5: 'Thiếu xuồng', x5d: 'Có 20 xuồng với sức chứa 1.178 người cho khoảng 2.224 người trên tàu, đủ cho chưa đến một nửa; thực tế nhiều xuồng hạ chưa đầy.', play5: 'Chạy lại', stepOf: 'Yếu tố',
    cap_ice: 'khoảng 15–25 m trên mặt nước (ước tính)', knots: 'hải lý/giờ', kmh: 'km/h', comp16: '16 khoang', boats20: '20 xuồng', seats: 'chỗ', people: 'người trên tàu', faceMax: '≤ 4 khoang đầy vẫn nổi',
    n_lights: 'Nhân chứng kể đèn điện nháy rồi tắt hẳn ít phút trước khi tàu gãy; giờ chính xác là ước tính.', n_sea: 'Sau khi tàu chìm, mặt biển trở nên yên lặng. Những người trên xuồng cứu sinh chờ trời sáng.', n_carp: 'Carpathia cách khoảng 93 km, không thể thấy bằng mắt thường; tàu quay mũi chạy hết tốc lực tới.'
  },
  en: {
    title: 'The Fateful Night', more: 'More', lead: 'The night of 14-15 April 1912, ship time. Tap a moment to see its staged scene; drag the bar to scrub.',
    notice: 'This is the true story of a tragedy. The scenes are staged with respect, with no images of people in distress. You can turn on Gentle mode to remove the distress-call sounds.', ack: 'Got it',
    gentle: 'Gentle mode', gentleNote: 'Removes distress-call sounds; captions stay.', ship: 'Ship time', day14: '14 Apr 1912', day15: '15 Apr 1912',
    play: 'Play', pause: 'Pause', prev: 'Previous moment', next: 'Next moment', speed: 'Playback speed', realtime: 'Real time', scrub: 'Timeline: moment', markers: 'Moments of the night', end: 'Finish, back to tour',
    other: 'View from another spot', inside: 'Go inside', src: 'Sources', c_certain: 'Certain', c_estimate: 'Estimate', c_disputed: 'Disputed', illus: 'Illustration',
    v_main: 'Director view', v_stbd: 'Starboard', v_bow: 'From the bow', v_boat: 'From a lifeboat', v_high: 'From above', v_stern: 'From the stern', v_close: 'Close-up',
    v_cp_wireless: 'Carpathia wireless room (~00:20): Harold Cottam receives the CQD and tells Captain Rostron (clocks differ by a few minutes)',
    v_cp_bridge: 'Carpathia bridge: racing at over 17 knots, heating cut to give the engines steam, extra ice lookouts',
    v_cp_arrive: 'Carpathia arrives at first light (~04:00): ice all around, the glow of a boat flare',
    v_cp_deck: 'Carpathia deck: boats alongside, rope ladders, bosun\'s chairs and canvas bags (no distressing scenes are shown)',
    flood: 'Enter flooded areas', floodNote: 'Water level follows the chosen time. Some areas borrow the level of a forward compartment to illustrate.', floodOpen: 'Open area', why: 'Why did she sink?', whyS: 'Five factors, illustrated',
    mem: 'In remembrance', memS: 'Public figures', back: 'Back', model: 'Tilt, water level and boat times are an illustration built from the published range of research (estimates), not minute-by-minute measurements.',
    walkClock: 'Fateful Night clock', close: 'Leave the Fateful Night', soon: 'This area is not available',
    mem1: 'About 2,224 people were aboard (estimate). Deaths fall between 1,490 and 1,517 depending on the count; 705 were rescued by Carpathia.',
    mem2: 'Every number is a person. This page draws no people, puts no words in anyone\'s mouth and uses no names without a public source. Passenger lists can be found at Encyclopedia Titanica and in the 1912 inquiries.',
    mem3: 'Survival rates differed sharply between first, second and third class and the crew; the reasons are still discussed. This mode only gives the figures, without judgement.',
    x1: 'The ice', x1d: 'The iceberg did not slash one long gash; plans and wreck surveys suggest a series of narrow openings in the forward compartments (about five compartments breached).',
    x2: 'Speed', x2d: 'She was making about 22 knots (≈ 41 km/h) on a calm sea; only about a minute passed between sighting the ice and the collision, too little to avoid it fully.',
    x3: 'Rivets', x3d: 'Some studies of recovered hull pieces suggest the wrought-iron rivets at the bow and stern were weaker and let the seams open. This is still debated.',
    x4: 'Watertight bulkheads', x4d: 'The ship had 16 watertight compartments and floats with up to four flooded. Five were breached; as the bow dipped, water spilled over the bulkhead tops (which did not reach the upper decks) into the next compartment.',
    x5: 'Too few boats', x5d: 'The 20 boats seated 1,178 people for about 2,224 aboard, less than half; many boats were launched part empty.', play5: 'Replay', stepOf: 'Factor',
    cap_ice: 'about 15-25 m above water (estimate)', knots: 'knots', kmh: 'km/h', comp16: '16 compartments', boats20: '20 boats', seats: 'seats', people: 'people aboard', faceMax: '≤ 4 flooded still floats',
    n_lights: 'Witnesses said the electric lights flickered and then went out a few minutes before the ship broke; the exact time is an estimate.', n_sea: 'After the ship went down the sea fell silent. Those in the lifeboats waited for daylight.', n_carp: 'Carpathia was about 93 km away, impossible to see by eye; she turned and steamed at full speed.'
  }
};
export const nt = (k) => D[S.lang]?.[k] ?? D.vi[k] ?? k;
export const certLabel = (c) => nt('c_' + c);

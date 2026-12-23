// Xuồng cứu sinh của Titanic theo ghi nhận (Đêm định mệnh 2.0, W6): 20 xuồng = 14 xuồng gỗ tiêu chuẩn (số 3-16), 2 xuồng cấp cứu/cutter (số 1 và 2),
// 4 xuồng gấp Engelhardt (A-D). Giờ hạ và số người lấy từ lời khai điều tra Anh (UK-INQ: Lightoller, Lowe, Boxhall, Pitman...) và Mỹ (US-INQ), đối chiếu
// Encyclopedia Titanica (ET). Các nguồn LỆCH NHAU 5-15 phút và vài chục người: giờ trung tâm = ước tính, `tr` = dải giờ, `p` = dải số người.
// Quy ước: hhmm là giờ tàu ngày 15/4; side +1 mạn phải (lẻ), -1 mạn trái (chẵn); slot 0..8 vị trí trên boong thuyền từ mũi (slot 1: xuồng gấp C/D cạnh cutter);
// roof: A và B nằm trên nóc nhà sĩ quan, trôi khỏi boong khi tàu chìm (không được hạ bằng cần cẩu).
const m = (hhmm) => { const [h, k] = hhmm.split(':').map(Number); return 1440 + h * 60 + k; };
// [id, loại (boat|cutter|collapsible), mạn, slot, giờ hạ, [giờ sớm, giờ muộn], số người, [ít, nhiều]]
const RAW = [
  [7, 'boat', 1, 4, '00:40', ['00:40', '00:45'], 28, [24, 28]], [5, 'boat', 1, 3, '00:43', ['00:43', '00:50'], 41, [36, 41]], [3, 'boat', 1, 2, '00:55', ['00:55', '01:00'], 32, [25, 40]],
  [6, 'boat', -1, 3, '00:55', ['00:50', '01:00'], 28, [24, 28]], [8, 'boat', -1, 4, '01:00', ['00:55', '01:05'], 39, [28, 39]], [1, 'cutter', 1, 0, '01:05', ['01:00', '01:10'], 12, [12, 12]],
  [16, 'boat', -1, 8, '01:20', ['01:15', '01:25'], 53, [53, 53]], [9, 'boat', 1, 5, '01:20', ['01:15', '01:30'], 56, [40, 56]], [14, 'boat', -1, 7, '01:25', ['01:20', '01:30'], 58, [40, 60]],
  [12, 'boat', -1, 6, '01:30', ['01:25', '01:35'], 42, [40, 42]], [11, 'boat', 1, 6, '01:35', ['01:30', '01:40'], 70, [50, 70]], [13, 'boat', 1, 7, '01:35', ['01:30', '01:40'], 64, [55, 64]],
  ['C', 'collapsible', 1, 1, '01:40', ['01:35', '01:50'], 43, [39, 43]], [15, 'boat', 1, 8, '01:40', ['01:35', '01:45'], 70, [50, 70]], [2, 'cutter', -1, 0, '01:45', ['01:40', '01:50'], 25, [17, 25]],
  [10, 'boat', -1, 5, '01:50', ['01:45', '01:55'], 55, [50, 55]], [4, 'boat', -1, 2, '01:50', ['01:45', '01:55'], 40, [36, 40]], ['D', 'collapsible', -1, 1, '02:05', ['02:00', '02:10'], 44, [44, 44]],
  ['A', 'collapsible', 1, 1, '02:20', ['02:15', '02:20'], null, null, true], ['B', 'collapsible', -1, 1, '02:20', ['02:15', '02:20'], null, null, true]
];
export const BOAT_DATA = RAW.map(([id, type, side, slot, hhmm, tr, p, pr, roof]) => ({ id, type, side, slot, hhmm, T: m(hhmm), tr: tr.map(m), p, pr, roof: !!roof }));
export const BOAT_COUNTS = { boat: 14, cutter: 2, collapsible: 4 };
export const BOAT_SRC = ['UK-INQ', 'US-INQ', 'ET'];
export const LEN = { boat: 9.1, cutter: 7.7, collapsible: 8.2 };               // chiều dài (m): xuồng gỗ 30 ft, cutter 25 ft 2 in, xuồng gấp ~27 ft
export const ARRIVE_ORDER = [2, 13, 15, 14, 4, 6, 1, 5, 3, 7, 9, 'C', 16, 8, 10, 11, 'D', 12];   // thứ tự vớt ở Carpathia (ước tính, trừ đầu = 2 ~04:10 và cuối = 12 ~08:30)
export const arriveAt = (id) => { const k = ARRIVE_ORDER.indexOf(id); return k < 0 ? null : 1690 + (k * (1930 - 1690)) / (ARRIVE_ORDER.length - 1); };
export const DUR = 1.3;                                                          // phút mô phỏng để hạ xuống mặt nước (xuồng trôi khỏi nóc: 0,5)
export const slotXZ = (b) => [b.roof ? 46 : 58 - b.slot * 9.7, b.side * (b.roof ? 4.5 : 11.4)];   // vị trí trên boong thuyền (m, hệ tàu)
export const stateAt = (b, T) => { const arrive = arriveAt(b.id); return T < b.T ? 'rack' : T < b.T + (b.roof ? 0.5 : DUR) ? 'lowering'
  : arrive != null && T > arrive + 24 ? 'rescued' : arrive != null && T >= arrive ? 'alongside' : 'away'; };

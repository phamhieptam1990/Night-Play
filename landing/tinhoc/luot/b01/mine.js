/* "Trạm tin của em": ba loại số liệu, mỗi loại hai phông; câu kết luận tính từ con số em chỉnh. */
export const KINDS = [
  { id: "n", name: "Giờ ngủ", unit: "giờ", min: 0, max: 14, step: 1, start: 7, frames: [
    { name: "đêm qua", say: (v) => (v < 8 ? "Em ngủ ít hơn mức 8–10 giờ." : v <= 10 ? "Em ngủ đủ mức 8–10 giờ." : "Em ngủ hơn mức 8–10 giờ.") },
    { name: "cả tuần cộng lại", say: (v) => `Cả tuần ${v} giờ: thiếu trầm trọng!` }] },
  { id: "b", name: "Bước chân", unit: "bước", min: 0, max: 20000, step: 500, start: 4000, frames: [
    { name: "mục tiêu 8 000", say: (v) => (v >= 8000 ? "Đạt mục tiêu em đặt!" : `Còn ${(8000 - v).toLocaleString("vi-VN")} bước nữa.`) },
    { name: "đi từ nhà tới trường", say: (v) => (v > 6000 ? "Trường xa đấy, đi xe đi." : "Đường tới trường đi bộ được.") }] },
  { id: "d", name: "Điểm", unit: "điểm", min: 0, max: 10, step: 1, start: 8, frames: [
    { name: "thang điểm 10", say: (v) => (v >= 8 ? "Bài này làm tốt." : v >= 5 ? "Qua rồi, ôn thêm." : "Cần ôn lại bài.") },
    { name: "thang điểm 100", say: (v) => `${v} trên 100: rất thấp!` }] },
];
export const show = (k, v) => `${v.toLocaleString("vi-VN")}${k.id === "b" ? "" : " " + k.unit}`;

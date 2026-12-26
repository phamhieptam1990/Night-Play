/* Sơ đồ mạng nhà vẽ trên màn máy giả (ảnh gửi bạn và sổ tay). */
import { netScreen } from "../core/net-draw.js";

/* id: [tên, hình trên màn, kiểu đồ vật] */
export const DEV = { phone: ["Điện thoại", "📱", "phone"], pc: ["Máy tính", "💻", "pc"], tv: ["Ti vi", "📺", "tv"],
  printer: ["Máy in", "🖨", "printer"], cam: ["Camera", "📷", "camera"] };
const AT = { phone: [0.18, 0.34], pc: [0.82, 0.34], tv: [0.18, 0.62], printer: [0.82, 0.62], cam: [0.5, 0.7] };

export function homeScreen(c, W, H, { have }) {
  const list = Object.keys(DEV).filter((k) => have.has(k));
  netScreen(c, W, H, {
    title: "Sơ đồ mạng nhà", bar: "#1f6f5a",
    nodes: [["net", 0.5, 0.22, "☁", "Internet"], ["rt", 0.5, 0.47, "R", "Router"], ...list.map((k) => [k, ...AT[k], DEV[k][1], DEV[k][0], "on"])],
    links: [["rt", "net"], ...list.map((k) => [k, "rt"])],
    cars: list.map((k, i) => [AT[k][0] + (0.5 - AT[k][0]) * (0.35 + (i % 3) * 0.12), AT[k][1] + (0.47 - AT[k][1]) * (0.35 + (i % 3) * 0.12)]),
    foot: list.length ? `${list.length} món dùng chung một router` : "Chưa có món nào",
  });
}

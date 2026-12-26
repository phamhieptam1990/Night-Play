/* Gửi bạn: bản đồ mạng nhà em (ảnh 9:16) và link đố bạn đoán nhà em nối món nào. */
import { phoneShare } from "../core/phone-share.js";
import { homeScreen, DEV } from "./draw.js";

export const setupShare = phoneShare("mang-nha", "Phố mạng · Tin học 10", (st) => {
  const have = st.info.have, ids = Object.keys(DEV);
  return {
    title: "Mạng nhà tớ", alt: "Ảnh dọc sơ đồ mạng nhà: router nối Internet và " + (ids.filter((k) => have.has(k)).map((k) => DEV[k][0]).join(", ") || "chưa có món nào"),
    draw: (c, W, H) => homeScreen(c, W, H, { have }),
    code: "h-" + ids.map((k) => (have.has(k) ? 1 : 0)).join(""),
    dareTitle: "Đố bạn: nhà tớ nối gì vào mạng?", dareText: "Bạn đoán mạng nhà tớ. Link chỉ chứa năm lựa chọn có/không.",
  };
});

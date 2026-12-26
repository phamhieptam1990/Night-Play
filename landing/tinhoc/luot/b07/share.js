/* Gửi bạn: ảnh 9:16 màn hình chính đã xếp gọn, kèm lời mời làm trên máy thật; link thách bạn xếp. */
import { phoneShare } from "../core/phone-share.js";
import { screen, WALL } from "./draw.js";

export const setupShare = phoneShare("man-hinh", "Thử máy thật: Tệp › DCIM › Camera", (st) => {
  const { placed, wall } = st.info;
  return {
    title: "Màn hình gọn gàng của tớ", alt: `Ảnh dọc màn hình chính nền ${WALL[wall][1]}, sáu ứng dụng xếp ba nhóm: có sẵn, học online, đám mây`,
    draw: (c, W, H) => screen(c, W, H, { placed, wall }),
    code: "w-" + wall,
    dareTitle: "Đố bạn: xếp gọn màn hình", dareText: "Bạn thử xếp 6 ứng dụng vào đúng ba nhóm. Link chỉ chứa màu nền tớ chọn.",
  };
});

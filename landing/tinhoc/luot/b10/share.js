/* Gửi bạn: "lộ trình một cú chạm" bốn chặng kèm bài học liệu em chọn (ảnh 9:16) và link đố bạn xếp đúng thứ tự. */
import { phoneShare } from "../core/phone-share.js";
import { route, SUBJECTS } from "./draw.js";

export const setupShare = phoneShare("mot-cu-cham", "Thư viện mạng · Tin học 10", (st) => {
  const { subj } = st.info;
  return {
    title: "Một cú chạm đi đâu?", alt: `Ảnh dọc bốn chặng: gõ tên miền, hỏi DNS, xin trang, trang về; bài giảng ${SUBJECTS[subj]}`,
    draw: (c, W, H) => route(c, W, H, { n: 4, subj }),
    code: "r-" + subj,
    dareTitle: "Đố bạn: một cú chạm đi qua đâu?", dareText: "Bạn xếp bốn chặng đúng thứ tự. Link chỉ chứa tên môn tớ chọn.",
  };
});

/* Gửi bạn: "giấy phép bài của tớ" (ảnh 9:16) và link đố bạn đoán em cho ai làm gì. */
import { phoneShare } from "../core/phone-share.js";
import { licence, LIC } from "./draw.js";

export const setupShare = phoneShare("giay-phep", "Ứng xử số · Tin học 10", (st) => {
  const { ok } = st.info;
  return {
    title: "Bài của tớ: dùng thế này", alt: "Ảnh dọc giấy phép bài hát do em chọn: " + LIC.map(([k, l]) => `${l} ${ok[k] ? "được" : "không"}`).join(", "),
    draw: (c, W, H) => licence(c, W, H, { ok }),
    code: "l-" + LIC.map(([k]) => (ok[k] ? 1 : 0)).join(""),
    dareTitle: "Đố bạn: bài của tớ được làm gì?", dareText: "Bạn đoán giấy phép tớ chọn cho bài hát. Link chỉ chứa ba lựa chọn được/không.",
  };
});

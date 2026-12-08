/* Popup mở TỪ màn gọi (Chọn tình huống, Kiểu giọng) gắn vào <body>, ngoài .rp-call nên không thừa hưởng bảng màu theo bối cảnh (rp-call-skin.css).
   inCall(node): chép các biến màu đã tính của .rp-call (cả sáng/tối) lên node để popup cùng tông kính với "AI nhớ gì" / ngăn "Hội thoại".
   Trả true nếu đang có màn gọi (để JS thêm lớp kiểu "trong cuộc gọi"); không có màn gọi thì không đụng gì. */
const VARS = ["--t", "--m", "--b", "--k", "--sh", "--glass", "--glass-line"];
export function inCall(node) {
  const call = document.querySelector(".rp-call");
  if (!call) return false;
  const cs = getComputedStyle(call);
  VARS.forEach((v) => {
    const x = cs.getPropertyValue(v).trim();
    if (x) node.style.setProperty(v, x);
  });
  if (call.dataset.sc) node.dataset.sc = call.dataset.sc;
  return true;
}

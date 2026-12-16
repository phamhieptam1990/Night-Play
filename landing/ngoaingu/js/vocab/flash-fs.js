/* Ôn thẻ bắt đầu từ màn Tổng quan (khối "Ôn hôm nay" / Sổ từ) trên điện thoại: view chưa nằm trong màn toàn màn hình mFs → mở mFs
   để thẻ ôn có đúng khung 1 màn (thanh ‹, chừa đáy cho dock, cuộn bên trong) và không còn ô chọn mục "Tổng quan". Cờ view.dataset.flashFs báo cho
   fs-detail.js đừng tự đóng màn khi view đổi nội dung. Trả về onClose đã bọc (bỏ cờ + gọi onClose gốc; fs-detail đóng màn khi view về Tổng quan). */
export function wrapFlashFs(root, title, onClose) {
  const m = window.mFs;
  if (!m || !m.isMobile() || !root.classList.contains("vs-view") || root.closest(".m-fs")) return onClose;
  let done = false;
  const end = () => {
    if (done) return;
    done = true;
    delete root.dataset.flashFs;
    onClose && onClose();
  };
  root.dataset.flashFs = "1";
  if (!m.open(root, { title, onClose: end })) {
    delete root.dataset.flashFs;
    return onClose;
  }
  return end;
}

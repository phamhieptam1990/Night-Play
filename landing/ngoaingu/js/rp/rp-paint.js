/* Gom cập nhật DOM theo khung hình: stream tới nhiều mảnh nhỏ mỗi khung thì chỉ vẽ MỘT lần (giá trị mới nhất). set(v) hẹn vẽ; flush() vẽ ngay; drop() bỏ.
   Tab ẩn thì requestAnimationFrame không chạy → cuối lượt rp-chat gọi flush() để chữ luôn đủ. apply(v) do người dùng module truyền vào. */
export function createPaint(apply, raf = (f) => requestAnimationFrame(f), caf = (i) => cancelAnimationFrame(i)) {
  let id = 0, pend = null, has = false;
  const flush = () => {
    if (id) (caf(id), (id = 0));
    if (!has) return;
    const v = pend;
    has = false;
    pend = null;
    apply(v);
  };
  return {
    set(v) {
      pend = v;
      has = true;
      if (!id) id = raf(() => ((id = 0), flush()));
    },
    flush,
    drop() {
      if (id) (caf(id), (id = 0));
      has = false;
      pend = null;
    },
  };
}

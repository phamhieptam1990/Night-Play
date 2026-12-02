/* Khung đoạn đọc hiểu dài (#psg) trong thẻ câu hỏi: tự cuộn nội bộ, không làm cả trang cuộn.
   psgFade(): hiện bóng mờ ở mép dưới khi còn chữ chưa thấy (class .more), bỏ khi đã cuộn tới cuối. */
function psgFade(){
  const p = $("psg"); if(!p || p.hidden) return;
  const upd = () => p.classList.toggle("more", p.scrollHeight - p.scrollTop - p.clientHeight > 4);
  if(!p.__w){ p.__w = 1; p.addEventListener("scroll", upd, { passive: true }); addEventListener("resize", () => setTimeout(upd, 60)); }
  upd(); setTimeout(upd, 120); setTimeout(upd, 800);
}

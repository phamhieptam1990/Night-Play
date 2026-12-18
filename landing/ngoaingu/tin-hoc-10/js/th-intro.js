/* Màn mở đầu từng chủ đề (chia đôi mặt sáng / mặt tối). Dữ liệu: t = [phần đậm, phần nhấn], sub = 1–2 câu dẫn, l/r = nhãn + 1 câu cho hai nửa. Thêm chủ đề: thêm một khóa. hero (tùy chọn) = ảnh WebP ≤60KB thay vật thể. */
window.TH10.INTRO = {
  1: { t: ["Thông tin số:", "Kho báu hay Mớ hỗn độn?"], sub: "Máy tính chỉ giữ dữ liệu. Có xử lí, dữ liệu mới thành thông tin.", l: ["Có xử lí", "Dữ liệu thành thông tin hữu ích."], r: ["Chưa xử lí", "Chỉ là những con số rời rạc."] },
  2: { t: ["Internet:", "Cầu nối hay Cạm bẫy?"], sub: "Mạng đưa cả thế giới đến em, kèm cả rủi ro cần biết.", l: ["An toàn", "Kết nối, học hỏi, chia sẻ."], r: ["Rủi ro", "Lừa đảo, mã độc, lộ dữ liệu."] },
  3: { t: ["Môi trường số:", "Văn minh hay Vô cảm?"], sub: "Sau màn hình vẫn là con người và pháp luật.", l: ["Ứng xử tốt", "Tôn trọng bản quyền và người khác."], r: ["Vô ý thức", "Sao chép, bắt nạt, tin giả."] },
  4: { t: ["Đồ họa:", "Sáng tạo hay Rập khuôn?"], sub: "Vài hình cơ bản ghép lại thành tác phẩm của riêng em.", l: ["Sáng tạo", "Ghép, cắt, phối màu theo ý mình."], r: ["Rập khuôn", "Chỉ sao chép hình có sẵn."] },
  5: { t: ["Lập trình:", "Ra lệnh hay Bị lệnh?"], sub: "Viết đúng từng bước thì máy làm theo, sai một bước là lỗi.", l: ["Máy nghe lời", "Chương trình đúng chạy ra kết quả."], r: ["Lỗi chương trình", "Một dấu sai cũng làm hỏng."] },
  6: { t: ["Nghề tin học:", "Đam mê hay Áp lực?"], sub: "Mỗi nghề có niềm vui và thử thách riêng.", l: ["Đam mê", "Tạo ra sản phẩm có ích."], r: ["Thử thách", "Luôn phải học hỏi và chịu trách nhiệm."] }
};

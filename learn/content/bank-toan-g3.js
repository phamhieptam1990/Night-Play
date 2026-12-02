/* Ngân hàng Toán lớp 3 (có vài câu dùng được cho lớp 4–5; soạn tay, cần giáo viên duyệt). Dùng bq() của bank-toan-lib.js. */
(function () {
  var q = window.bq, W = "word_problem", C = "choose", F = "fill_blank"; q.tag = "b";

  /* ---- nhân, chia có lời văn ---- */
  q("word_mul", [3], 1, W, "Mỗi bàn có 4 bạn. 5 bàn có bao nhiêu bạn?", "20", "9=wrong_op; 16=table_confuse; 24=table_confuse", "4 × 5 = 20");
  q("word_mul", [3], 1, W, "Có 18 quả cam xếp đều vào 3 đĩa. Mỗi đĩa có mấy quả cam?", "6", "21=wrong_op; 5=off_by_one; 7=off_by_one", "18 : 3 = 6");
  q("word_mul", [3], 1, W, "Một bó có 8 bông hoa. 3 bó như vậy có bao nhiêu bông hoa?", "24", "11=wrong_op; 32=table_confuse; 21=table_confuse");
  q("word_mul", [3], 1, W, "Có 35 cái kẹo chia đều cho 5 em. Mỗi em được mấy cái kẹo?", "7", "40=wrong_op; 6=off_by_one; 8=off_by_one");
  q("word_mul", [3], 2, W, "Có 28 học sinh xếp thành các hàng, mỗi hàng 4 bạn. Xếp được mấy hàng?", "7", "32=wrong_op; 6=off_by_one; 8=off_by_one", "28 : 4 = 7");
  q("word_mul", [3], 2, W, "Mỗi hộp bút có 9 cây. Cô giáo mua 6 hộp. Cô có tất cả bao nhiêu cây bút?", "54", "15=wrong_op; 45=table_confuse; 63=table_confuse");
  q("word_mul", [3], 2, W, "Một tấm vải dài 42 m, cắt thành các mảnh dài 6 m. Cắt được mấy mảnh?", "7", "48=wrong_op; 6=off_by_one; 8=table_confuse");
  q("word_mul", [3], 2, W, "Mỗi ngày An đọc 7 trang sách. Một tuần An đọc được bao nhiêu trang?", "49", "14=wrong_op; 42=table_confuse; 56=table_confuse");
  q("word_mul", [3], 3, W, "Số cam gấp 3 lần số quýt. Có 8 quả quýt. Có bao nhiêu quả cam?", "24", "11=wrong_op; 32=table_confuse; 21=table_confuse", "Gấp 3 lần thì nhân | 8 × 3 = 24");
  q("word_mul", [3], 3, W, "Con gà nặng 3 kg, con ngỗng nặng gấp 4 lần con gà. Con ngỗng nặng bao nhiêu ki-lô-gam?", "12", "7=wrong_op; 15=table_confuse; 9=table_confuse");
  q("word_mul", [3], 3, W, "Có 36 bạn chia thành 4 nhóm bằng nhau, mỗi nhóm lại chia thành các đội 3 bạn. Mỗi nhóm có mấy đội?",
    "3", "9=concept_confuse; 12=concept_confuse; 27=wrong_op",
    "36 : 4 = 9 | 9 : 3 = 3");
  q("word_mul", [3], 3, W, "Mẹ xếp 32 cái bánh vào các hộp, mỗi hộp 8 cái. Đã bán 2 hộp. Còn lại mấy hộp bánh?",
    "2", "4=concept_confuse; 3=off_by_one; 16=concept_confuse",
    "32 : 8 = 4 hộp | 4 − 2 = 2");

  /* ---- toán nhiều bước ---- */
  q("word_multi", [3, 4], 2, W, "Cửa hàng có 25 kg gạo, buổi sáng bán 8 kg, buổi chiều bán 9 kg. Còn lại bao nhiêu ki-lô-gam gạo?",
    "8", "42=wrong_op; 17=concept_confuse; 16=concept_confuse",
    "25 − 8 − 9 = 8");
  q("word_multi", [3, 4, 5], 2, W, "Mua 3 cuốn vở, mỗi cuốn 8 nghìn đồng, và 1 cây bút 5 nghìn đồng. Phải trả tất cả bao nhiêu nghìn đồng?",
    "29", "24=concept_confuse; 39=order_ops; 16=wrong_op",
    "3 × 8 = 24 | 24 + 5 = 29");
  q("word_multi", [3, 4], 3, W, "Trại gà có 6 chuồng, mỗi chuồng 15 con. Đã bán 30 con. Trại còn lại bao nhiêu con gà?",
    "60", "90=concept_confuse; 120=wrong_op; 30=concept_confuse",
    "6 × 15 = 90 | 90 − 30 = 60");
  q("word_multi", [3, 4, 5], 3, W, "Có 120 quyển vở chia đều cho 4 lớp, mỗi lớp lại chia đều cho 6 tổ. Mỗi tổ được mấy quyển vở?",
    "5", "30=concept_confuse; 20=concept_confuse; 720=wrong_op",
    "120 : 4 = 30 | 30 : 6 = 5");
  q("word_multi", [4, 5], 3, W, "Xe thứ nhất chở 245 kg, xe thứ hai chở nhiều hơn xe thứ nhất 55 kg. Cả hai xe chở bao nhiêu ki-lô-gam?",
    "545", "300=concept_confuse; 490=concept_confuse; 190=wrong_op",
    "Xe hai: 245 + 55 = 300 | 245 + 300 = 545");
  q("word_multi", [4, 5], 3, W, "Đội trồng 120 cây ngày đầu, ngày hai trồng gấp đôi ngày đầu, ngày ba ít hơn ngày hai 40 cây. Cả ba ngày trồng bao nhiêu cây?",
    "560", "360=concept_confuse; 600=wrong_op; 640=wrong_op",
    "240; 200 | 120 + 240 + 200 = 560");

  /* ---- phân số của một số ---- */
  q("fraction_of", [3], 1, W, "1/3 của 12 cái kẹo là bao nhiêu cái?", "4", "36=wrong_op; 3=concept_confuse; 6=concept_confuse", "12 : 3 = 4");
  q("fraction_of", [3], 1, W, "Một nửa của 14 quả cam là mấy quả?", "7", "28=wrong_op; 6=off_by_one; 8=off_by_one");
  q("fraction_of", [4], 2, W, "2/5 của 30 học sinh là bao nhiêu em?", "12", "75=wrong_op; 6=concept_confuse; 18=concept_confuse", "30 : 5 = 6 | 6 × 2 = 12");
  q("fraction_of", [4, 5], 2, W, "Lớp có 24 bạn, 3/4 số bạn thích đá bóng. Có bao nhiêu bạn thích đá bóng?", "18", "6=concept_confuse; 32=wrong_op; 8=concept_confuse");
  q("fraction_of", [4, 5], 3, W, "Bể chứa được 60 lít. Bể đang có nước đầy 2/3. Cần thêm bao nhiêu lít nữa thì đầy bể?",
    "20", "40=concept_confuse; 90=wrong_op; 30=concept_confuse",
    "60 : 3 × 2 = 40 | 60 − 40 = 20");
  q("fraction_of", [4, 5], 3, W, "Có 48 viên bi, 1/4 là bi đỏ, 1/3 là bi xanh, còn lại là bi vàng. Có bao nhiêu viên bi vàng?",
    "20", "28=concept_confuse; 32=concept_confuse; 36=concept_confuse",
    "Đỏ 12, xanh 16 | 48 − 12 − 16 = 20");

  /* ---- chu vi ---- */
  q("perimeter", [3], 1, W, "Hình vuông có cạnh 6 cm. Chu vi hình vuông là bao nhiêu xăng-ti-mét?", "24", "36=formula_confuse; 12=formula_confuse; 10=formula_confuse", "6 × 4 = 24");
  q("perimeter", [3], 1, W, "Hình tam giác có ba cạnh dài 5 cm, 6 cm và 7 cm. Chu vi là bao nhiêu xăng-ti-mét?", "18", "210=formula_confuse; 17=off_by_one; 19=off_by_one");
  q("perimeter", [3, 4], 2, W, "Hình chữ nhật dài 9 cm, rộng 4 cm. Chu vi hình chữ nhật là bao nhiêu xăng-ti-mét?",
    "26", "36=formula_confuse; 13=formula_confuse; 52=formula_confuse",
    "(9 + 4) × 2 = 26");
  q("perimeter", [3, 4], 2, W, "Vườn hình chữ nhật dài 15 m, rộng 10 m. Cần hàng rào quanh vườn dài bao nhiêu mét?", "50", "150=formula_confuse; 25=formula_confuse; 40=concept_confuse");
  q("perimeter", [4, 5], 3, W, "Hình chữ nhật có chu vi 30 cm, chiều dài 9 cm. Chiều rộng là bao nhiêu xăng-ti-mét?",
    "6", "21=wrong_op; 15=concept_confuse; 12=wrong_op",
    "Nửa chu vi: 30 : 2 = 15 | 15 − 9 = 6");
  q("perimeter", [4, 5], 3, W, "Hình vuông có chu vi 36 cm. Cạnh hình vuông dài bao nhiêu xăng-ti-mét?", "9", "18=formula_confuse; 12=formula_confuse; 32=wrong_op", "36 : 4 = 9");

  /* ---- diện tích ---- */
  q("area_shape", [3], 1, W, "Hình chữ nhật dài 7 cm, rộng 3 cm. Diện tích là bao nhiêu xăng-ti-mét vuông?", "21", "20=formula_confuse; 10=formula_confuse; 24=table_confuse", "7 × 3 = 21");
  q("area_shape", [3], 1, W, "Hình vuông có cạnh 5 cm. Diện tích là bao nhiêu xăng-ti-mét vuông?", "25", "20=formula_confuse; 10=formula_confuse; 30=table_confuse");
  q("area_shape", [4], 2, W, "Phòng học hình chữ nhật dài 8 m, rộng 6 m. Diện tích phòng học là bao nhiêu mét vuông?", "48", "28=formula_confuse; 14=formula_confuse; 42=table_confuse");
  q("area_shape", [4, 5], 2, W, "Nền nhà hình vuông cạnh 4 m, lát bằng gạch hình vuông cạnh 1 m. Cần bao nhiêu viên gạch?",
    "16", "8=formula_confuse; 12=table_confuse; 20=table_confuse",
    "4 × 4 = 16");
  q("area_shape", [4, 5], 3, W, "Thửa ruộng hình chữ nhật có diện tích 84 m², chiều rộng 7 m. Chiều dài là bao nhiêu mét?", "12", "91=wrong_op; 588=wrong_op; 13=off_by_one", "84 : 7 = 12");
  q("area_shape", [3, 4, 5], 3, W, "Hình chữ nhật có chiều dài 12 cm, gấp đôi chiều rộng. Diện tích hình là bao nhiêu xăng-ti-mét vuông?",
    "72", "144=concept_confuse; 36=formula_confuse; 24=concept_confuse",
    "Rộng 12 : 2 = 6 | 12 × 6 = 72");

  /* ---- góc ---- */
  q("angle_type", [4], 1, C, "Góc có số đo 90° là góc gì?", "góc vuông", "góc nhọn=concept_confuse; góc tù=concept_confuse; góc bẹt=concept_confuse");
  q("angle_type", [3, 4], 2, C, "Kim giờ chỉ số 3, kim phút chỉ số 12. Hai kim tạo thành góc gì?", "góc vuông", "góc nhọn=concept_confuse; góc tù=concept_confuse; góc bẹt=concept_confuse");
  q("angle_type", [4], 2, C, "Góc có số đo 120° là góc gì?", "góc tù", "góc nhọn=concept_confuse; góc vuông=concept_confuse; góc bẹt=concept_confuse");
  q("angle_type", [4], 3, C, "Mở cánh cửa thẳng hoàn toàn ra tạo với khung cửa một góc 180°. Đó là góc gì?", "góc bẹt", "góc vuông=concept_confuse; góc tù=concept_confuse; góc nhọn=concept_confuse");

  /* ---- đổi đơn vị ---- */
  q("unit_convert", [2, 3], 1, F, "1 m = __ cm", "100", "10=unit_convert; 1000=unit_convert; 1=unit_convert");
  q("unit_convert", [3], 1, F, "1 kg = __ g", "1000", "100=unit_convert; 10=unit_convert; 500=unit_convert");
  q("unit_convert", [3, 4], 2, F, "3 m 5 cm = __ cm", "305", "35=unit_convert; 350=unit_convert; 3005=unit_convert", "3 m = 300 cm | 300 + 5 = 305");
  q("unit_convert", [3, 4, 5], 2, F, "2 kg 300 g = __ g", "2300", "230=unit_convert; 2030=unit_convert; 23=unit_convert");
  q("unit_convert", [2, 3], 2, F, "2 giờ = __ phút", "120", "200=unit_convert; 60=concept_confuse; 100=unit_convert");
  q("unit_convert", [3, 4], 3, W, "Chai nước chứa 1 l 500 ml. Hai chai như vậy chứa bao nhiêu mi-li-lít?",
    "3000", "2500=concept_confuse; 300=unit_convert; 30000=unit_convert",
    "1 l 500 ml = 1500 ml | 1500 × 2 = 3000");
  q("unit_convert", [4, 5], 3, F, "2 giờ 15 phút = __ phút", "135", "215=unit_convert; 120=concept_confuse; 145=off_by_one");
  q("unit_convert", [4, 5], 3, F, "4 km 20 m = __ m", "4020", "420=unit_convert; 4200=unit_convert; 40020=unit_convert");

  /* ---- giờ, lịch ---- */
  q("time_calc", [3], 1, F, "1 giờ = __ phút", "60", "100=unit_convert; 30=concept_confuse; 24=concept_confuse");
  q("time_calc", [3, 4, 5], 2, W, "Tàu rời ga lúc 7 giờ 45 phút, đi mất 2 giờ 30 phút. Tàu đến lúc mấy giờ?",
    "10 giờ 15 phút", "9 giờ 15 phút=off_by_one; 10 giờ 75 phút=unit_convert; 10 giờ 30 phút=off_by_one",
    "45 + 30 = 75 phút = 1 giờ 15 phút");
  q("time_calc", [3, 4, 5], 2, C, "Tháng 4 có 30 ngày. Ngày 25 tháng 4 là thứ Hai. Thứ Hai tuần sau là ngày nào?",
    "ngày 2 tháng 5", "ngày 32 tháng 4=unit_convert; ngày 1 tháng 5=off_by_one; ngày 3 tháng 5=off_by_one",
    "25 + 7 = 32, quá 30 thì sang tháng 5");
  q("time_calc", [3, 4, 5], 3, W, "Từ 8 giờ 20 phút đến 11 giờ 5 phút là bao lâu?",
    "2 giờ 45 phút", "3 giờ 15 phút=unit_convert; 2 giờ 15 phút=unit_convert; 3 giờ 45 phút=off_by_one",
    "8:20 → 11:00 là 2 giờ 40 phút, thêm 5 phút");

  /* ---- làm tròn, biểu thức, tìm lỗi ---- */
  q("round_num", [3, 4, 5], 1, C, "Làm tròn số 47 đến hàng chục được số nào?", "50", "40=concept_confuse; 60=off_by_one; 45=concept_confuse");
  q("round_num", [3, 4, 5], 2, C, "Làm tròn số 1362 đến hàng trăm được số nào?", "1400", "1300=concept_confuse; 1360=place_value; 1000=place_value");
  q("round_num", [3, 4, 5], 3, C, "Làm tròn số 25497 đến hàng nghìn được số nào?",
    "25000", "26000=concept_confuse; 25500=place_value; 30000=place_value",
    "Chữ số hàng trăm là 4, nhỏ hơn 5 nên làm tròn xuống");
  q("round_num", [3, 4, 5], 3, C, "Làm tròn số 6850 đến hàng trăm được số nào?", "6900", "6800=concept_confuse; 7000=place_value; 6850=concept_confuse");
  q("expr_order", [3, 4, 5], 1, C, "Giá trị của biểu thức 3 + 4 × 5 là", "23", "35=order_ops; 24=off_by_one; 12=wrong_op", "Nhân trước: 4 × 5 = 20 | 3 + 20 = 23");
  q("expr_order", [3, 4, 5], 2, F, "(24 − 6) : 3 = ?", "6", "22=order_ops; 18=order_ops; 2=order_ops", "Trong ngoặc trước: 24 − 6 = 18 | 18 : 3 = 6");
  q("expr_order", [3, 4, 5], 3, C, "Giá trị của biểu thức 48 : 6 + 2 × 5 là", "18", "50=order_ops; 30=order_ops; 26=order_ops", "48 : 6 = 8; 2 × 5 = 10 | 8 + 10 = 18");
  q("find_error", [3, 4, 5], 3, C, "Bạn Mai tính 24 + 6 × 3 = 90. Mai đã sai ở chỗ nào?",
    "cộng trước, nhân sau", "6 × 3 tính sai=table_confuse; viết sai đề bài=other; Mai không sai=concept_confuse",
    "Phải nhân trước: 6 × 3 = 18, rồi 24 + 18 = 42");
  q("find_error", [3, 4, 5], 3, C, "Bạn Hà viết 4 m 5 cm = 45 cm. Bạn Hà sai vì",
    "4 m phải là 400 cm", "1 m bằng 10 cm=unit_convert; 5 cm phải là 50 cm=unit_convert; không sai=concept_confuse",
    "4 m 5 cm = 405 cm");
  q("find_error", [3, 4, 5], 3, C, "Bạn Nam tính 7 × 8 = 54. Kết quả đúng là", "56", "63=table_confuse; 48=table_confuse; 54=concept_confuse");

  /* ---- thống kê ---- */
  q("data_read", [3, 4, 5], 1, C, "Số cây các tổ trồng: tổ 1 được 12, tổ 2 được 15, tổ 3 được 9. Tổ nào trồng nhiều nhất?", "tổ 2", "tổ 1=read_chart; tổ 3=read_chart; ba tổ bằng nhau=read_chart");
  q("data_read", [3, 4, 5], 2, W, "Số bạn đi học bằng xe đạp ở bốn lớp: 12, 15, 9, 14. Cả bốn lớp có tất cả bao nhiêu bạn?",
    "50", "49=off_by_one; 51=off_by_one; 38=read_chart",
    "12 + 15 + 9 + 14 = 50");
  q("data_read", [3, 4, 5], 3, W, "Lan được 24 điểm, Bình 18 điểm, Chi 30 điểm. Bạn nhiều điểm nhất hơn bạn ít điểm nhất bao nhiêu điểm?",
    "12", "72=wrong_op; 6=read_chart; 54=wrong_op",
    "30 − 18 = 12");
})();

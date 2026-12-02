/* Ngân hàng Toán lớp 4–5: phân số, hình, số thập phân, %, tỉ lệ, chuyển động, thống kê (soạn tay, cần giáo viên duyệt). */
(function () {
  var q = window.bq, W = "word_problem", C = "choose", F = "fill_blank"; q.tag = "c";

  /* ---- phân số (lớp 4) ---- */
  q("frac_basic", [4], 1, F, "1/5 + 2/5 = ?", "3/5", "3/10=add_denominator; 2/5=concept_confuse; 3/25=add_denominator", "Cùng mẫu số: cộng tử số, giữ nguyên mẫu số");
  q("frac_basic", [4], 1, C, "Trong phân số 5/9, mẫu số là số nào?", "9", "5=concept_confuse; 14=wrong_op; 4=wrong_op");
  q("frac_basic", [4], 2, F, "3/4 − 1/4 = ? (viết dạng rút gọn)", "1/2", "2/8=add_denominator; 1/4=concept_confuse; 1/3=concept_confuse", "3 − 1 = 2, được 2/4 = 1/2");
  q("frac_basic", [4], 2, C, "Phân số nào lớn nhất?",
    "3/4", "5/8=concept_confuse; 2/3=concept_confuse; 3/5=concept_confuse",
    "Quy đồng mẫu 24: 3/4 = 18/24, 2/3 = 16/24, 5/8 = 15/24; 3/5 nhỏ hơn 2/3");
  q("frac_basic", [4], 2, C, "Phân số nào bé hơn 1?", "5/6", "6/6=concept_confuse; 7/6=concept_confuse; 9/4=concept_confuse");
  q("frac_basic", [4], 3, C, "Rút gọn phân số 12/18 được phân số tối giản nào?", "2/3", "6/9=concept_confuse; 4/6=concept_confuse; 3/4=concept_confuse", "Chia cả tử và mẫu cho 6");
  q("frac_basic", [4], 3, C, "Quy đồng mẫu số hai phân số 1/2 và 1/3 được", "3/6 và 2/6", "2/6 và 3/6=concept_confuse; 1/5 và 1/5=add_denominator; 2/4 và 2/6=concept_confuse");
  q("frac_basic", [4], 3, C, "Viết phân số 3/5 thành phân số có mẫu số 20 được", "12/20", "3/20=concept_confuse; 18/20=concept_confuse; 15/20=table_confuse", "Nhân cả tử và mẫu với 4");
  q("fraction_equiv", [4, 5], 3, C, "Phân số nào bằng 2/3?", "4/6", "3/4=concept_confuse; 4/5=concept_confuse; 2/6=concept_confuse");
  q("fraction_equiv", [4, 5], 3, F, "3/4 = __/12", "9", "11=concept_confuse; 6=concept_confuse; 15=concept_confuse", "4 × 3 = 12 nên 3 × 3 = 9");
  q("fraction_equiv", [4, 5], 3, C, "Phân số nào KHÔNG bằng 1/2?", "3/5", "3/6=concept_confuse; 5/10=concept_confuse; 4/8=concept_confuse");
  q("fraction_equiv", [4, 5], 3, F, "4/12 = 1/__", "3", "8=concept_confuse; 4=concept_confuse; 16=concept_confuse");

  /* ---- số đo góc ---- */
  q("angle_measure", [4, 5], 2, C, "Góc bẹt có số đo là", "180°", "90°=concept_confuse; 360°=concept_confuse; 120°=concept_confuse");
  q("angle_measure", [4, 5], 2, C, "Góc vuông có số đo là", "90°", "180°=concept_confuse; 45°=concept_confuse; 100°=concept_confuse");
  q("angle_measure", [4, 5], 3, W, "Tam giác có hai góc 50° và 60°. Góc thứ ba là bao nhiêu độ?",
    "70°", "110°=concept_confuse; 130°=concept_confuse; 120°=concept_confuse",
    "Tổng ba góc là 180° | 180° − 110° = 70°");
  q("angle_measure", [4, 5], 3, C, "Tổng bốn góc của một hình chữ nhật là", "360°", "180°=concept_confuse; 90°=concept_confuse; 270°=concept_confuse");
  q("angle_measure", [4, 5], 3, W, "Góc A là 40°, góc B gấp đôi góc A. Tổng hai góc A và B là bao nhiêu độ?",
    "120°", "80°=concept_confuse; 40°=concept_confuse; 160°=wrong_op",
    "B = 80° | 40° + 80° = 120°");

  /* ---- chu vi, diện tích, thể tích lớp 4–5 ---- */
  q("perimeter", [5], 3, W, "Hình chữ nhật dài 2,5 m, rộng 1,5 m. Chu vi là bao nhiêu mét?", "8", "3,75=formula_confuse; 4=formula_confuse; 5,5=formula_confuse", "(2,5 + 1,5) × 2 = 8");
  q("perimeter", [4, 5], 2, W, "Hình thoi có cạnh dài 7 cm. Chu vi hình thoi là bao nhiêu xăng-ti-mét?", "28", "14=formula_confuse; 49=formula_confuse; 21=formula_confuse");
  q("area_shape", [4, 5], 2, W, "Hình bình hành có đáy 12 cm, chiều cao 5 cm. Diện tích là bao nhiêu xăng-ti-mét vuông?", "60", "34=formula_confuse; 17=formula_confuse; 30=formula_confuse");
  q("area_shape", [5], 3, W, "Hình tam giác có đáy 10 cm, chiều cao 6 cm. Diện tích là bao nhiêu xăng-ti-mét vuông?",
    "30", "60=formula_confuse; 16=formula_confuse; 15=formula_confuse",
    "10 × 6 : 2 = 30");
  q("area_shape", [4, 5], 3, W, "Hình thoi có hai đường chéo 8 cm và 6 cm. Diện tích là bao nhiêu xăng-ti-mét vuông?", "24", "48=formula_confuse; 14=formula_confuse; 28=formula_confuse");
  q("area_shape", [4, 5], 3, W, "Mảnh đất hình chữ nhật dài 12 m, rộng 5 m. 1/3 diện tích trồng hoa. Diện tích trồng hoa là bao nhiêu mét vuông?",
    "20", "60=concept_confuse; 40=concept_confuse; 17=wrong_op",
    "12 × 5 = 60 | 60 : 3 = 20");
  q("volume_box", [5], 2, W, "Hộp chữ nhật dài 5 cm, rộng 4 cm, cao 3 cm. Thể tích là bao nhiêu xăng-ti-mét khối?", "60", "94=formula_confuse; 12=wrong_op; 20=formula_confuse", "5 × 4 × 3 = 60");
  q("volume_box", [5], 3, W, "Khối lập phương có cạnh 4 cm. Thể tích là bao nhiêu xăng-ti-mét khối?", "64", "16=formula_confuse; 12=formula_confuse; 96=formula_confuse", "4 × 4 × 4 = 64");
  q("volume_box", [5], 3, W, "Bể cá dài 50 cm, rộng 30 cm, cao 40 cm. Bể chứa tối đa bao nhiêu lít nước? (1 lít = 1000 cm³)",
    "60", "60000=unit_convert; 6=unit_convert; 600=unit_convert",
    "50 × 30 × 40 = 60000 cm³ = 60 lít");

  /* ---- số thập phân (lớp 5, dùng dấu phẩy) ---- */
  q("dec_add", [5], 1, F, "2,5 + 1,3 = ?", "3,8", "3,53=decimal_point; 1,2=wrong_op; 38=decimal_point");
  q("dec_add", [5], 1, F, "0,4 + 0,35 = ?", "0,75", "0,39=decimal_point; 7,5=place_value; 0,075=decimal_point");
  q("dec_add", [5], 2, F, "5,6 − 2,75 = ?", "2,85", "3,15=carry_error; 2,19=decimal_point; 3,85=carry_error", "5,60 − 2,75 = 2,85");
  q("dec_add", [5], 2, W, "Mua 1,5 kg táo và 2,25 kg cam. Tổng khối lượng là bao nhiêu ki-lô-gam?", "3,75", "2,40=decimal_point; 37,5=decimal_point; 3,70=decimal_point", "1,50 + 2,25 = 3,75");
  q("dec_add", [5], 3, W, "Sợi dây dài 12,5 m, cắt đi 3,75 m rồi cắt thêm 2,4 m. Còn lại bao nhiêu mét?",
    "6,35", "6,85=carry_error; 18,65=wrong_op; 8,75=concept_confuse",
    "12,5 − 3,75 = 8,75 | 8,75 − 2,4 = 6,35");
  q("dec_add", [5], 3, W, "An cao 1,45 m, Bình cao hơn An 0,08 m. Bình cao bao nhiêu mét?", "1,53", "2,25=decimal_point; 1,37=wrong_op; 1,46=decimal_point", "1,45 + 0,08 = 1,53");
  q("dec_muldiv", [5], 2, F, "0,5 × 8 = ?", "4", "40=decimal_point; 0,4=decimal_point; 0,04=decimal_point");
  q("dec_muldiv", [5], 2, F, "3,6 : 4 = ?", "0,9", "9=decimal_point; 0,09=decimal_point; 1,1=wrong_op");
  q("dec_muldiv", [5], 3, F, "2,4 × 1,5 = ?", "3,6", "36=decimal_point; 0,36=decimal_point; 3,9=wrong_op", "24 × 15 = 360, có 2 chữ số thập phân → 3,60");
  q("dec_muldiv", [5], 3, W, "Chai nước 1,5 lít, rót vào các cốc, mỗi cốc 0,25 lít. Rót được mấy cốc?", "6", "0,375=wrong_op; 1,75=wrong_op; 60=decimal_point", "1,5 : 0,25 = 6");
  q("dec_muldiv", [5], 3, W, "Mỗi mét vải giá 45 nghìn đồng. Mua 2,5 m vải phải trả bao nhiêu nghìn đồng?", "112,5", "1125=decimal_point; 11,25=decimal_point; 47,5=wrong_op", "45 × 2,5 = 112,5");

  /* ---- tỉ số phần trăm ---- */
  q("pct_of", [5], 1, C, "50% của 80 là bao nhiêu?", "40", "50=percent_misread; 160=percent_misread; 130=wrong_op");
  q("pct_of", [5], 2, C, "25% của 60 là bao nhiêu?", "15", "25=percent_misread; 240=percent_misread; 35=wrong_op", "25% = 1/4 | 60 : 4 = 15");
  q("pct_of", [5], 2, W, "Lớp có 40 bạn, 30% là học sinh giỏi. Có bao nhiêu bạn giỏi?", "12", "30=percent_misread; 28=percent_misread; 120=percent_misread", "40 × 30 : 100 = 12");
  q("pct_of", [5], 3, W, "Chiếc áo giá 200 nghìn đồng, được giảm giá 15%. Giá sau khi giảm là bao nhiêu nghìn đồng?",
    "170", "30=percent_misread; 230=wrong_op; 185=percent_misread",
    "Giảm: 200 × 15 : 100 = 30 | 200 − 30 = 170");
  q("pct_of", [5], 3, W, "Cửa hàng có 120 cái bánh, buổi sáng bán 75% số bánh, buổi chiều bán thêm 10 cái. Còn lại bao nhiêu cái bánh?",
    "20", "90=concept_confuse; 30=concept_confuse; 110=concept_confuse",
    "Sáng bán 90 | 120 − 90 − 10 = 20");
  q("pct_ratio", [5], 1, C, "Tỉ số phần trăm của 1 và 4 là", "25%", "4%=percent_misread; 40%=percent_misread; 250%=percent_misread", "1 : 4 = 0,25 = 25%");
  q("pct_ratio", [5], 2, W, "Lớp có 40 bạn, trong đó 20 bạn nữ. Tỉ số phần trăm số bạn nữ so với cả lớp là", "50%", "20%=percent_misread; 200%=percent_misread; 40%=percent_misread");
  q("pct_ratio", [5], 2, W, "Trong 50 quả có 10 quả hỏng. Quả hỏng chiếm bao nhiêu phần trăm?", "20%", "10%=percent_misread; 80%=concept_confuse; 500%=percent_misread");
  q("pct_ratio", [5], 3, W, "Lớp 5A có 12 bạn giỏi, 15 bạn khá, 3 bạn trung bình. Bạn giỏi chiếm bao nhiêu phần trăm cả lớp?",
    "40%", "12%=percent_misread; 80%=concept_confuse; 30%=percent_misread",
    "Cả lớp 30 bạn | 12 : 30 = 40%");
  q("pct_ratio", [5], 3, W, "Cửa hàng lãi 20 nghìn đồng khi bán hàng giá 80 nghìn đồng. Tiền lãi bằng bao nhiêu phần trăm giá bán?",
    "25%", "400%=percent_misread; 20%=percent_misread; 75%=concept_confuse");

  /* ---- tỉ số, tỉ lệ ---- */
  q("ratio_prop", [5], 2, C, "Tỉ số của 3 m và 12 m là", "1 : 4", "4 : 1=concept_confuse; 1 : 3=concept_confuse; 3 : 9=wrong_op");
  q("ratio_prop", [5], 2, W, "Một tá bút có 12 cây. 3 tá bút có bao nhiêu cây?", "36", "15=wrong_op; 4=wrong_op; 24=table_confuse");
  q("ratio_prop", [5], 2, W, "Mua 5 quyển vở hết 40 nghìn đồng. Mua 8 quyển vở như thế hết bao nhiêu nghìn đồng?",
    "64", "43=concept_confuse; 48=concept_confuse; 320=wrong_op",
    "1 quyển: 40 : 5 = 8 nghìn | 8 × 8 = 64");
  q("ratio_prop", [5], 3, W, "Ô tô đi 3 giờ được 150 km. Cứ đi nhanh như thế, 5 giờ đi được bao nhiêu ki-lô-mét?",
    "250", "152=concept_confuse; 750=wrong_op; 450=wrong_op",
    "1 giờ: 50 km | 50 × 5 = 250");
  q("ratio_prop", [5], 3, W, "4 người làm xong một việc trong 6 ngày. Nếu có 8 người làm (sức như nhau) thì xong trong mấy ngày?",
    "3", "12=concept_confuse; 2=off_by_one; 4=off_by_one",
    "Việc cần 24 ngày công | 24 : 8 = 3");
  q("ratio_prop", [5], 3, W, "Bản đồ tỉ lệ 1 : 1000, đoạn đường vẽ dài 5 cm. Thực tế đoạn đường dài bao nhiêu mét?",
    "50", "5000=unit_convert; 500=unit_convert; 5=unit_convert",
    "5 × 1000 = 5000 cm = 50 m");

  /* ---- chuyển động ---- */
  q("motion", [5], 2, W, "Xe đi với vận tốc 40 km/giờ trong 3 giờ. Quãng đường xe đi được là bao nhiêu ki-lô-mét?", "120", "43=wrong_op; 13=wrong_op; 80=table_confuse", "s = v × t = 40 × 3 = 120");
  q("motion", [5], 2, W, "Xe đi quãng đường 150 km hết 3 giờ. Vận tốc của xe là bao nhiêu ki-lô-mét một giờ?", "50", "450=formula_confuse; 153=wrong_op; 47=wrong_op", "v = s : t = 150 : 3 = 50");
  q("motion", [5], 3, W, "Quãng đường dài 90 km, xe đi với vận tốc 45 km/giờ. Xe đi hết mấy giờ?", "2", "0,5=formula_confuse; 4050=formula_confuse; 135=wrong_op", "t = s : v = 90 : 45 = 2");
  q("motion", [5], 3, W, "Xe máy khởi hành lúc 7 giờ, đến nơi lúc 9 giờ 30 phút, vận tốc 36 km/giờ. Quãng đường dài bao nhiêu ki-lô-mét?",
    "90", "72=concept_confuse; 108=concept_confuse; 126=off_by_one",
    "Thời gian 2,5 giờ | 36 × 2,5 = 90");
  q("motion", [5], 3, W, "Người đi xe đạp đi 12 km trong 45 phút. Vận tốc là bao nhiêu ki-lô-mét một giờ?",
    "16", "0,3=unit_convert; 540=formula_confuse; 57=wrong_op",
    "45 phút = 0,75 giờ | 12 : 0,75 = 16");
  q("motion_meet", [5], 2, W, "Hai người đi ngược chiều để gặp nhau, vận tốc 5 km/giờ và 4 km/giờ. Mỗi giờ hai người lại gần nhau thêm bao nhiêu ki-lô-mét?",
    "9", "1=wrong_op; 20=wrong_op; 4=concept_confuse");
  q("motion_meet", [5], 3, W, "Hai xe cách nhau 180 km, đi ngược chiều để gặp nhau với vận tốc 50 km/giờ và 40 km/giờ. Sau mấy giờ hai xe gặp nhau?",
    "2", "18=wrong_op; 3,6=concept_confuse; 4,5=concept_confuse",
    "Tổng vận tốc 90 | 180 : 90 = 2");
  q("motion_meet", [5], 3, W, "Xe A (60 km/giờ) đuổi theo xe B (45 km/giờ), B đi trước 30 km. Sau mấy giờ xe A đuổi kịp xe B?",
    "2", "0,5=concept_confuse; 0,29=wrong_op; 3=off_by_one",
    "Mỗi giờ A gần B 15 km | 30 : 15 = 2");

  /* ---- phân số: nhân, chia, hỗn số ---- */
  q("frac_muldiv", [5], 2, F, "2/3 × 3/4 = ? (viết dạng rút gọn)", "1/2", "5/7=add_denominator; 1/4=concept_confuse; 6/7=add_denominator", "6/12 = 1/2");
  q("frac_muldiv", [5], 2, F, "1/2 : 1/4 = ?", "2", "1/8=wrong_op; 1/2=concept_confuse; 4=concept_confuse", "Chia cho phân số là nhân với phân số đảo ngược: 1/2 × 4/1 = 2");
  q("frac_muldiv", [5], 3, W, "Tấm vải dài 3/4 m, may mỗi chiếc khăn hết 1/8 m. May được mấy chiếc khăn?", "6", "3/32=wrong_op; 5/8=wrong_op; 7/8=wrong_op", "3/4 : 1/8 = 3/4 × 8 = 6");
  q("frac_muldiv", [5], 3, W, "Có 20 kg gạo, 3/5 số gạo được chia đều vào 4 túi. Mỗi túi có bao nhiêu ki-lô-gam gạo?",
    "3", "12=concept_confuse; 5=concept_confuse; 15=concept_confuse",
    "20 × 3/5 = 12 | 12 : 4 = 3");
  q("mixed_num", [5], 2, C, "Viết phân số 7/3 thành hỗn số", "2 1/3", "1 2/3=concept_confuse; 2 2/3=concept_confuse; 3 1/3=concept_confuse", "7 : 3 = 2 dư 1");
  q("mixed_num", [5], 2, C, "Viết hỗn số 3 2/5 thành phân số", "17/5", "6/5=concept_confuse; 32/5=concept_confuse; 13/5=concept_confuse", "3 × 5 + 2 = 17");
  q("mixed_num", [5], 3, F, "1 1/2 + 2 1/4 = ?", "3 3/4", "3 2/6=add_denominator; 2 3/4=off_by_one; 4 1/4=off_by_one", "1 + 2 = 3 | 1/2 + 1/4 = 3/4");

  /* ---- biểu đồ hình quạt, trung bình cộng ---- */
  q("pie_chart", [5], 2, W, "Biểu đồ hình quạt: lớp 5A có 40 bạn, phần \"thích bóng đá\" chiếm 50%. Có bao nhiêu bạn thích bóng đá?", "20", "50=percent_misread; 10=read_chart; 80=percent_misread");
  q("pie_chart", [5], 3, C, "Biểu đồ hình quạt: màu xanh 40%, màu đỏ 35%, phần còn lại màu vàng. Màu vàng chiếm bao nhiêu phần trăm?",
    "25%", "75%=read_chart; 15%=read_chart; 5%=read_chart",
    "100% − 40% − 35% = 25%");
  q("pie_chart", [5], 3, W, "Biểu đồ hình quạt về 200 học sinh: phần \"đi bộ\" chiếm 15%. Có bao nhiêu học sinh đi bộ?",
    "30", "15=read_chart; 300=percent_misread; 185=percent_misread",
    "200 × 15 : 100 = 30");
  q("data_read", [4, 5], 2, W, "Điểm kiểm tra của 5 bạn: 6, 8, 7, 9, 10. Điểm trung bình cộng là bao nhiêu?", "8", "40=wrong_op; 10=read_chart; 7=read_chart", "Tổng 40 | 40 : 5 = 8");
  q("data_read", [4, 5], 2, W, "Nhiệt độ bốn ngày liền: 24°C, 26°C, 28°C, 30°C. Nhiệt độ trung bình mỗi ngày là bao nhiêu độ?", "27", "108=wrong_op; 28=off_by_one; 26=off_by_one", "108 : 4 = 27");
  q("data_read", [4, 5], 3, W, "Tháng 1 bán 120 cái, tháng 2 bán 150 cái, tháng 3 bán 90 cái. Trung bình mỗi tháng bán bao nhiêu cái?",
    "120", "360=wrong_op; 150=read_chart; 90=read_chart",
    "360 : 3 = 120");
  q("data_read", [4, 5], 3, W, "Tổ có 5 bạn, điểm trung bình là 8. Thêm bạn thứ sáu được 14 điểm. Điểm trung bình cả tổ bây giờ là bao nhiêu?",
    "9", "11=wrong_op; 8=concept_confuse; 10=off_by_one",
    "Tổng cũ 40 | (40 + 14) : 6 = 9");
})();

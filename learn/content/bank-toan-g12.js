/* Ngân hàng Toán lớp 1–2 (soạn tay, cần giáo viên duyệt). Dùng bq() của bank-toan-lib.js. */
(function () {
  var q = window.bq, W = "word_problem", C = "choose", F = "fill_blank"; q.tag = "a";

  /* ---- bài toán có lời văn cộng/trừ ---- */
  q("word_addsub", [1, 2], 1, W, "Mai có 6 bông hoa, Hà có 3 bông hoa. Cả hai bạn có mấy bông hoa?", "9", "3=wrong_op; 8=off_by_one; 10=off_by_one", "Cả hai bạn thì cộng | 6 + 3 = 9");
  q("word_addsub", [1, 2], 1, W, "Trên cây có 10 con chim, 4 con bay đi. Trên cây còn mấy con chim?", "6", "14=wrong_op; 5=off_by_one; 7=off_by_one", "Bay đi thì trừ | 10 − 4 = 6");
  q("word_addsub", [1, 2], 1, W, "Bình gấp được 7 con hạc giấy, Lan gấp được 5 con. Hai bạn gấp được tất cả bao nhiêu con?", "12", "2=wrong_op; 11=off_by_one; 13=off_by_one");
  q("word_addsub", [1, 2], 1, W, "Hộp có 13 cái bút, em lấy ra 5 cái. Trong hộp còn bao nhiêu cái bút?", "8", "18=wrong_op; 7=off_by_one; 9=off_by_one");
  q("word_addsub", [1, 2], 2, W, "Bể cá có 8 con cá vàng và 9 con cá đỏ. Bể có tất cả bao nhiêu con cá?", "17", "7=forget_carry; 16=off_by_one; 18=off_by_one", "8 + 9 = 17");
  q("word_addsub", [1, 2], 2, W, "Chị có 16 cái nơ, tặng em 7 cái. Chị còn lại bao nhiêu cái nơ?", "9", "23=wrong_op; 11=carry_error; 8=off_by_one", "16 − 7 = 9");
  q("word_addsub", [2], 2, W, "Buổi sáng bán được 25 quả dưa, buổi chiều bán được 18 quả. Cả ngày bán được mấy quả dưa?", "43", "7=wrong_op; 33=forget_carry; 42=off_by_one", "25 + 18 = 43");
  q("word_addsub", [2], 2, W, "Hùng có 32 viên bi, nhiều hơn Hà 9 viên bi. Hà có bao nhiêu viên bi?", "23", "41=wrong_op; 37=carry_error; 22=off_by_one", "Hà ít hơn nên trừ | 32 − 9 = 23");
  q("word_addsub", [2], 3, W, "Lớp 2A có 17 bạn nữ, số bạn nam ít hơn số bạn nữ 4 bạn. Lớp 2A có tất cả bao nhiêu bạn?",
    "30", "13=concept_confuse; 21=concept_confuse; 34=concept_confuse",
    "Nam: 17 − 4 = 13 | Tất cả: 17 + 13 = 30");
  q("word_addsub", [2], 3, W, "Bà hái 45 quả cam, cho hàng xóm 18 quả rồi hái thêm 20 quả. Bà có bao nhiêu quả cam?",
    "47", "63=wrong_op; 27=concept_confuse; 7=wrong_op",
    "45 − 18 = 27 | 27 + 20 = 47");
  q("word_addsub", [2], 3, W, "Nam có 28 nhãn vở, ít hơn Tú 7 nhãn vở. Tú có bao nhiêu nhãn vở?", "35", "21=wrong_op; 34=off_by_one; 36=off_by_one", "Tú nhiều hơn Nam nên cộng | 28 + 7 = 35");
  q("word_addsub", [2], 3, W, "Sợi dây đỏ dài 36 cm, sợi dây xanh ngắn hơn sợi dây đỏ 15 cm. Cả hai sợi dài bao nhiêu cm?",
    "57", "21=concept_confuse; 51=wrong_op; 72=concept_confuse",
    "Xanh: 36 − 15 = 21 | 36 + 21 = 57");

  /* ---- nhận biết hình ---- */
  q("shape_id", [1, 2], 1, C, "Mặt đồng hồ treo tường thường có hình gì?", "hình tròn", "hình vuông=concept_confuse; hình tam giác=concept_confuse; hình chữ nhật=concept_confuse");
  q("shape_id", [1, 2], 1, C, "Chiếc khăn quàng đỏ gấp lại như hình 🔺 thì có dạng hình gì?", "hình tam giác", "hình tròn=concept_confuse; hình vuông=concept_confuse; hình chữ nhật=concept_confuse");
  q("shape_id", [1, 2], 2, C, "Hình có 4 cạnh bằng nhau và 4 góc vuông là hình nào?", "hình vuông", "hình chữ nhật=concept_confuse; hình tam giác=concept_confuse; hình tròn=concept_confuse");
  q("shape_id", [1, 2], 2, C, "Hình có 4 góc vuông, hai cạnh dài bằng nhau và hai cạnh ngắn bằng nhau là hình nào?",
    "hình chữ nhật", "hình vuông=concept_confuse; hình tam giác=concept_confuse; hình tròn=concept_confuse");
  q("shape_id", [2], 3, C, "Cắt một tờ giấy hình vuông theo đường chéo, ta được hai hình gì?",
    "hai hình tam giác", "hai hình chữ nhật=concept_confuse; hai hình vuông=concept_confuse; hai hình tròn=concept_confuse");
  q("shape_id", [2], 3, C, "Hộp bút hình khối hộp chữ nhật có bao nhiêu mặt?", "6", "4=concept_confuse; 8=concept_confuse; 12=concept_confuse");

  /* ---- so sánh, đo độ dài ---- */
  q("measure_compare", [1, 2], 1, C, "Cây bút chì dài 9 cm, cây thước dài 15 cm. Vật nào dài hơn?",
    "cây thước", "cây bút chì=concept_confuse; bằng nhau=concept_confuse; không so sánh được=concept_confuse");
  q("measure_compare", [1, 2], 1, C, "Sợi dây A dài 12 cm, sợi dây B dài 8 cm. Sợi dây nào ngắn hơn?", "sợi dây B", "sợi dây A=concept_confuse; bằng nhau=concept_confuse; không biết=concept_confuse");
  q("measure_compare", [1, 2], 2, W, "Bàn học cao 60 cm, ghế cao 35 cm. Bàn cao hơn ghế bao nhiêu xăng-ti-mét?", "25", "95=wrong_op; 35=concept_confuse; 24=off_by_one", "60 − 35 = 25");
  q("measure_compare", [1, 2], 2, W, "Sợi dây xanh dài 40 cm, sợi dây đỏ dài hơn sợi dây xanh 15 cm. Dây đỏ dài bao nhiêu xăng-ti-mét?", "55", "25=wrong_op; 45=off_by_one; 65=off_by_one");
  q("measure_compare", [2], 3, C, "An cao 110 cm, Bình cao hơn An 6 cm, Chi thấp hơn An 4 cm. Ai cao nhất?",
    "Bình", "An=concept_confuse; Chi=concept_confuse; bằng nhau=concept_confuse",
    "Bình 116 cm, Chi 106 cm");
  q("measure_compare", [2], 3, W, "Bút dài 14 cm, bút chì ngắn hơn bút 3 cm. Bút chì dài bao nhiêu xăng-ti-mét?", "11", "17=wrong_op; 10=off_by_one; 12=off_by_one", "14 − 3 = 11");

  /* ---- giờ, ngày ---- */
  q("time_calc", [1, 2], 1, C, "Kim ngắn chỉ số 3, kim dài chỉ số 12. Đồng hồ chỉ mấy giờ?", "3 giờ", "12 giờ=concept_confuse; 3 giờ rưỡi=concept_confuse; 4 giờ=off_by_one");
  q("time_calc", [1, 2], 1, C, "Một tuần lễ có mấy ngày?", "7", "5=concept_confuse; 6=off_by_one; 8=off_by_one");
  q("time_calc", [1, 2], 2, C, "Hôm nay là thứ Ba. Ba ngày sau là thứ mấy?", "thứ Sáu", "thứ Năm=off_by_one; thứ Bảy=off_by_one; thứ Tư=concept_confuse", "Thứ Tư, Năm, Sáu");
  q("time_calc", [1, 2], 2, W, "Em đi học lúc 7 giờ sáng và tan học lúc 11 giờ trưa. Em ở trường bao nhiêu giờ?", "4 giờ", "18 giờ=wrong_op; 3 giờ=off_by_one; 5 giờ=off_by_one", "11 − 7 = 4");
  q("time_calc", [2], 3, W, "Phim bắt đầu lúc 8 giờ, chiếu 2 giờ, rồi mọi người ngồi lại 30 phút nữa mới về. Mọi người về lúc mấy giờ?",
    "10 giờ 30 phút", "10 giờ=concept_confuse; 9 giờ 30 phút=off_by_one; 11 giờ=off_by_one");
  q("time_calc", [3], 3, W, "Tháng Hai năm nay có 28 ngày, một tuần có 7 ngày. Tháng Hai có đúng mấy tuần?", "4", "3=off_by_one; 5=off_by_one; 7=concept_confuse", "28 : 7 = 4");

  /* ---- tiền ---- */
  q("money_calc", [1, 2], 1, W, "Em có 5 nghìn đồng, mua cái bút giá 2 nghìn đồng. Em còn mấy nghìn đồng?", "3", "7=wrong_op; 2=concept_confuse; 4=off_by_one");
  q("money_calc", [1, 2], 1, C, "Tờ 2000 đồng và tờ 5000 đồng cộng lại là bao nhiêu đồng?", "7000", "3000=wrong_op; 700=place_value; 70000=place_value");
  q("money_calc", [2], 2, W, "Mẹ mua 3 quyển vở, mỗi quyển 5 nghìn đồng. Mẹ phải trả bao nhiêu nghìn đồng?", "15", "8=wrong_op; 20=table_confuse; 14=off_by_one", "3 × 5 = 15");
  q("money_calc", [2], 2, W, "Em có 20 nghìn đồng, mua bút 8 nghìn đồng và thước 5 nghìn đồng. Em còn bao nhiêu nghìn đồng?",
    "7", "12=concept_confuse; 15=concept_confuse; 33=wrong_op",
    "20 − 8 − 5 = 7");
  q("money_calc", [2], 3, W, "Cái bánh 6 nghìn đồng, hộp sữa 7 nghìn đồng. Mua 2 cái bánh và 1 hộp sữa, đưa 20 nghìn đồng. Được trả lại bao nhiêu nghìn?",
    "1", "19=concept_confuse; 7=concept_confuse; 8=concept_confuse",
    "2 × 6 + 7 = 19 | 20 − 19 = 1");
  q("money_calc", [2], 3, W, "Mua 5 cái kẹo, mỗi cái 2 nghìn đồng, đưa cô bán hàng 20 nghìn đồng. Cô thối lại bao nhiêu nghìn đồng?",
    "10", "30=wrong_op; 9=off_by_one; 11=off_by_one",
    "5 × 2 = 10 | 20 − 10 = 10");

  /* ---- đọc bảng số liệu ---- */
  q("data_read", [1, 2], 1, C, "Rổ có 4 quả táo, 7 quả chuối và 3 quả cam. Loại quả nào ít nhất?", "cam", "táo=read_chart; chuối=read_chart; bằng nhau=read_chart");
  q("data_read", [1, 2], 1, W, "Có 5 bạn thích 🐶 và 8 bạn thích 🐱. Số bạn thích 🐱 nhiều hơn số bạn thích 🐶 bao nhiêu bạn?", "3", "13=wrong_op; 8=read_chart; 5=read_chart");
  q("data_read", [1, 2], 2, W, "Bãi xe có 12 xe đạp, 9 xe máy và 5 ô tô. Bãi có tất cả bao nhiêu xe?", "26", "21=read_chart; 25=off_by_one; 27=off_by_one", "12 + 9 + 5 = 26");
  q("data_read", [1, 2], 2, C, "Tuần này, thứ Hai vắng 2 bạn, thứ Ba vắng 0 bạn, thứ Tư vắng 3 bạn. Ngày nào vắng nhiều nhất?",
    "thứ Tư", "thứ Hai=read_chart; thứ Ba=read_chart; bằng nhau=read_chart");
  q("data_read", [2], 3, W, "Điểm của Lan là 15, Bình là 12, Chi là 18. Chi hơn Bình bao nhiêu điểm?", "6", "3=read_chart; 30=wrong_op; 7=off_by_one", "18 − 12 = 6");
  q("data_read", [2], 3, W, "Một tổ có số quyển sách: An 7, Bình 9, Chi 6, Dũng 8. Cả tổ có bao nhiêu quyển sách?", "30", "29=off_by_one; 31=off_by_one; 24=read_chart", "7 + 9 + 6 + 8 = 30");

  /* ---- số chưa biết, dãy số, giá trị chữ số ---- */
  q("unknown_num", [1, 2], 1, F, "7 + __ = 12", "5", "19=wrong_op; 4=off_by_one; 6=off_by_one");
  q("unknown_num", [2], 2, F, "__ − 8 = 17", "25", "9=wrong_op; 24=off_by_one; 26=off_by_one");
  q("unknown_num", [3], 3, C, "Tìm x biết x × 6 = 42", "7", "36=wrong_op; 8=table_confuse; 252=wrong_op");
  q("unknown_num", [3], 3, C, "Tìm x biết 56 : x = 8", "7", "448=wrong_op; 64=wrong_op; 6=table_confuse");
  q("pattern_seq", [1, 2], 1, F, "2, 4, 6, 8, __", "10", "9=pattern_miss; 12=pattern_miss; 16=pattern_miss");
  q("pattern_seq", [1, 2], 2, F, "5, 10, 15, 20, __, 30", "25", "22=pattern_miss; 24=pattern_miss; 21=pattern_miss");
  q("pattern_seq", [2, 3], 3, F, "1, 2, 4, 8, 16, __", "32", "24=pattern_miss; 20=pattern_miss; 31=pattern_miss", "Mỗi số gấp đôi số trước");
  q("place_value", [1, 2], 1, C, "Số 47 gồm mấy chục và mấy đơn vị?", "4 chục 7 đơn vị", "7 chục 4 đơn vị=place_value; 40 chục 7 đơn vị=place_value; 4 chục 70 đơn vị=place_value");
  q("place_value", [2], 2, C, "Chữ số 5 trong số 352 có giá trị là bao nhiêu?", "50", "5=place_value; 500=place_value; 52=place_value");
  q("place_value", [2, 3], 3, C, "Số gồm 6 trăm, 0 chục và 8 đơn vị viết là", "608", "680=place_value; 68=place_value; 6008=place_value");
})();

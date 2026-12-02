/* Đọc hiểu đoạn dài Tiếng Việt lớp 2–5 (đoạn tự viết, cần giáo viên duyệt). Kỹ năng reading_short; mỗi bộ: một đoạn + 3–4 câu hỏi (chi tiết, ý chính, từ ngữ, suy luận).
   Dạng dữ liệu: xem LEARN_BANK_PSG trong bank-tviet-util.js. Đoạn hiện trong khung riêng (learn/css/passage.css), các câu của một bộ ra liền nhau (engine/round.js). */
LEARN_BANK_PSG("read", [
  ["bong-ao-mua", [2, 3],
    "Sáng nay trời mưa rất to. Bống mặc áo mưa đi học. Đến cổng trường, Bống thấy bạn Mai quên mang áo mưa, đang đứng co ro dưới mái hiên. " +
    "Bống liền kéo Mai vào chung áo mưa với mình. Hai bạn cười vang, cùng chạy vào lớp. Cô giáo khen hai bạn biết giúp đỡ nhau.", [
      [1, "Theo đoạn văn, sáng nay thời tiết thế nào?", "Trời mưa to", ["Trời nắng gắt", "Trời nhiều gió", "Trời đầy sương"]],
      [1, "Bạn Mai đứng co ro ở đâu?", "Dưới mái hiên", ["Trong lớp học", "Ngoài sân trường", "Ở bến xe buýt"]],
      [2, "Bống đã làm gì để giúp Mai?", "Cho Mai chung áo mưa", ["Cho Mai mượn ô", "Gọi cô giáo ra đón", "Chạy về nhà lấy áo"]],
      [2, "Vì sao cô giáo khen hai bạn?", "Biết giúp đỡ nhau", ["Đến lớp rất sớm", "Học bài rất giỏi", "Không bị ướt mưa"]]]],
  ["meo-muop", [2, 3],
    "Nhà bà có một chú mèo tên là Mướp. Lông Mướp vàng như nắng, mắt xanh biếc. Ban ngày, Mướp nằm sưởi nắng ngoài hiên. " +
    "Ban đêm, Mướp canh cho lũ chuột không dám bén mảng vào bếp. Mỗi lần cháu về quê, Mướp lại chạy ra dụi vào chân, kêu “meo meo” thật dễ thương.", [
      [1, "Lông chú mèo Mướp có màu gì?", "Màu vàng", ["Màu đen", "Màu trắng", "Màu xám"]],
      [1, "Ban ngày, Mướp thường làm gì?", "Nằm sưởi nắng ở hiên", ["Đi bắt chuột ngoài vườn", "Chạy chơi trong bếp", "Ngủ trong chăn của bà"]],
      [2, "Ban đêm, việc làm của Mướp có ích gì?", "Xua chuột khỏi bếp", ["Gọi bà dậy sớm", "Trông nhà khỏi trộm", "Bắt cá ngoài ao"]],
      [3, "Khi cháu về quê, Mướp thể hiện tình cảm thế nào?", "Chạy ra dụi vào chân", ["Trốn vào gầm giường", "Nằm yên không để ý", "Bỏ chạy ra vườn"]]]],
  ["gio-ra-choi", [2, 3],
    "Giờ ra chơi, sân trường rộn ràng tiếng cười. Các bạn nam đá cầu ở góc sân, các bạn nữ nhảy dây dưới gốc phượng. " +
    "Riêng Hoa ngồi một mình trên ghế đá, tay ôm chân đau. Hồng thấy vậy liền chạy lại hỏi han, rồi dìu Hoa đến phòng y tế. Cô y tế xoa thuốc cho Hoa. Một lát sau, Hoa đã đỡ đau và nở nụ cười.", [
      [1, "Các bạn nữ chơi trò gì dưới gốc phượng?", "Nhảy dây", ["Đá cầu", "Kéo co", "Trốn tìm"]],
      [1, "Ai ngồi một mình trên ghế đá?", "Hoa", ["Hồng", "Cô y tế", "Một bạn nam"]],
      [2, "Khi thấy Hoa đau, Hồng đã làm gì?", "Dìu Hoa đến phòng y tế", ["Gọi mẹ Hoa đến đón", "Bỏ đi chơi nhảy dây", "Mách cô giáo chủ nhiệm"]],
      [3, "Vì sao cuối cùng Hoa nở nụ cười?", "Vì đã đỡ đau", ["Vì được nghỉ học", "Vì được bạn tặng quà", "Vì cô khen Hoa"]]]],
  ["soc-hat-de", [2, 3],
    "Mùa thu, sóc nâu chạy khắp rừng nhặt hạt dẻ. Nó cất hạt dẻ vào cái hốc trên cây sồi già để dành cho mùa đông. " +
    "Một hôm, sóc em ghé chơi, thấy kho hạt dẻ của anh thì thèm lắm. Sóc anh chia cho em một nửa và dặn: “Em nhớ ăn từ từ, kẻo hết trước khi xuân về.” Sóc em cảm ơn anh rối rít.", [
      [1, "Sóc nâu nhặt hạt dẻ vào mùa nào?", "Mùa thu", ["Mùa xuân", "Mùa hè", "Mùa đông"]],
      [1, "Sóc nâu cất hạt dẻ ở đâu?", "Trong hốc cây sồi", ["Dưới gốc thông", "Trong hang đất", "Trên mái nhà"]],
      [2, "Sóc anh chia cho sóc em bao nhiêu hạt dẻ?", "Một nửa", ["Tất cả", "Một phần ba", "Không chia"]],
      [3, "Vì sao sóc anh dặn em ăn từ từ?", "Để còn đủ ăn đến xuân", ["Để không bị đau bụng", "Vì hạt dẻ rất cứng", "Vì sợ có kẻ trộm"]]]],
  ["luong-rau-3b", [3, 4],
    "Đầu năm học, lớp 3B được cô giao chăm sóc một luống rau cải ở góc vườn trường. Các bạn chia nhau mỗi người một việc: Tú nhổ cỏ, Lan tưới nước, Hưng bón phân. " +
    "Sau hai tuần, những mầm xanh nhỏ xíu đã nhú lên. Sau một tháng, luống rau xanh mướt. Cả lớp hái rau tặng nhà bếp của trường, ai cũng tự hào vì mình đã góp sức.", [
      [1, "Lớp 3B được giao chăm sóc loại rau nào?", "Rau cải", ["Rau muống", "Rau dền", "Su hào"]],
      [2, "Bạn nào phụ trách việc tưới nước?", "Lan", ["Tú", "Hưng", "Cô giáo"]],
      [2, "Sau hai tuần, luống rau như thế nào?", "Có mầm xanh nhú lên", ["Đã có thể hái ăn", "Bị héo vì thiếu nước", "Chưa có gì cả"]],
      [3, "Vì sao ai trong lớp cũng thấy tự hào?", "Đã góp sức trồng rau", ["Thắng cuộc thi trồng cây", "Được cô tặng quà", "Hái được nhiều rau nhất"]]]],
  ["thu-vien", [3, 4, 5],
    "Thư viện trường em mở cửa vào các buổi chiều từ thứ Hai đến thứ Sáu, từ 15 giờ đến 17 giờ. Mỗi bạn được mượn tối đa hai quyển sách trong một tuần. " +
    "Nếu trả muộn, bạn sẽ không được mượn thêm sách trong tuần tiếp theo. Nhờ vậy, sách luôn đủ cho các bạn đọc. Tuần trước, bạn Linh mượn hai quyển truyện và đã trả đúng hẹn.", [
      [1, "Thư viện mở cửa vào buổi nào trong ngày?", "Buổi chiều", ["Buổi sáng", "Buổi tối", "Cả ngày"]],
      [2, "Mỗi tuần, một bạn được mượn nhiều nhất mấy quyển sách?", "Hai quyển", ["Một quyển", "Ba quyển", "Năm quyển"]],
      [2, "Mỗi buổi, thư viện mở cửa trong bao lâu?", "2 giờ", ["1 giờ", "3 giờ", "5 giờ"]],
      [3, "Nếu trả sách muộn thì bạn sẽ bị làm sao?", "Tuần sau không được mượn", ["Phải đóng tiền phạt", "Bị trừ điểm thi đua", "Phải đọc to trước lớp"]]]],
  ["song-que", [3, 4, 5],
    "Dòng sông quê em uốn lượn quanh làng như một dải lụa mềm. Mùa xuân, nước sông trong xanh, in bóng những hàng tre rì rào. " +
    "Mùa hè, lũ trẻ rủ nhau ra sông tắm mát, tiếng cười vang cả khúc sông. Mùa thu, mặt nước phẳng lặng, phản chiếu bầu trời cao. Dù đi xa, em vẫn luôn nhớ dòng sông hiền hòa ấy.", [
      [1, "Trong đoạn văn, dòng sông được ví với gì?", "Dải lụa mềm", ["Con rắn dài", "Chiếc gương lớn", "Con đường làng"]],
      [2, "Mùa hè, lũ trẻ thường làm gì ở sông?", "Rủ nhau tắm mát", ["Câu cá ở bờ", "Thả diều trên đê", "Chèo thuyền thi"]],
      [2, "Đoạn văn tả dòng sông theo trình tự nào?", "Theo các mùa trong năm", ["Từ thượng nguồn ra biển", "Từ sáng đến chiều tối", "Từ gần đến xa"]],
      [3, "Từ “hiền hòa” ở cuối đoạn nói lên điều gì về dòng sông?", "Êm đềm, dễ chịu", ["Chảy xiết, dữ dội", "Cạn nước, khô hạn", "Nhiều thác ghềnh"]]]],
  ["loi-hua-nam", [4, 5],
    "Nam hứa với em Bi sẽ dẫn em đi công viên vào Chủ nhật. Sáng Chủ nhật, trời đổ mưa lớn. Bi buồn thiu, ngồi bó gối bên cửa sổ. " +
    "Nam suy nghĩ một lát rồi lấy chăn, gối, truyện tranh dựng thành một “công viên” ngay giữa phòng khách. Hai anh em chơi đến tận trưa. Bi ôm chặt anh và nói: “Anh Nam là anh trai tuyệt nhất!”", [
      [1, "Vì sao Nam không thể dẫn Bi đi công viên?", "Vì trời mưa lớn", ["Vì Nam bị ốm", "Vì Nam quên lời hứa", "Vì công viên đóng cửa"]],
      [2, "Nam đã làm gì để em bớt buồn?", "Dựng công viên trong nhà", ["Mua đồ chơi mới cho em", "Dẫn em đi dưới mưa", "Kể chuyện cho em ngủ"]],
      [2, "Việc làm của Nam cho thấy Nam là người thế nào?", "Biết giữ lời, thương em", ["Hay nổi nóng", "Thích chơi một mình", "Không thích mưa"]],
      [3, "Câu nói cuối của Bi thể hiện cảm xúc gì?", "Vui và biết ơn anh", ["Giận vì phải ở nhà", "Lo lắng vì trời mưa", "Chán vì chơi lâu"]]]],
  ["ong-mat", [4, 5],
    "Ong mật sống thành đàn, mỗi đàn có một ong chúa, vài trăm ong đực và hàng chục nghìn ong thợ. Ong thợ làm nhiều việc nhất: đi tìm hoa, hút mật, xây tổ và nuôi ấu trùng. " +
    "Khi tìm được nơi có nhiều hoa, ong thợ bay về nhảy một điệu múa đặc biệt để báo cho cả đàn biết. Nhờ thế, đàn ong luôn có đủ mật để sống qua mùa đông.", [
      [1, "Trong một đàn ong mật, loại ong nào đông nhất?", "Ong thợ", ["Ong chúa", "Ong đực", "Ong bắp cày"]],
      [2, "Ong thợ báo tin nơi có nhiều hoa bằng cách nào?", "Nhảy một điệu múa", ["Phát ra tiếng kêu to", "Để lại mùi trên đường", "Đậu lên người ong chúa"]],
      [2, "Việc nào sau đây được nhắc đến là việc của ong thợ?", "Xây tổ", ["Săn bắt sâu bọ", "Trồng hoa quanh tổ", "Dệt mạng nhện"]],
      [3, "Nhờ điệu múa của ong thợ, cả đàn có lợi ích gì?", "Luôn có đủ mật qua đông", ["Không bị kẻ thù tấn công", "Tìm được ong chúa mới", "Xây tổ nhanh hơn"]]]],
  ["cho-noi", [4, 5],
    "Ở miền Tây Nam Bộ, có những khu chợ họp ngay trên sông gọi là chợ nổi. Từ tờ mờ sáng, hàng trăm chiếc ghe, xuồng đã tụ lại, chất đầy dưa hấu, bưởi, xoài và rau củ. " +
    "Mỗi chiếc ghe có một cây sào cao, treo mẫu hàng để khách nhìn từ xa biết ghe bán gì. Người mua kẻ bán trò chuyện rôm rả, tạo nên cảnh chợ sông độc đáo.", [
      [1, "Chợ nổi họp ở đâu?", "Ngay trên sông", ["Trên bãi biển", "Ở ven đường quốc lộ", "Trong sân đình làng"]],
      [2, "Chợ nổi bắt đầu họp vào lúc nào?", "Từ tờ mờ sáng", ["Giữa trưa nắng", "Lúc chiều tà", "Vào ban đêm"]],
      [2, "Vì sao mỗi ghe treo mẫu hàng trên cây sào?", "Để khách ở xa nhìn thấy", ["Để trang trí cho đẹp", "Để hàng không bị ướt", "Để báo giờ họp chợ"]],
      [3, "Từ nào gần nghĩa với “độc đáo” trong đoạn văn?", "Đặc biệt, hiếm có", ["Giản dị, quen thuộc", "Cũ kĩ, lạc hậu", "Đông đúc, ồn ào"]]]],
  ["chim-se", [4, 5],
    "Cánh đồng lúa nứt nẻ vì hạn hán. Chim sẻ nhỏ ngậm từng giọt nước ở con suối xa, bay về rưới lên lúa. " +
    "Bầy quạ cười chê: “Một giọt nước thì cứu được gì?” Sẻ đáp: “Tôi không cứu được cả cánh đồng, nhưng tôi không thể đứng nhìn.” " +
    "Thấy vậy, dân làng kéo nhau ra, người gánh nước, người đào mương. " +
    "Chẳng bao lâu, lúa xanh trở lại.", [
      [1, "Vì sao cánh đồng lúa bị nứt nẻ?", "Vì hạn hán", ["Vì bị bão", "Vì sâu bệnh", "Vì thiếu phân bón"]],
      [1, "Chim sẻ lấy nước ở đâu?", "Ở con suối xa", ["Ở giếng làng", "Từ mưa rơi", "Ở ao gần đồng"]],
      [3, "Lời đáp của sẻ cho thấy sẻ là con vật thế nào?", "Bền chí, không bỏ mặc", ["Hay khoe khoang", "Sợ bầy quạ", "Chỉ nghĩ đến mình"]],
      [3, "Câu chuyện muốn khuyên chúng ta điều gì?", "Việc nhỏ cũng có ích", ["Đừng nghe lời người khác", "Nên chờ trời mưa", "Chim sẻ giỏi hơn quạ"]]]]
]);

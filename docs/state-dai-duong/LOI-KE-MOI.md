# Đại Dương: bản nháp lời kể mới (chờ duyệt)

Mốc: xong 27/27 mục (intro, zone-sang, zone-chang-vang, zone-nua-dem, zone-vuc-tham, zone-ranh, sp-ca-he-ocellaris, sp-rua-bien-xanh, sp-manta-rif, sp-ca-heo-mui-chai, sp-ca-voi-lung-gu, sp-ca-voi-xanh, sp-muc-khong-lo, sp-ca-nha-tang, sp-ca-quy-den, sp-bach-tuoc-dumbo, sp-ca-oc-mariana, sp-amphipod-hirondellea, sp-ca-map-trang, sp-ca-map-chop-den, sp-chim-canh-cut-chau-phi, kid-intro, kid-zone-sang, kid-zone-chang-vang, kid-zone-nua-dem, kid-zone-vuc-tham, kid-zone-ranh).
Còn lại: không.
Bước kế: người dùng duyệt; duyệt rồi mới đưa vào scripts/daiduong/narration-src.js, chạy build-narration.js, sinh lại CẢ HAI giọng.

Bản nháp máy đọc: `loi-ke-moi.json`. Chưa sửa gì trong landing/ (mp3 cũ vẫn khớp chữ cũ).

## Lưu ý cho người duyệt

- 6 mục `kid-*` là bản cho bé (nguồn ghi "1 câu ngắn"): chỉ làm mềm thành 2 câu ngắn, KHÔNG kéo lên 40-70 từ.
- Mỗi đoạn trong JSON là một phần tử; mục có 3 câu là 1 đoạn, 4 câu là 2 đoạn.

### Dữ kiện nghi ngờ (chưa sửa, bản mới vẫn giữ như cũ)

1. `sp-chim-canh-cut-chau-phi`: species.json nói vệt móng ngựa "giống dấu vân tay riêng". Theo hiểu biết chung (chưa tra nguồn), dấu nhận dạng từng con là các đốm đen trên bụng, còn vệt móng ngựa con nào cũng có. Cần kiểm.
2. `sp-muc-khong-lo`: "mắt lớn nhất giới động vật". Nhiều nguồn gán kỷ lục cho mực colossal (Mesonychoteuthis) (nhớ từ kiến thức chung, chưa tra). Cần kiểm.
3. `zone-chang-vang`: vi đọc "một trăm lẻ một" lần khí quyển (đúng zones.json), en nói "about one hundred". Lệch nhẹ, không sai.
4. `zone-ranh`: bản en cũ thiếu số áp suất; bản mới thêm "more than a thousand times" theo zones.json (tối đa 1100 atm) cho khớp vi. Tương tự zone-sang en thêm "twenty one".
5. `sp-bach-tuoc-dumbo`: 6957 m thuộc dải rãnh (hadal) trong khi species.json xếp loài ở vùng vực thẳm. Không mâu thuẫn lớn, nhưng nên biết.

## intro

**Cũ (vi):** Chào mừng bạn đến với đại dương. Hôm nay mình sẽ cùng lặn từ mặt nước xuống tận đáy rãnh sâu hơn mười nghìn mét. Càng xuống sâu càng tối, càng lạnh, và những sinh vật càng kỳ lạ. Sẵn sàng chưa nào?

**Mới (vi):** Trước mặt chúng ta là đại dương, nhìn từ trên thì chỉ thấy một màu xanh phẳng lặng trải dài. Nhưng hôm nay mình sẽ cùng bạn lặn từ mặt nước xuống tận đáy một rãnh biển sâu hơn mười nghìn mét.

Càng xuống, trời càng tối và nước càng lạnh, còn cư dân ở đó thì mỗi lúc một lạ lùng hơn. Bạn sẵn sàng chưa?

**Cũ (en):** Welcome to the ocean. Today we will dive from the surface all the way down to a trench more than ten thousand meters deep. The deeper we go, the darker and colder it gets, and the stranger the animals become. Ready?

**Mới (en):** From above, the ocean looks like one calm sheet of blue that stretches as far as you can see. Today we will slip beneath it and dive all the way down to a trench more than ten thousand meters deep.

With every step down it grows darker and colder, and the animals we meet become stranger and stranger. Are you ready?

## zone-sang

**Cũ (vi):** Đây là vùng ánh sáng, từ mặt nước đến hai trăm mét. Nắng còn đủ mạnh để tảo quang hợp, nên nơi đây đầy sự sống. Nước ấm lạnh khác nhau, ước tính từ âm hai đến ba mươi độ. Áp suất còn nhẹ, tối đa khoảng hai mươi mốt lần khí quyển. Bạn sẽ gặp cá hề, rùa biển, cá heo và cả cá voi.

**Mới (vi):** Hành trình bắt đầu ở vùng ánh sáng, từ mặt biển xuống hai trăm mét, nơi nắng còn đủ mạnh cho tảo quang hợp. Cá hề, rùa biển, cá heo, cả cá voi đều có mặt.

Nước ước tính có chỗ lạnh tới âm hai độ, có chỗ ấm đến ba mươi độ. Áp suất thì còn nhẹ, nhiều nhất khoảng hai mươi mốt lần khí quyển.

**Cũ (en):** This is the sunlight zone, from the surface down to two hundred meters. There is plenty of light, so life is everywhere. The temperature is estimated at minus two to thirty degrees, and pressure is still gentle. You will meet clownfish, sea turtles, dolphins, and even whales.

**Mới (en):** Our journey begins in the sunlight zone, the layer from the surface down to two hundred meters, where there is still enough light for algae to grow. That is why clownfish, sea turtles, dolphins and even mighty whales can all be found here.

The water is estimated to range from minus two to thirty degrees. Pressure is still gentle, about twenty one times that of the air at most.

## zone-chang-vang

**Cũ (vi):** Chúng ta xuống vùng chạng vạng, từ hai trăm đến một nghìn mét. Ánh sáng mờ dần, quá yếu để quang hợp. Nước mát hơn, ước tính từ bốn đến hai mươi độ. Áp suất tăng lên tới khoảng một trăm lẻ một lần khí quyển. Ở đây có mực khổng lồ với đôi mắt to như chiếc đĩa ăn.

**Mới (vi):** Quá hai trăm mét là vùng chạng vạng, kéo đến một nghìn mét, nắng nhạt tới mức tảo không quang hợp nổi. Nước ước tính từ bốn đến hai mươi độ, áp suất tăng tới khoảng một trăm lẻ một lần khí quyển. Trong khung cảnh mờ mờ ấy có loài mực khổng lồ, mỗi con mắt của nó to như một chiếc đĩa ăn.

**Cũ (en):** Now we enter the twilight zone, from two hundred to one thousand meters. The light fades. The water is cooler, estimated at four to twenty degrees, and pressure climbs to about one hundred times the air. This is home to the giant squid, with eyes as big as dinner plates.

**Mới (en):** From two hundred to one thousand meters lies the twilight zone, where daylight is too weak for algae. The water is estimated at four to twenty degrees, and pressure climbs to about one hundred times that of the air. Somewhere in this dim blue lives the giant squid, and each of its eyes is about as big as a dinner plate.

## zone-nua-dem

**Cũ (vi):** Đây là vùng nửa đêm, từ một nghìn đến bốn nghìn mét. Hoàn toàn tối, chỉ còn ánh sáng do chính sinh vật tự phát ra. Nước rất lạnh, ước tính từ một đến bốn độ. Áp suất khoảng bốn trăm lần khí quyển. Cá nhà táng lặn xuống đây săn mực, còn cá quỷ đen thì thắp chiếc cần câu phát sáng.

**Mới (vi):** Từ một nghìn đến bốn nghìn mét là vùng nửa đêm, không chút nắng nào lọt tới, nước ước tính chỉ từ một đến bốn độ. Áp suất khoảng bốn trăm lần khí quyển, vậy mà cá nhà táng vẫn lặn xuống săn mực. Trong bóng đen loé lên một đốm sáng, có khi là cần câu của cá quỷ đen.

**Cũ (en):** This is the midnight zone, from one thousand to four thousand meters. It is completely dark, except for light made by animals. The water is very cold, estimated at one to four degrees, and pressure reaches about four hundred times the air. Sperm whales dive here to hunt squid.

**Mới (en):** From one thousand to four thousand meters lies the midnight zone, with no sunlight at all and water estimated at one to four degrees. Pressure is about four hundred times that of the air, yet sperm whales dive here to hunt squid. A small light blinks in the blackness, perhaps the glowing fishing rod of a black seadevil.

## zone-vuc-tham

**Cũ (vi):** Tiếp theo là vùng vực thẳm, từ bốn nghìn đến sáu nghìn mét. Tối hoàn toàn và lạnh, ước tính chỉ từ một đến ba độ. Áp suất lên tới khoảng sáu trăm lần khí quyển. Ở đây có bạch tuộc Dumbo, với đôi vây như tai voi, bơi nhẹ nhàng trên đáy biển.

**Mới (vi):** Giờ ta đã ở vùng vực thẳm, sâu từ bốn nghìn đến sáu nghìn mét, bốn bề tối đen và nước chỉ chừng một đến ba độ. Áp suất lên tới khoảng sáu trăm lần khí quyển, nghe qua tưởng chẳng ai chịu nổi. Thế mà bạch tuộc Dumbo vẫn thong thả bơi trên đáy biển, khẽ vẫy đôi vây trông hệt hai cái tai voi.

**Cũ (en):** Next is the abyssal zone, from four thousand to six thousand meters. It is completely dark and cold, estimated at only one to three degrees. Pressure rises to about six hundred times the air around us. Here lives the Dumbo octopus, with fins like elephant ears, gliding gently over the seafloor.

**Mới (en):** We have now reached the abyssal zone, between four thousand and six thousand meters, where everything is black and the water is only about one to three degrees. Pressure rises to roughly six hundred times that of the air, which sounds impossible to live with. Yet the little Dumbo octopus glides calmly over the seafloor, flapping two fins that look just like the ears of an elephant.

## zone-ranh

**Cũ (vi):** Cuối cùng là vùng rãnh đại dương, sâu từ sáu nghìn đến mười một nghìn mét. Tối, lạnh, áp suất ước tính tới hơn một nghìn lần khí quyển. Vậy mà sự sống vẫn có mặt. Cá ốc Mariana đã được quay ở tám nghìn một trăm bảy mươi tám mét, còn giáp xác amphipod được bắt ở gần mười một nghìn mét.

**Mới (vi):** Chặng cuối là vùng rãnh, từ sáu nghìn đến mười một nghìn mét, tối, lạnh, áp suất ước tính hơn một nghìn lần khí quyển. Bạn đoán xem ai sống nổi ở đây? Người ta đã quay được cá ốc Mariana ở tám nghìn một trăm bảy mươi tám mét, và còn bắt được giáp xác amphipod ở gần mười một nghìn mét.

**Cũ (en):** Finally, the trench zone, from six thousand to eleven thousand meters deep. It is dark and cold, with enormous pressure. Yet life is still here. The Mariana snailfish was filmed at eight thousand one hundred and seventy eight meters, and an amphipod was found near eleven thousand.

**Mới (en):** Our last stop is the trench zone, six thousand to eleven thousand meters down, dark, cold and under more than a thousand times the pressure of the air. Who could possibly live here? Cameras have filmed the Mariana snailfish at eight thousand one hundred and seventy eight meters, and a small amphipod has been collected from close to eleven thousand meters down.

## sp-ca-he-ocellaris

**Cũ (vi):** Cá hề cam sống giữa những cánh hải quỳ. Lớp nhầy trên da giúp bạn nhỏ này không bị chích. Trong mỗi nhóm, con to nhất là cá cái đấy. Bạn có thể gặp chúng ở rạn san hô Nha Trang.

**Mới (vi):** Trên rạn san hô nông, hải quỳ đung đưa theo dòng nước, còn chú cá hề cam cứ thoải mái chui ra chui vào. Bí quyết nằm ở lớp nhầy trên da, nhờ nó mà chú không bị hải quỳ chích.

Điều bất ngờ là trong mỗi nhóm, con to nhất lại là cá cái. Ở nước mình, bạn có thể gặp chúng tại rạn san hô Nha Trang.

**Cũ (en):** The clown anemonefish lives among sea anemones. A slimy layer on its skin keeps this little fish safe from the stings. In every group, the biggest fish is the female! You can find them on the coral reefs around Nha Trang.

**Mới (en):** On a shallow reef, the arms of a sea anemone sway with the current while a little clownfish darts happily in and out. Its secret is a slimy layer on the skin that keeps it safe from the stings.

Here is the surprise: in every group, the biggest fish is the female. In Vietnam, you can meet these clownfish on the coral reefs around Nha Trang.

## sp-rua-bien-xanh

**Cũ (vi):** Rùa biển xanh là loài rùa biển duy nhất ăn cỏ và tảo khi lớn. Rùa mẹ luôn quay về bãi cát gần nơi mình nở để đẻ trứng. Ở Việt Nam, bạn có thể thấy chúng ở Côn Đảo.

**Mới (vi):** Trên bãi cỏ biển, một chú rùa xanh chậm rãi gặm bữa trưa, bởi đây là loài rùa biển duy nhất chuyên ăn cỏ và tảo khi đã lớn. Đến mùa sinh nở, rùa mẹ lại tìm về bãi cát gần nơi chính nó từng chui ra khỏi trứng. Ở Việt Nam, Côn Đảo là nơi rùa xanh lên đẻ.

**Cũ (en):** The green turtle is the only sea turtle that mainly eats plants when it grows up. Mother turtles return to the sandy beach near where they hatched to lay their eggs. In Vietnam, you can find them on Con Dao.

**Mới (en):** Over a meadow of seagrass, a green turtle slowly munches its lunch, for it is the only sea turtle that mainly eats plants once it is grown. A mother turtle does something remarkable: when it is time to lay eggs, she returns to a sandy beach near the place where she herself hatched. In Vietnam, green turtles nest on Con Dao.

## sp-manta-rif

**Cũ (vi):** Cá đuối manta bơi như đang bay dưới nước. Nó lọc sinh vật phù du bằng cách há miệng thật to, và không hề chích người. Mỗi con có mẫu đốm trên bụng khác nhau, như dấu vân tay vậy.

**Mới (vi):** Một bóng lớn lướt trên rạn, đôi cánh vỗ nhịp nhàng như đang bay, đó là cá đuối manta. To thế nhưng nó chỉ há miệng thật rộng lọc sinh vật phù du, và không hề chích người. Lật bụng nó lên, bạn sẽ thấy những đốm riêng của từng con, giống như dấu vân tay để các nhà khoa học nhận mặt.

**Cũ (en):** The manta ray swims as if it were flying underwater. It filters tiny plankton by opening its big mouth, and it never stings people. Every manta has a different spot pattern on its belly, just like a fingerprint.

**Mới (en):** A wide dark shape sweeps over the reef, beating its wings so smoothly that it seems to be flying, and this is a manta ray. Despite its size, it simply opens its big mouth to strain tiny plankton from the water, and it never stings people. Look at its belly and you will find a spot pattern all its own, which scientists use like a fingerprint.

## sp-ca-heo-mui-chai

**Cũ (vi):** Cá heo mũi chai dùng tiếng vang để nhìn bằng đôi tai. Mỗi bạn có một tiếng huýt riêng, như một cái tên. Cá heo thở bằng phổi nên phải nổi lên mặt nước để hít thở.

**Mới (vi):** Cá heo mũi chai có một cách nhìn rất lạ. Nó phát ra âm thanh rồi nghe tiếng vọng lại, thành thử đôi tai cũng làm được việc của đôi mắt.

Thú vị hơn nữa, mỗi con có một tiếng huýt riêng chẳng khác gì tên gọi. Dù bơi giỏi đến đâu, chúng vẫn thở bằng phổi nên phải ngoi lên mặt nước lấy hơi.

**Cũ (en):** The bottlenose dolphin uses echoes to see with its ears. Each dolphin has its own whistle, like a name. Dolphins breathe with lungs, so they must come up to the surface for air.

**Mới (en):** A bottlenose dolphin sends out sounds and listens for the echoes that bounce back, so in a way it can see with its ears. Even better, every dolphin has its own special whistle, which works a lot like a name. And although it is such a fine swimmer, it breathes with lungs and has to come up to the surface for air.

## sp-ca-voi-lung-gu

**Cũ (vi):** Cá voi lưng gù là ca sĩ của đại dương. Cá voi đực hát những bài rất dài, và cả đàn cùng đổi bài hát theo thời gian. Có đàn bơi tới khoảng tám nghìn ki lô mét cho mỗi chuyến đi.

**Mới (vi):** Dưới làn nước xanh vang lên một khúc hát dài của chàng cá voi lưng gù. Lạ nhất là bài hát ấy không giữ nguyên, cả đàn cứ cùng nhau đổi dần giai điệu. Chúng còn đi rất xa, có đàn bơi tới khoảng tám nghìn ki lô mét mỗi chuyến, từ nơi kiếm ăn đến nơi sinh con.

**Cũ (en):** The humpback whale is the singer of the ocean. Males sing very long songs, and the whole group slowly changes its tune over time. Some groups swim up to about eight thousand kilometers on each journey.

**Mới (en):** A long song drifts through the blue water, and the singer is a male humpback whale. The strangest part is that the song does not stay the same, because the whole group slowly changes its tune as time goes by. These whales are great travelers too, with some groups swimming up to about eight thousand kilometers between their feeding grounds and the places where they have their young.

## sp-ca-voi-xanh

**Cũ (vi):** Cá voi xanh là loài động vật lớn nhất từng được biết trên Trái Đất. Con lớn nhất ăn khoảng sáu tấn nhuyễn thể mỗi ngày. Tiếng kêu của nó vang rất xa dưới nước.

**Mới (vi):** Từ xa, một thân hình dài chừng ba mươi mét hiện dần ra trong làn nước. Đó là cá voi xanh, loài động vật lớn nhất từng được biết trên Trái Đất.

Bất ngờ là thức ăn của nó chỉ là nhuyễn thể nhỏ xíu, con lớn nhất ăn khoảng sáu tấn mỗi ngày. Khi nó cất tiếng gọi, âm thanh truyền đi rất xa dưới nước.

**Cũ (en):** The blue whale is the largest animal known to have ever lived on Earth. The biggest ones eat about six tons of krill every day. Its calls travel very far underwater.

**Mới (en):** Picture an enormous body about thirty meters long slowly appearing out of the haze. This is the blue whale, the largest animal known to have ever lived on Earth.

Surprisingly, this giant lives on tiny shrimp-like krill, and the biggest ones eat about six tons of them every day. When it calls, the sound travels very far underwater.

## sp-muc-khong-lo

**Cũ (vi):** Mực khổng lồ có đôi mắt lớn nhất trong thế giới động vật, rộng cỡ chiếc đĩa ăn. Cho đến năm hai nghìn không trăm mười hai, chưa ai quay được nó đang sống ngoài tự nhiên. Kẻ săn nó hiếm hoi là cá nhà táng.

**Mới (vi):** Trong làn nước mờ tối có một con mắt rộng cỡ chiếc đĩa ăn đang mở to. Đó là mắt của mực khổng lồ, thuộc hàng lớn nhất trong thế giới động vật.

To thế mà nó giấu mình rất kỹ, mãi đến năm hai nghìn không trăm mười hai mới có người quay được nó sống ngoài tự nhiên. Một trong số ít kẻ dám săn nó là cá nhà táng.

**Cũ (en):** The giant squid has the biggest eyes in the animal kingdom, about the size of a dinner plate. Until the year twenty twelve, nobody had filmed one alive in the wild. One of its few hunters is the sperm whale.

**Mới (en):** In the gloomy water, an eye as wide as a dinner plate stares out. It belongs to the giant squid, whose eyes are among the biggest in the animal kingdom.

For such a large animal it hides remarkably well, and nobody managed to film one alive in the wild until the year twenty twelve. One of the few hunters that dares to chase it is the sperm whale.

## sp-ca-nha-tang

**Cũ (vi):** Cá nhà táng là thợ lặn giỏi. Nó thường lặn tới khoảng sáu trăm mét, và nín thở tới bốn mươi lăm phút. Nó chỉ có một lỗ thở, nằm lệch về bên trái đầu.

**Mới (vi):** Hít một hơi trên mặt biển, cá nhà táng chúc cái đầu to xuống và bắt đầu chuyến đi săn. Nó thường lặn tới khoảng sáu trăm mét và nín thở đến bốn mươi lăm phút, dài cỡ một tiết học. Lúc nó ngoi lên, hãy nhìn kỹ: chỉ có một lỗ thở, lại nằm lệch sang trái đầu.

**Cũ (en):** The sperm whale is a champion diver. It often dives to about six hundred meters and can stay down for up to forty five minutes. It has just one blowhole, off to the left side of its head.

**Mới (en):** After taking a breath at the surface, the sperm whale tips its great head downward and sets off to hunt. It often dives to about six hundred meters and can hold its breath for up to forty five minutes, about as long as a school lesson. When it comes back up, look closely: it has only one blowhole, and that sits off to the left side of its head.

## sp-ca-quy-den

**Cũ (vi):** Cá quỷ đen cái có một chiếc cần câu phát sáng nhờ vi khuẩn, để nhử mồi trong bóng tối. Cá đực chỉ nhỏ cỡ vài xăng ti mét. Miệng và bụng nó giãn ra để nuốt được con mồi rất to.

**Mới (vi):** Một đốm sáng nhỏ lắc lư trong bóng tối, con mồi tò mò bơi lại mà không biết cá quỷ đen đang chờ. Chiếc cần câu ấy là của cá cái, sáng được nhờ vi khuẩn.

Cá đực thì bé hơn nhiều, chỉ vài xăng ti mét. Còn cá cái có miệng và bụng giãn rộng, nuốt trọn được cả con mồi rất to.

**Cũ (en):** The female black seadevil has a fishing rod that glows thanks to bacteria, luring prey in the dark. The male is only a few centimeters long. Its mouth and belly stretch to swallow very big meals.

**Mới (en):** A tiny light bobs in the thick darkness, and a curious animal swims closer without noticing the jaws of a black seadevil waiting behind it. Only the female carries this fishing rod, and it glows thanks to bacteria.

The male is far smaller, just a few centimeters long. The female has a mouth and belly that stretch so wide she can swallow very big meals.

## sp-bach-tuoc-dumbo

**Cũ (vi):** Bạch tuộc Dumbo có hai chiếc vây trên đầu trông như tai voi Dumbo, và nó dùng chúng để bơi. Một bạn Dumbo đã được quay ở sâu sáu nghìn chín trăm năm mươi bảy mét trong Rãnh Java, là bạch tuộc sâu nhất từng ghi nhận.

**Mới (vi):** Một chú bạch tuộc nhỏ lơ lửng gần đáy, vẫy hai chiếc vây trên đầu để bơi. Trông chúng giống tai voi con Dumbo quá, thế là chú có luôn cái tên ấy.

Dáng hiền vậy thôi mà giỏi lặn lắm. Một chú Dumbo từng được quay ở sáu nghìn chín trăm năm mươi bảy mét trong Rãnh Java, sâu nhất trong giới bạch tuộc từng ghi nhận.

**Cũ (en):** The Dumbo octopus has two fins on its head that look like Dumbo's ears, and it uses them to swim. One Dumbo was filmed at six thousand nine hundred and fifty seven meters in the Java Trench, the deepest octopus on record.

**Mới (en):** A small octopus hovers near the bottom, flapping two fins on its head to swim along. They look so much like the ears of Dumbo the little elephant that the animal was named after him. It may look gentle, but one Dumbo was filmed at six thousand nine hundred and fifty seven meters in the Java Trench, deeper than any other octopus on record.

## sp-ca-oc-mariana

**Cũ (vi):** Cá ốc Mariana sống ở sâu hơn sáu nghìn mét, nơi áp suất cực lớn. Thân nó mềm, trong mờ, không có vảy cứng. Nó săn những con giáp xác nhỏ dưới đáy rãnh.

**Mới (vi):** Sâu hơn sáu nghìn mét, nơi nước đè xuống cực mạnh, bạn có lẽ sẽ nghĩ cư dân ở đó phải bọc giáp thật dày. Vậy mà cá ốc Mariana lại có thân mềm, trong mờ, chẳng hề có vảy cứng. Trông mong manh là thế, nó vẫn thong dong bơi dưới đáy rãnh và săn những con giáp xác nhỏ để ăn.

**Cũ (en):** The Mariana snailfish lives deeper than six thousand meters, where pressure is enormous. Its body is soft and see through, with no hard scales. It hunts tiny crustaceans on the trench floor.

**Mới (en):** Deeper than six thousand meters, where the water presses down with enormous force, you might expect the locals to wear thick armor. Instead, the Mariana snailfish has a soft, see through body without any hard scales. Fragile as it looks, it swims along the floor of the trench and hunts tiny crustaceans for food.

## sp-amphipod-hirondellea

**Cũ (vi):** Giáp xác amphipod bé xíu này đã được bắt ở đáy Vực Challenger, sâu khoảng mười nghìn chín trăm mét. Nó có chất giúp tiêu hoá cả gỗ chìm xuống đáy biển.

**Mới (vi):** Ở đáy Vực Challenger, sâu khoảng mười nghìn chín trăm mét, người ta bắt được giáp xác amphipod bé xíu, con lớn chỉ chừng năm xăng ti mét. Nhỏ vậy mà con vật này có một chất đặc biệt giúp nó tiêu hoá được cả những mẩu gỗ chìm từ trên cao xuống.

**Cũ (en):** This tiny amphipod was collected from the bottom of Challenger Deep, about ten thousand nine hundred meters down. It has special enzymes that help it digest wood that sinks to the seafloor.

**Mới (en):** At the bottom of Challenger Deep, about ten thousand nine hundred meters down, people have collected a tiny amphipod only around five centimeters long. When wood sinks to the seafloor, it may not sound like much of a meal to us. Yet this little animal has special enzymes that help it digest wood.

## sp-ca-map-trang

**Cũ (vi):** Cá mập trắng là một trong những loài cá săn mồi lớn nhất đại dương. Nó có hàng trăm chiếc răng, và răng mới mọc thay cho răng rụng. Dù trông đáng sợ, cá mập trắng đang bị đe doạ và cần được bảo vệ.

**Mới (vi):** Chiếc vây lưng rẽ nước, phía dưới là cá mập trắng, một trong những loài cá săn mồi lớn nhất đại dương. Miệng nó có hàng trăm chiếc răng, chiếc nào rụng thì lại có răng mới mọc thay. Ai thấy cũng sợ, nhưng chính loài cá đáng gờm này lại đang bị đe doạ và rất cần con người bảo vệ.

**Cũ (en):** The great white shark is one of the biggest hunting fish in the ocean. It has hundreds of teeth, and new ones grow to replace those it loses. Even though it looks scary, great whites are threatened and need our protection.

**Mới (en):** A tall fin cuts through the water, and below it swims the great white shark, one of the biggest hunting fish in the ocean. Its mouth holds hundreds of teeth, and whenever one falls out, a new one grows to take its place. Many people are afraid of it, yet this powerful fish is itself threatened and needs our protection.

## sp-ca-map-chop-den

**Cũ (vi):** Cá mập vây chóp đen có đầu vây màu đen nên mới có tên như vậy. Nó hay bơi ở vùng nước nông, ngay sát rạn san hô. Bạn này khá nhút nhát và hiếm khi cắn người.

**Mới (vi):** Ở vùng nước nông sát rạn san hô, thỉnh thoảng bạn thấy một chóp vây màu đen lướt qua rất nhanh. Đó là cá mập vây chóp đen, và cái tên của nó cũng từ những đầu vây sẫm màu ấy mà ra. Nghe đến cá mập thì nhiều người giật mình, thật ra loài này khá nhút nhát và hiếm khi cắn người.

**Cũ (en):** The blacktip reef shark has black fin tips, which is how it got its name. It often swims in shallow water right beside coral reefs. It is quite shy and rarely bites people.

**Mới (en):** In the shallows beside a coral reef, you may catch sight of a black fin tip slicing quickly past. It belongs to the blacktip reef shark, which got its name from exactly those dark tips. The word shark makes many people jump, but this one is actually quite shy and rarely bites anyone.

## sp-chim-canh-cut-chau-phi

**Cũ (vi):** Chim cánh cụt châu Phi chỉ sống ở bờ biển Nam Phi và Namibia. Mỗi bạn có một vệt đen hình móng ngựa trên ngực, như dấu vân tay riêng. Số lượng của chúng đang giảm nhanh nên rất cần được bảo vệ.

**Mới (vi):** Nói đến chim cánh cụt, nhiều bạn nghĩ ngay đến băng tuyết, nhưng loài này lại sống trên bờ biển Nam Phi và Namibia, và không ở nơi nào khác. Trên ngực mỗi con có những đốm đen xếp theo một kiểu riêng, giống như dấu vân tay. Đáng lo là số lượng của chúng đang giảm nhanh, nên những chú chim này rất cần được bảo vệ.

**Cũ (en):** African penguins live only on the coasts of South Africa and Namibia. Each has a black horseshoe shaped band on its chest, like its own fingerprint. Their numbers are falling fast, so they badly need our protection.

**Mới (en):** Penguins often make us think of ice and snow, but this one lives on the coasts of South Africa and Namibia and nowhere else. Each bird wears its own pattern of black spots on its chest, as personal as a fingerprint. Sadly, their numbers are falling fast, so these penguins badly need our protection.

## kid-intro

**Cũ (vi):** Cùng lặn xuống đại dương nào!

**Mới (vi):** Mình cùng lặn xuống đại dương nào! Dưới đó có nhiều bạn đang chờ đấy.

**Cũ (en):** Let us dive into the ocean!

**Mới (en):** Let us dive into the ocean! Lots of friends are waiting down there.

## kid-zone-sang

**Cũ (vi):** Ở đây nắng chiếu sáng, rất nhiều bạn cá.

**Mới (vi):** Ở đây nắng chiếu xuống sáng trưng. Các bạn cá bơi lội đông vui lắm.

**Cũ (en):** Here the sun shines and many fish play.

**Mới (en):** The sunshine makes the water bright here. So many fish are swimming and playing.

## kid-zone-chang-vang

**Cũ (vi):** Ánh sáng mờ dần, trời sắp tối rồi.

**Mới (vi):** Ánh sáng mờ dần rồi bạn ơi. Giống như trời sắp tối vậy.

**Cũ (en):** The light is fading and it is getting dark.

**Mới (en):** The light is slowly fading now. It feels like evening is coming.

## kid-zone-nua-dem

**Cũ (vi):** Tối om và lạnh, chỉ còn đèn tự phát sáng.

**Mới (vi):** Ở đây tối om và lạnh lắm. Chỉ có vài bạn tự phát sáng như đèn nhỏ.

**Cũ (en):** Dark and cold, with only glowing lights.

**Mới (en):** It is very dark and cold here. Only a few animals glow like little lamps.

## kid-zone-vuc-tham

**Cũ (vi):** Sâu thật là sâu, mà vẫn có bạn bạch tuộc.

**Mới (vi):** Mình xuống sâu thật là sâu rồi. Vậy mà vẫn gặp được bạn bạch tuộc này!

**Cũ (en):** Very deep, yet an octopus lives here.

**Mới (en):** We are really, really deep now. But look, an octopus still lives here!

## kid-zone-ranh

**Cũ (vi):** Đáy rãnh sâu nhất, sự sống vẫn ở đây.

**Mới (vi):** Đây là đáy rãnh sâu nhất đấy. Bạn thấy không, vẫn có sự sống ở đây.

**Cũ (en):** The deepest trench, and life is still here.

**Mới (en):** This is the bottom of the deepest trench. Even here, there is still life.

const NHM = (n, u) => S('Natural History Museum (London): ' + n, u);
const P = n => S('Paleobiology Database: ' + n, 'https://paleobiodb.org/data1.2/taxa/single.json?name=' + encodeURIComponent(n) + '&show=app');
const FD = {
  trex: S('Smithsonian: Tyrannosaurus rex (bảng thông tin)', 'https://www.si.edu/newsdesk/factsheets/tyrannosaurus-rex'),
  tri: NHM('Triceratops', 'https://www.nhm.ac.uk/discover/dino-directory/triceratops.html'),
  steg: NHM('Stegosaurus', 'https://www.nhm.ac.uk/discover/dino-directory/stegosaurus.html'),
  arch: NHM('Archaeopteryx', 'https://www.nhm.ac.uk/discover/dino-directory/archaeopteryx.html'),
  mam: NHM('The last of the mammoths', 'https://www.nhm.ac.uk/discover/last-mammoths.html'),
  fish: NHM('Prehistoric fish timeline (Dunkleosteus, Tiktaalik)', 'https://www.nhm.ac.uk/discover/prehistoric-fish-timeline.html'),
  tril: S('AMNH: Trilobite Website, End of the Line', 'https://www.amnh.org/research/paleontology/collections/fossil-invertebrate-collection/trilobite-website/trilobite-localities/end-of-the-line-the-demise-of-the-trilobites'),
  smil: S('La Brea Tar Pits: Here, Kitty, Kitty', 'https://tarpits.org/stories/here-kitty-kitty'),
  giga: S('Schwartz và cs.: ESR dating Tham Khuyen cave, Vietnam (PNAS, 1996)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC39753'),
  placo: S('UCMP Berkeley: Introduction to the Placodermi', 'https://ucmp.berkeley.edu/vertebrates/basalfish/placodermi.html'),
};
const fossil = (o) => add(Object.assign({ zone: 'hoa-thach', iucn: 'NE', extinct: true, active: 'khong-ro', adapt: null, relative: null,
  depth: { min: 0, max: 0, est: true, note: 'Độ sâu minh hoạ trên cột địa tầng; thực tế tuỳ nơi tìm thấy' } }, o));
fossil({ id:'khung-long-bao-chua', sci:'Tyrannosaurus rex', name:B('Khủng long bạo chúa','Tyrannosaurus rex'), group:'khung-long',
 era:{period:B('Kỷ Phấn Trắng muộn','Late Cretaceous'),ma:{from:68,to:66}}, depth:{min:60,max:100,est:true,note:'Độ sâu minh hoạ trên cột địa tầng; thực tế tuỳ nơi tìm thấy'},
 size:{len_m:12,note:'Ước tính: dài khoảng 12 m.'}, diet:B('Ăn thịt','Carnivore'), habitat:B('Tây Bắc Mỹ, khoảng 68-66 triệu năm trước','Western North America, 68-66 million years ago'), region:'chau-my',
 facts:{vi:['Sống khoảng 68-66 triệu năm trước ở miền tây Bắc Mỹ.','Smithsonian trưng bày bộ xương "T. rex của quốc gia".'],en:['Lived about 68-66 million years ago in western North America.','The Smithsonian displays the "Nation\'s T. rex" skeleton.']}, extra:[FD.trex,P('Tyrannosaurus rex')]});
fossil({ id:'tam-giac-ba-sung', sci:'Triceratops horridus', name:B('Khủng long ba sừng','Triceratops'), group:'khung-long',
 era:{period:B('Kỷ Phấn Trắng muộn','Late Cretaceous'),ma:{from:68,to:66}}, depth:{min:60,max:100,est:true,note:'Độ sâu minh hoạ trên cột địa tầng; thực tế tuỳ nơi tìm thấy'},
 size:{len_m:8,note:'Ước tính: dài khoảng 8-9 m.'}, diet:B('Ăn thực vật','Herbivore'), habitat:B('Bắc Mỹ, khoảng 68-66 triệu năm trước','North America, 68-66 million years ago'), region:'chau-my',
 facts:{vi:['Ăn thực vật bằng răng cắt thái chắc khoẻ.','Hoá thạch tìm thấy ở Hoa Kỳ, tuổi khoảng 68-66 triệu năm.'],en:['A plant-eater with strong shearing teeth.','Fossils found in the USA, about 68-66 million years old.']}, extra:[FD.tri,P('Triceratops horridus')]});
fossil({ id:'khung-long-lung-kiem', sci:'Stegosaurus stenops', name:B('Khủng long lưng kiếm','Stegosaurus'), group:'khung-long',
 era:{period:B('Kỷ Jura muộn','Late Jurassic'),ma:{from:152,to:145}}, depth:{min:100,max:160,est:true,note:'Độ sâu minh hoạ trên cột địa tầng; thực tế tuỳ nơi tìm thấy'},
 size:{len_m:8,note:'Ước tính: dài khoảng 7-9 m.'}, diet:B('Ăn thực vật','Herbivore'), habitat:B('Bắc Mỹ, khoảng 152-145 triệu năm trước','North America, 152-145 million years ago'), region:'chau-my',
 facts:{vi:['Có hàng tấm xương trên lưng.','Sống cách ta khoảng 152-145 triệu năm, sớm hơn T. rex rất nhiều.'],en:['Had a row of bony plates on its back.','Lived about 152-145 million years ago, long before T. rex.']}, extra:[FD.steg,P('Stegosaurus stenops')]});
fossil({ id:'archaeopteryx', sci:'Archaeopteryx lithographica', name:B('Chim thuỷ tổ Archaeopteryx','Archaeopteryx'), group:'khung-long',
 era:{period:B('Kỷ Jura muộn','Late Jurassic'),ma:{from:149,to:145}}, depth:{min:100,max:160,est:true,note:'Độ sâu minh hoạ trên cột địa tầng; thực tế tuỳ nơi tìm thấy'},
 size:{len_m:0.5,note:'Ước tính: dài khoảng 0,5 m.'}, diet:B('Ăn thịt cỡ nhỏ','Small carnivore'), habitat:B('Đức, khoảng 149-145 triệu năm trước','Germany, 149-145 million years ago'), region:'chau-au',
 facts:{vi:['Hoá thạch đầu tiên tìm thấy ở Đức năm 1861 làm các nhà khoa học bối rối.','Là khủng long nhỏ giống chim, có lông vũ.'],en:['The first fossil, found in Germany in 1861, puzzled scientists.','A small bird-like dinosaur with feathers.']}, extra:[FD.arch,P('Archaeopteryx lithographica')]});
fossil({ id:'voi-ma-mut', sci:'Mammuthus primigenius', name:B('Voi ma mút lông dài','Woolly mammoth'), group:'thu-hoa-thach',
 era:{period:B('Kỷ Băng hà (Pleistocene) đến Holocene','Ice Age (Pleistocene) to Holocene'),ma:{from:0.4,to:0.004}}, depth:{min:2,max:10,est:true,note:'Độ sâu minh hoạ trên cột địa tầng; thực tế tuỳ nơi tìm thấy'},
 size:{len_m:5,note:'Ước tính: dài khoảng 5 m kể cả ngà.'}, diet:B('Cỏ và thực vật thấp','Grass and low plants'), habitat:B('Thảo nguyên lạnh Bắc Mỹ, Á, Âu','Cold grasslands of North America, Asia and Europe'), region:'bac-ban-cau',
 facts:{vi:['Những đàn cuối cùng sống sót ở đảo Wrangel (Nga) cho tới khoảng 4.000 năm trước.','Cuối cùng còn tồn tại cùng thời với các nền văn minh cổ.'],en:['The last herds survived on Wrangel Island (Russia) until about 4,000 years ago.','So they outlived the first ancient civilisations.']},
 kyLuc:{year:null,yearNote:'Đảo Wrangel, khoảng 4.000 năm trước',value:'Quần thể voi ma mút cuối cùng còn sống đến khoảng 4.000 năm trước ở đảo Wrangel',en:'The last mammoth population survived until about 4,000 years ago on Wrangel Island',note:'Nguyên nhân tuyệt chủng chưa được xác định chắc',sources:[FD.mam]}, extra:[FD.mam]});
fossil({ id:'ho-rang-kiem', sci:'Smilodon fatalis', name:B('Hổ răng kiếm','Sabre-toothed cat'), group:'thu-hoa-thach',
 era:{period:B('Kỷ Băng hà (Pleistocene)','Ice Age (Pleistocene)'),ma:{from:0.4,to:0.011}}, depth:{min:2,max:6,est:true,note:'Độ sâu minh hoạ trên cột địa tầng; thực tế tuỳ nơi tìm thấy'},
 size:{len_m:2,note:'Ước tính: dài khoảng 2 m.'}, diet:B('Ăn thịt','Carnivore'), habitat:B('Châu Mỹ; nhiều hoá thạch ở hố nhựa La Brea, California','The Americas; many fossils in the La Brea tar pits, California'), region:'chau-my',
 facts:{vi:['Hố nhựa La Brea đã cho hoá thạch của hơn 2.000 cá thể loài này.','Biến mất khoảng 11.000 năm trước, cuối kỷ băng hà.'],en:['The La Brea tar pits have yielded fossils of over 2,000 individuals.','Vanished about 11,000 years ago at the end of the Ice Age.']}, extra:[FD.smil,P('Smilodon fatalis')]});
fossil({ id:'ca-ham-sat', sci:'Dunkleosteus terrelli', name:B('Cá giáp cổ Dunkleosteus','Dunkleosteus (armoured fish)'), group:'ca-co',
 era:{period:B('Kỷ Devon muộn','Late Devonian'),ma:{from:382,to:358}}, depth:{min:220,max:300,est:true,note:'Độ sâu minh hoạ trên cột địa tầng; thực tế tuỳ nơi tìm thấy'},
 size:{len_m:6,note:'UCMP: dài tới khoảng 6 m (20 feet).'}, diet:B('Ăn thịt','Carnivore'), habitat:B('Biển Devon, khoảng 382-358 triệu năm trước','Devonian seas, 382-358 million years ago'), region:'toan-cau',
 facts:{vi:['Cá có giáp xương ở đầu, sống khoảng 382-358 triệu năm trước.','Có thể dài tới khoảng 6 m.'],en:['A fish with bony head armour, living about 382-358 million years ago.','Could grow to about 6 m long.']}, extra:[FD.fish,FD.placo]});
fossil({ id:'tiktaalik', sci:'Tiktaalik roseae', name:B('Cá chân Tiktaalik','Tiktaalik'), group:'ca-co',
 era:{period:B('Kỷ Devon muộn','Late Devonian'),ma:{from:375,to:375}}, depth:{min:220,max:300,est:true,note:'Độ sâu minh hoạ trên cột địa tầng; thực tế tuỳ nơi tìm thấy'},
 size:{len_m:2,note:'Ước tính: dài khoảng 1-2,7 m.'}, diet:B('Ăn thịt','Carnivore'), habitat:B('Vùng nước nông Devon, khoảng 375 triệu năm trước','Shallow Devonian waters, about 375 million years ago'), region:'chau-my',
 facts:{vi:['Có cả mang, vảy, vây của cá lẫn xương sườn, cổ cử động và phổi giống động vật bốn chân.','Hoá thạch tuổi khoảng 375 triệu năm.'],en:['Has fish gills, scales and fins plus rib bones, a mobile neck and lungs like four-legged animals.','Fossils are about 375 million years old.']}, extra:[FD.fish,P('Tiktaalik roseae')]});
fossil({ id:'bo-ba-thuy', sci:'Trilobita', name:B('Bọ ba thuỳ','Trilobite'), group:'bo-ba-thuy',
 era:{period:B('Kỷ Cambri đến Permi','Cambrian to Permian'),ma:{from:521,to:252}}, depth:{min:250,max:300,est:true,note:'Độ sâu minh hoạ trên cột địa tầng; thực tế tuỳ nơi tìm thấy'},
 size:{len_m:0.05,note:'Ước tính: thường vài cm, có loài lớn hơn nhiều.'}, diet:B('Mảnh vụn, sinh vật nhỏ đáy biển','Debris and small seabed organisms'), habitat:B('Đáy biển cổ trên khắp thế giới','Ancient sea floors worldwide'), region:'toan-cau',
 facts:{vi:['Xuất hiện khoảng 521 triệu năm trước và tồn tại hàng trăm triệu năm.','Biến mất vào khoảng cuối kỷ Permi; mốc cuối khác nhau theo nguồn (252-245 triệu năm).'],en:['Appeared about 521 million years ago and lasted hundreds of millions of years.','Gone by about the end of the Permian; the exact end date varies by source (252-245 million years).']}, extra:[FD.tril]});
fossil({ id:'vuon-khong-lo', sci:'Gigantopithecus blacki', name:B('Vượn khổng lồ Gigantopithecus','Gigantopithecus (giant ape)'), group:'thu-hoa-thach',
 era:{period:B('Kỷ Băng hà (Pleistocene)','Ice Age (Pleistocene)'),ma:{from:2,to:0.215}}, depth:{min:2,max:12,est:true,note:'Độ sâu minh hoạ trên cột địa tầng; thực tế tuỳ nơi tìm thấy'},
 size:{len_m:3,note:'Ước tính chiều cao khoảng 3 m; chỉ có răng và hàm nên còn tranh cãi.'}, diet:B('Thực vật','Plants'), habitat:B('Rừng Nam Trung Quốc và Đông Nam Á; hoá thạch ở hang Việt Nam','Forests of southern China and Southeast Asia; fossils in Vietnamese caves'), region:'vn',
 facts:{vi:['Răng hoá thạch của chi này được tìm thấy trong hang Thẩm Khuyên (Lạng Sơn), khoảng 475.000 năm tuổi theo nghiên cứu năm 1996.','Một nghiên cứu năm 2024 ở các hang Trung Quốc cho rằng loài tuyệt chủng khoảng 295.000-215.000 năm trước.'],en:['Fossil teeth of this genus were found in Tham Khuyen cave (Lạng Sơn), about 475,000 years old according to a 1996 study.','A 2024 study of Chinese caves suggests the species went extinct about 295,000-215,000 years ago.']},
 kyLuc:{year:1996,value:'Răng Gigantopithecus ở hang Thẩm Khuyên (Việt Nam) được định tuổi khoảng 475.000 năm',en:'Gigantopithecus teeth from Tham Khuyen cave (Vietnam) dated to about 475,000 years',note:'Định tuổi bằng cộng hưởng spin điện tử (ESR) trên men răng và trầm tích',sources:[FD.giga]}, extra:[FD.giga]});

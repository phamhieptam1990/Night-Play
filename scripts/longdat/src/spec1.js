// spec phần 1: hang-nong + hang-sau
const S = (t, u) => ({ title: t, url: u });
const U = {
  nps: S('NPS: The Biology of Caves (Ozark National Scenic Riverways)', 'https://www.nps.gov/ozar/learn/education/cave-biology.htm'),
  npsCritters: S('NPS: Amazing Cave Critters Up-close', 'https://www.nps.gov/articles/000/amazing-cave-critters-up-close.htm'),
  npsMaca: S('NPS: Caves, Mammoth Cave National Park', 'https://www.nps.gov/maca/learn/nature/caves.htm'),
  usdaWorm: S('USDA Climate Hubs: Non-native invasive earthworms (burrows tới 1-2 m)', 'https://www.climatehubs.usda.gov/hubs/northern-forests/topic/non-native-invasive-earthworms-midwest-and-eastern-united-states'),
  atta: S('Nest Architecture and Colony Growth of Atta bisphaerica (PMC7693648)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7693648'),
  termite: S('Termite mound architecture regulates nest temperature (PMC6339472)', 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6339472/'),
  pdog: S('NPS: Black-tailed Prairie Dog (Wind Cave)', 'https://www.nps.gov/wica/learn/nature/blacktail-prairie-dog-cynomys-ludovicianus.htm'),
  badger: S('Discover Wildlife: biggest badger den (50 buồng, 178 cửa)', 'https://www.discoverwildlife.com/mammals/biggest-badgers-den'),
  cicada: S('UConn: General Periodical Cicada Information', 'https://cicadas.uconn.edu'),
  bracken: S('USFWS: Mexican free-tailed bats exiting Bracken Bat Cave', 'https://www.fws.gov/media/mexican-free-tailed-bats-exiting-bracken-bat-cave'),
  tpwd: S('Texas Parks and Wildlife: Bracken Cave Preserve', 'https://tpwd.texas.gov/huntwild/wild/species/bats/bat-watching-sites/bracken-cave-preserve.phtml'),
  sdBats: S('First Records of Bats from the World\'s Largest Cave in Vietnam (Diversity, 2022)', 'https://www.mdpi.com/1424-2818/14/7/534'),
  tetra: S('Sensing in the dark: lateral line in blind Astyanax mexicanus (PMC11036076)', 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11036076/'),
  olm: S('Voituron và cs.: Extreme lifespan of the human fish (Biology Letters, 2011)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3030882'),
  lepto: S('Importance of discovery of the first cave beetle Leptodirus hochenwartii Schmidt, 1832', 'https://digitalcommons.usf.edu/kip_articles/2749'),
  crust: S('NPS: Crustaceans and Mollusks, Mammoth Cave', 'https://www.nps.gov/maca/learn/nature/crustaceans-and-mollusks.htm'),
};
const B = (vi, en) => ({ vi, en });
const sp = [];
const add = o => sp.push(o);
// ---- hang-nong
add({ id:'giun-dat-lumbricus', sci:'Lumbricus terrestris', name:B('Giun đất sâu','Common earthworm (nightcrawler)'), group:'giun', zone:'hang-nong',
 depth:{min:0,max:3,est:false,note:'Hang thẳng đứng sâu khoảng 1-2 m (USDA), có nguồn nêu tới 3 m'}, size:{len_m:0.2,note:'Ước tính: dài khoảng 10-25 cm.'},
 diet:B('Lá mục kéo từ mặt đất xuống hang','Dead leaves dragged down from the surface'), habitat:B('Đất ẩm vùng ôn đới, đồng cỏ, vườn','Moist temperate soil, meadows, gardens'),
 region:'chau-au', active:'dem', iucn:'GBIF', adapt:null, relative:null,
 facts:{vi:['Đào hang đứng sâu tới khoảng 1-2 mét rồi kéo lá mục xuống ăn.','Hang của giun giúp nước và không khí thấm vào đất.'],en:['Digs vertical burrows up to about 1-2 metres deep and pulls dead leaves down to eat.','Its burrows let water and air seep into the soil.']}, extra:[U.usdaWorm]});
add({ id:'giun-que', sci:'Perionyx excavatus', name:B('Giun quế','Indian blue worm'), group:'giun', zone:'hang-nong',
 depth:{min:0,max:0.3,est:true,note:'Ước tính: sống ở lớp mùn mặt, không đào sâu'}, size:{len_m:0.08,note:'Ước tính: dài khoảng 5-10 cm.'},
 diet:B('Mùn hữu cơ, lá và phân mục','Organic matter, decaying leaves and manure'), habitat:B('Lớp mùn và đống ủ ẩm ở Việt Nam và châu Á','Humus and moist compost heaps in Vietnam and Asia'),
 region:'vn', active:'dem',iucn:'GBIF', adapt:null, relative:null,
 facts:{vi:['Sống ở lớp mùn sát mặt đất, khác giun đất sâu đào hang tới vài mét.','Hay được nuôi để ủ phân hữu cơ.'],en:['Lives in the humus just under the surface, unlike deep burrowing earthworms.','Often raised to make organic compost.']}, extra:[]});
add({ id:'kien-cat-la', sci:'Atta cephalotes', name:B('Kiến cắt lá','Leafcutter ant'), group:'con-trung', zone:'hang-nong',
 depth:{min:0,max:8,est:true,note:'Nguồn nêu tổ loài Atta laevigata sâu tới 8 m; Atta cephalotes ước tính nông hơn'}, size:{len_m:0.012,note:'Ước tính: thợ dài khoảng 0,5-1,5 cm.'},
 diet:B('Nấm tự trồng bằng lá cắt','A fungus it grows on cut leaves'), habitat:B('Rừng và đồng cỏ nhiệt đới châu Mỹ','Tropical forests and grasslands of the Americas'),
 region:'chau-my', active:'quanh-nam', iucn:'GBIF', adapt:null, relative:null,
 facts:{vi:['Kiến không ăn lá: chúng mang lá về tổ để trồng nấm làm thức ăn.','Tổ có buồng trồng nấm và buồng bỏ rác riêng biệt.','Tổ một loài họ hàng (Atta laevigata) có hơn 7.000 buồng, sâu tới 8 m.'],en:['The ants do not eat leaves: they carry them home to grow a fungus as food.','The nest has separate fungus chambers and refuse chambers.','A relative (Atta laevigata) builds nests with over 7,000 chambers, up to 8 m deep.']},
 nest:{ title:B('Tổ kiến cắt lá (cắt ngang)','Leafcutter ant nest (cross-section)'), rooms:[
  {id:'cua',name:B('Cửa tổ','Entrance holes'),role:B('Kiến thợ mang lá vào và thông khí cho tổ.','Workers carry leaves in; the holes also ventilate the nest.'),depth:0},
  {id:'nam',name:B('Buồng trồng nấm','Fungus chambers'),role:B('Nơi trồng nấm làm thức ăn; ở một loài (Atta vollenweideri) tập trung quanh độ sâu 1-2 m.','Where the food fungus is grown; in one species (Atta vollenweideri) they cluster about 1-2 m down.'),depth:1.5},
  {id:'rac',name:B('Buồng rác','Refuse chambers'),role:B('Chứa bã nấm và rác của đàn, tách xa buồng nấm, thường nằm sâu hơn.','Hold the colony\'s waste, kept apart from the fungus, usually deeper down.'),depth:3}],
  sources:[U.atta]}, extra:[U.atta]});
add({ id:'kien-lua-nhiet-doi', sci:'Solenopsis geminata', name:B('Kiến lửa nhiệt đới','Tropical fire ant'), group:'con-trung', zone:'hang-nong',
 depth:{min:0,max:1,est:true,note:'Ước tính: tổ trong đất nông'}, size:{len_m:0.004,note:'Ước tính: thợ dài khoảng 2-6 mm.'},
 diet:B('Hạt, côn trùng nhỏ, chất ngọt','Seeds, small insects, sweet liquids'), habitat:B('Đất trống nắng, bờ ruộng, vườn ở vùng nhiệt đới','Sunny open ground, field edges and gardens in the tropics'),
 region:'vn', active:'ngay', iucn:'GBIF', adapt:null, relative:null,
 facts:{vi:['Làm tổ trong đất, đàn đông, biết đốt gây đau.','Có mặt ở Việt Nam: cơ sở dữ liệu GBIF có hàng trăm ghi nhận.'],en:['Nests in soil in large colonies and stings painfully.','Recorded in Vietnam: GBIF holds hundreds of records.']}, extra:[]});
add({ id:'moi-macrotermes', sci:'Macrotermes gilvus', name:B('Mối đất xây gò','Mound-building termite'), group:'con-trung', zone:'hang-nong',
 depth:{min:0,max:3,est:true,note:'Ước tính: phần tổ dưới đất; gò nổi lên trên mặt đất'}, size:{len_m:0.01,note:'Ước tính: thợ dài khoảng 0,5-1 cm.'},
 diet:B('Nấm trồng trên gỗ và cỏ mục','Fungus grown on decaying wood and grass'), habitat:B('Đất rừng, đồng cỏ Đông Nam Á, có ghi nhận ở Việt Nam','Forest and grassland soil in Southeast Asia, recorded in Vietnam'),
 region:'vn', active:'quanh-nam', iucn:'GBIF', adapt:null, relative:null,
 facts:{vi:['Mối Macrotermes trồng nấm trong tổ, giống kiến cắt lá nhưng là họ mối.','Gò mối có nhiều ống thông khí giúp giữ không khí và nhiệt độ ổn định.'],en:['Macrotermes termites grow fungus in the nest, like leafcutter ants but as termites.','The mound has many ventilation tunnels that keep air and temperature steady.']},
 nest:{ title:B('Gò mối (cắt ngang)','Termite mound (cross-section)'), rooms:[
  {id:'ong',name:B('Ống thông khí','Ventilation tunnels'),role:B('Mạng ống rộng trong gò đưa không khí đi qua tổ (nghiên cứu trên loài Macrotermes michaelseni).','A network of wide tunnels moves air through the nest (studied in Macrotermes michaelseni).'),depth:0.5},
  {id:'nam',name:B('Vườn nấm','Fungus combs'),role:B('Tầng nấm mối trồng để làm thức ăn.','The fungus the termites grow as food.'),depth:1},
  {id:'vua',name:B('Buồng mối chúa','Royal chamber'),role:B('Buồng trung tâm nơi mối chúa và mối đực sống.','The central chamber where the queen and king live.'),depth:1.5}],
  sources:[U.termite]}, extra:[U.termite]});
add({ id:'chuot-chui', sci:'Talpa europaea', name:B('Chuột chũi châu Âu','European mole'), group:'thu', zone:'hang-nong',
 depth:{min:0,max:1,est:true,note:'Ước tính: đường hầm kiếm ăn nông, tổ sâu hơn'}, size:{len_m:0.15,note:'Ước tính: dài khoảng 12-16 cm.'},
 diet:B('Giun đất và ấu trùng côn trùng','Earthworms and insect larvae'), habitat:B('Đồng cỏ, rừng, vườn ở châu Âu','Meadows, woods and gardens in Europe'),
 region:'chau-au', active:'quanh-nam', iucn:'GBIF', adapt:B('Mắt rất nhỏ, hai bàn tay rộng như xẻng để đào đất; thế giới của nó chủ yếu là mùi và xúc giác.','Tiny eyes and broad spade-like hands for digging; its world is mostly smell and touch.'), relative:B('Họ hàng gần trên mặt đất: chuột chù, nhím.','Surface relatives: shrews and hedgehogs.'),
 facts:{vi:['Đào hầm dưới đất để bắt giun đất.','Mắt rất nhỏ vì sống gần như hoàn toàn trong đất tối.'],en:['Digs tunnels underground to catch earthworms.','Its eyes are tiny because it lives almost entirely in dark soil.']}, extra:[]});
add({ id:'cho-dong-co', sci:'Cynomys ludovicianus', name:B('Chó đồng cỏ đuôi đen','Black-tailed prairie dog'), group:'thu', zone:'hang-nong',
 depth:{min:0,max:4.5,est:false,note:'NPS: hang sâu 2-4,5 m; buồng nuôi con sâu khoảng 2-3 m'}, size:{len_m:0.35,note:'Ước tính: dài khoảng 30-40 cm.'},
 diet:B('Cỏ và hạt','Grasses and seeds'), habitat:B('Đồng cỏ Bắc Mỹ','North American prairies'),
 region:'chau-my', active:'ngay', iucn:'GBIF', adapt:null, relative:B('Họ hàng: sóc đất, sóc cây.','Relatives: ground squirrels and tree squirrels.'),
 facts:{vi:['Sống thành "thị trấn" với nhiều cửa hang, mỗi cửa có gò đất để canh gác.','Có buồng nuôi con sâu 2-3 m dưới đất.'],en:['Lives in "towns" of many burrow entrances, each with a lookout mound.','Nursery chambers lie 2-3 m underground.']},
 nest:{ title:B('Hang chó đồng cỏ (cắt ngang)','Prairie dog burrow (cross-section)'), rooms:[
  {id:'go',name:B('Gò cửa hang','Entrance mound'),role:B('Đống đất quanh cửa làm chỗ canh gác và chắn nước ngập.','The soil mound around the entrance serves as lookout and blocks floods.'),depth:0},
  {id:'canh',name:B('Buồng ẩn nấp','Hiding chambers'),role:B('Chỗ chui xuống khi có thú săn mồi, nông khoảng 1 m.','Where they dive when a predator appears, about 1 m down.'),depth:1},
  {id:'con',name:B('Buồng nuôi con','Nursery chamber'),role:B('Sâu hơn, 2-3 m, lót cỏ khô cho con non.','Deeper, 2-3 m, lined with dry grass for the pups.'),depth:2.5}],
  sources:[U.pdog]}, extra:[U.pdog]});
add({ id:'lung-chau-au', sci:'Meles meles', name:B('Lửng châu Âu','European badger'), group:'thu', zone:'hang-nong',
 depth:{min:0,max:3,est:true,note:'Ước tính: hang đào nông tới vài mét'}, size:{len_m:0.8,note:'Ước tính: dài khoảng 70-90 cm.'},
 diet:B('Giun đất, côn trùng, quả, củ','Earthworms, insects, fruit, roots'), habitat:B('Rừng và đồng cỏ châu Âu','Woods and fields of Europe'),
 region:'chau-au', active:'dem', iucn:'GBIF', adapt:null, relative:B('Họ hàng: chồn, rái cá.','Relatives: weasels and otters.'),
 facts:{vi:['Ở trong hang gọi là "sett" có nhiều cửa và đường hầm.','Một hang lớn từng được khai quật có 50 buồng và 178 cửa.'],en:['Lives in a burrow system called a sett with many entrances and tunnels.','One excavated giant sett had 50 chambers and 178 entrances.']},
 nest:{ title:B('Hang lửng (cắt ngang)','Badger sett (cross-section)'), rooms:[
  {id:'cua',name:B('Cửa hang','Entrances'),role:B('Nhiều cửa để ra vào và thoát khi nguy hiểm.','Many entrances for coming, going and escape.'),depth:0},
  {id:'ham',name:B('Đường hầm','Tunnels'),role:B('Hầm rộng hơn cao, nối các buồng.','Tunnels wider than tall, linking the chambers.'),depth:1},
  {id:'ngu',name:B('Buồng ngủ','Sleeping chambers'),role:B('Lót cỏ khô, lá, dương xỉ; buồng chính thường cách cửa vài mét.','Lined with dry grass, leaves or bracken; the main one is often several metres from the entrance.'),depth:2}],
  sources:[U.badger]}, extra:[U.badger]});
add({ id:'lung-lon', sci:'Arctonyx collaris', name:B('Lửng lợn','Hog badger'), group:'thu', zone:'hang-nong',
 depth:{min:0,max:3,est:true,note:'Ước tính theo tập tính đào hang'}, size:{len_m:0.7,note:'Ước tính: dài khoảng 55-70 cm.'},
 diet:B('Giun, côn trùng, củ, quả','Worms, insects, roots, fruit'), habitat:B('Rừng và đồi Đông Nam Á, có ghi nhận ở Việt Nam','Forests and hills in Southeast Asia, recorded in Vietnam'),
 region:'vn', active:'dem', iucn:'GBIF', adapt:null, relative:B('Họ hàng ở châu Âu: lửng châu Âu.','European relative: the European badger.'),
 facts:{vi:['Mõm dài giống mõm lợn, dùng đánh hơi và ủi đất tìm giun.','Hạng IUCN hiện là Sắp nguy cấp (VU).'],en:['Pig-like snout used to sniff and root through soil for worms.','Currently listed as Vulnerable (VU) by IUCN.']}, extra:[]});
add({ id:'tho-chau-au', sci:'Oryctolagus cuniculus', name:B('Thỏ châu Âu','European rabbit'), group:'thu', zone:'hang-nong',
 depth:{min:0,max:3,est:true,note:'Ước tính theo tập tính đào hang'}, size:{len_m:0.45,note:'Ước tính: dài khoảng 40-50 cm.'},
 diet:B('Cỏ và thực vật thấp','Grasses and low plants'), habitat:B('Bãi cỏ, bờ bụi; gốc ở bán đảo Iberia','Grassland and scrub; native to the Iberian Peninsula'),
 region:'chau-au', active:'chang-vang', iucn:'GBIF', adapt:null, relative:B('Họ hàng: thỏ rừng.','Relatives: hares.'),
 facts:{vi:['Đào hang chung gọi là "warren" nhiều lối ra vào.','Ở nơi gốc (Iberia) lại là loài nguy cấp, dù nơi khác nuôi và thả nhiều.'],en:['Digs a shared burrow system called a warren with many entrances.','Endangered in its native Iberia even though common elsewhere.']}, extra:[]});
add({ id:'dui-moc', sci:'Rhizomys pruinosus', name:B('Dúi mốc nhỏ','Hoary bamboo rat'), group:'thu', zone:'hang-nong',
 depth:{min:0,max:2,est:true,note:'Ước tính theo tập tính đào hang'}, size:{len_m:0.35,note:'Ước tính: dài khoảng 25-40 cm.'},
 diet:B('Rễ tre, măng, củ','Bamboo roots, shoots, tubers'), habitat:B('Đồi tre nứa Đông Nam Á, có ghi nhận ở Việt Nam','Bamboo hills of Southeast Asia, recorded in Vietnam'),
 region:'vn', active:'dem', iucn:'GBIF', adapt:B('Răng cửa lớn dùng đào đất và gặm rễ.','Large incisors for digging and gnawing roots.'), relative:B('Họ hàng: chuột, sóc.','Relatives: rats and squirrels.'),
 facts:{vi:['Đào hang dưới bụi tre và ăn rễ, măng.','Có ghi nhận ở Việt Nam trên GBIF (hàng trăm bản ghi).'],en:['Digs burrows under bamboo and eats roots and shoots.','Recorded in Vietnam on GBIF (hundreds of records).']}, extra:[]});
add({ id:'te-te-java', sci:'Manis javanica', name:B('Tê tê Java','Sunda pangolin'), group:'thu', zone:'hang-nong',
 depth:{min:0,max:3,est:true,note:'Ước tính theo tập tính đào hang'}, size:{len_m:0.6,note:'Ước tính: thân dài khoảng 40-65 cm, chưa kể đuôi.'},
 diet:B('Kiến và mối','Ants and termites'), habitat:B('Rừng Đông Nam Á, có ghi nhận ở Việt Nam','Forests of Southeast Asia, recorded in Vietnam'),
 region:'vn', active:'dem', iucn:'GBIF', adapt:B('Vảy cứng bảo vệ, móng khoẻ để đào tổ kiến mối, lưỡi dài.','Hard scales for protection, strong claws to dig into ant and termite nests, long tongue.'), relative:B('Họ hàng xa trên mặt đất: thú ăn kiến.','Distant surface relatives: anteaters (similar diet only).'),
 facts:{vi:['Dùng móng đào tổ kiến và mối rồi liếm bằng lưỡi dài.','Hạng IUCN là Cực kỳ nguy cấp (CR) vì bị săn bắt và buôn bán.'],en:['Digs into ant and termite nests with its claws and licks them up with a long tongue.','Listed as Critically Endangered (CR) because of hunting and trade.']}, extra:[]});
add({ id:'chuot-dong', sci:'Rattus argentiventer', name:B('Chuột đồng','Rice-field rat'), group:'thu', zone:'hang-nong',
 depth:{min:0,max:1,est:true,note:'Ước tính: hang nông ở bờ ruộng'}, size:{len_m:0.2,note:'Ước tính: thân dài khoảng 17-21 cm.'},
 diet:B('Lúa, hạt, côn trùng','Rice, seeds, insects'), habitat:B('Ruộng lúa và bờ ruộng Đông Nam Á, có ghi nhận ở Việt Nam','Rice fields and field banks in Southeast Asia, recorded in Vietnam'),
 region:'vn', active:'dem', iucn:'GBIF', adapt:null, relative:null,
 facts:{vi:['Đào hang ở bờ ruộng và gò đất gần lúa.','Có ghi nhận ở Việt Nam trên GBIF.'],en:['Digs burrows in field banks and mounds near rice.','Recorded in Vietnam on GBIF.']}, extra:[]});
add({ id:'ve-sau-17', sci:'Magicicada septendecim', name:B('Ve sầu chu kỳ 17 năm','Periodical cicada (17-year)'), group:'con-trung', zone:'hang-nong',
 depth:{min:0.3,max:2,est:true,note:'Ước tính: ấu trùng bám rễ cây ở lớp đất sâu vài chục cm tới vài mét'}, size:{len_m:0.03,note:'Ước tính: dài khoảng 2,5-3 cm.'},
 diet:B('Ấu trùng hút nhựa gỗ (xylem) từ rễ cây','Nymphs suck xylem sap from tree roots'), habitat:B('Rừng rụng lá phía đông nước Mỹ','Deciduous forests of the eastern United States'),
 region:'chau-my', active:'ngay', iucn:'GBIF', adapt:null, relative:null,
 facts:{vi:['Ấu trùng sống dưới đất 17 năm rồi đồng loạt chui lên.','Cách chúng đếm năm vẫn chưa được biết chắc.'],en:['Nymphs live underground for 17 years then emerge all at once.','How they count the years is still not certain.']},
 kyLuc:{year:null,yearNote:'Chu kỳ 17 năm',value:'Ấu trùng sống dưới đất 17 năm trước khi trưởng thành',en:'Nymphs spend 17 years underground before becoming adults',note:'Tìm được ở đất rừng phía đông Hoa Kỳ',sources:[U.cicada]}, extra:[U.cicada]});
add({ id:'de-dui', sci:'Gryllotalpa orientalis', name:B('Dế dũi','Oriental mole cricket'), group:'con-trung', zone:'hang-nong',
 depth:{min:0,max:0.5,est:true,note:'Ước tính: hầm nông trong đất ẩm'}, size:{len_m:0.035,note:'Ước tính: dài khoảng 3-4 cm.'},
 diet:B('Rễ cây và côn trùng nhỏ','Roots and small insects'), habitat:B('Đất ẩm, bờ ruộng ở châu Á, có ghi nhận ở Việt Nam','Moist soil and field edges in Asia, recorded in Vietnam'),
 region:'vn', active:'dem', iucn:'GBIF', adapt:B('Hai chân trước to như bàn xẻng để đào đất.','Broad spade-like front legs for digging.'), relative:B('Họ hàng trên mặt đất: dế mèn, châu chấu.','Surface relatives: field crickets and grasshoppers.'),
 facts:{vi:['Đào hầm trong đất ẩm bằng đôi chân trước giống xẻng.','Là họ hàng của dế mèn nhưng sống dưới đất.'],en:['Digs tunnels in moist soil with its spade-like front legs.','A relative of crickets that lives underground.']}, extra:[]});

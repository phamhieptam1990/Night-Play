const fs=require('fs');
const S=(t,u)=>({title:t,url:u}), B=(vi,en)=>({vi,en});
const nps=S('NPS Mammoth Cave: thời tiết trong hang (12 °C ở sâu)','https://www.nps.gov/maca/planyourvisit/weather.htm');
const npsHum=S('NPS: báo cáo độ ẩm trong hang Mammoth (95-100% vào mùa hè)','https://parkplanning.nps.gov/showFile.cfm?projectID=17838&sfid=69243');
const oxa=S('Oxalis: thời tiết trong hang Sơn Đoòng (22-25 °C mùa hè, 17-22 °C mùa đông; nguồn công ty tour, không phải khảo sát khoa học)','https://oxalisadventure.com/weather-and-climate-inside-son-doong-cave/');
const gwrBig=S('Guinness World Records: Largest cave (Sơn Đoòng)','https://www.guinnessworldrecords.com/world-records/66739-largest-cave');
const gwrDeep=S('Guinness World Records: Deepest cave (Veryovkina)','https://www.guinnessworldrecords.com/world-records/deepest-cave/');
const unesco=S('UNESCO: Phong Nha-Ke Bang National Park and Hin Nam No National Park','https://whc.unesco.org/en/list/951/');
const live=S('LiveScience: Hang Son Doong, the world\'s biggest cave','https://www.livescience.com/planet-earth/geology/hang-son-doong-the-worlds-biggest-cave-so-outrageous-in-size-it-fits-2-jungles-and-the-great-wall-of-vietnam');
const sdBats=S('First Records of Bats from the World\'s Largest Cave in Vietnam (Diversity, 2022)','https://www.mdpi.com/1424-2818/14/7/534');
const usda=S('USDA Climate Hubs: giun đất và hang đứng (nhiệt độ mùa đông chi phối độ sâu)','https://www.climatehubs.usda.gov/hubs/northern-forests/topic/non-native-invasive-earthworms-midwest-and-eastern-united-states');
const crit=S('NPS: Amazing Cave Critters Up-close','https://www.nps.gov/articles/000/amazing-cave-critters-up-close.htm');
const crust=S('NPS: Crustaceans and Mollusks, Mammoth Cave','https://www.nps.gov/maca/learn/nature/crustaceans-and-mollusks.htm');
const cam=S('Natural History Museum (London): The Cambrian Period','https://www.nhm.ac.uk/discover/the-cambrian-period.html');
const olmS=S('Voituron và cs.: Extreme lifespan of the human fish (Biology Letters, 2011)','https://pmc.ncbi.nlm.nih.gov/articles/PMC3030882');
const bracken=S('USFWS: Mexican free-tailed bats exiting Bracken Bat Cave','https://www.fws.gov/media/mexican-free-tailed-bats-exiting-bracken-bat-cave');
const atta=S('Nest Architecture and Colony Growth of Atta bisphaerica (PMC7693648)','https://pmc.ncbi.nlm.nih.gov/articles/PMC7693648');
const term=S('Termite mound architecture regulates nest temperature (PMC6339472)','https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6339472/');
const king=S('King, Ocko, Mahadevan: Termite mounds harness diurnal temperature oscillations for ventilation (PNAS, 2015)','https://doi.org/10.1073/pnas.1423242112');
const ucmp=S('UCMP Berkeley: Fossil Record of the Trilobita','https://ucmp.berkeley.edu/arthropoda/trilobita/trilobitafr.html');
const doc={version:1,note:'4 tầng theo độ sâu (m dưới mặt đất). Số đo nhiệt độ/độ ẩm chỉ ghi khi có nguồn; còn lại là mô tả định tính (estimate:true).',
zones:[
{id:'hang-nong',name:B('Hang nông','Shallow burrows'),depth:{min:0,max:3},estimate:true,
 desc:B('Giun, kiến, mối, chuột chũi, chó đồng cỏ, lửng, thỏ đào hang trong lớp đất 0-3 m','Worms, ants, termites, moles, prairie dogs, badgers and rabbits dig in the top 0-3 m of soil'),
 temperature:B('Lớp mặt đổi theo mùa; mùa lạnh giun đào sâu hơn (USDA). Chưa có số đo chung cho cả tầng.','The surface layer changes with the seasons; worms burrow deeper in cold weather (USDA). No single measured value for the whole layer.'),
 humidity:B('Đất ẩm hơn không khí, đổi theo mưa (mô tả, chưa có số đo).','Soil is moister than air and varies with rain (description, no measured value).'),
 light:B('Gần như không có ánh sáng dưới lớp đất mặt (mô tả).','Almost no light below the topsoil (description).'),
 sources:[usda]},
{id:'hang-sau',name:B('Hang sâu','Deep caves'),depth:{min:3,max:2212},estimate:false,
 desc:B('Hang động đá vôi: dơi, cá mù, kỳ giông hang, nhện và bọ không mắt, chim yến làm tổ','Limestone caves: bats, blind fish, cave salamanders, spiders and eyeless beetles, nesting swiftlets'),
 temperature:B('Ổn định quanh năm. Hang Mammoth (Mỹ) giữ 12 °C ở sâu; Sơn Đoòng theo một công ty tour khoảng 22-25 °C mùa hè, 17-22 °C mùa đông.','Steady all year. Mammoth Cave (USA) holds 12 °C deep inside; Sơn Đoòng is about 22-25 °C in summer and 17-22 °C in winter according to a tour operator.'),
 humidity:B('Rất ẩm: hang Mammoth thường 95-100% vào mùa hè (báo cáo NPS).','Very humid: Mammoth Cave is often 95-100% in summer (NPS report).'),
 light:B('Tối hoàn toàn, trừ gần cửa hang.','Completely dark except near the entrance.'),
 record:{vi:'Hang sâu nhất thế giới đã đo: Veryovkina (Abkhazia, Georgia), 2.212 m (2018). Số đo khác nhau giữa các nguồn.',en:'Deepest cave measured: Veryovkina (Abkhazia, Georgia), 2,212 m (2018). Figures differ between sources.',year:2018,m:2212,sources:[gwrDeep]},
 sources:[nps,npsHum,oxa,gwrDeep]},
{id:'nuoc-ngam',name:B('Nước ngầm','Groundwater'),depth:{min:1,max:400},estimate:true,
 desc:B('Hồ và sông ngầm trong hang: giáp xác không mắt, cá hang, kỳ giông mù','Underground pools and rivers: eyeless crustaceans, cave fish and blind salamanders'),
 temperature:B('Nước tối và mát; chưa có số đo chung trong dự án (mô tả).','Dark, cool water; no single measured value in the project (description).'),
 humidity:B('Ngập nước hoàn toàn.','Fully submerged.'),
 light:B('Tối hoàn toàn: mắt của nhiều loài thoái hoá còn hai chấm đen nhỏ dưới da.','Completely dark: many species\' eyes degenerate to two small spots under the skin.'),
 sources:[crit,crust]},
{id:'hoa-thach',name:B('Hoá thạch','Fossil layers'),depth:{min:0,max:300},estimate:true,
 desc:B('Cột địa tầng minh hoạ: lớp càng sâu càng cổ, từ voi ma mút tới khủng long, cá giáp và bọ ba thuỳ','An illustrative strata column: deeper layers are older, from mammoths to dinosaurs, armoured fish and trilobites'),
 temperature:B('Không áp dụng: trục thời gian (triệu năm) thay cho nhiệt độ.','Not applicable: the time axis (million years) replaces temperature.'),
 humidity:B('Không áp dụng.','Not applicable.'),
 light:B('Không áp dụng.','Not applicable.'),
 note:B('Độ sâu trên cột là minh hoạ: tuổi đá không tỷ lệ cố định với độ sâu và khác theo từng nơi.','Depth on the column is illustrative: rock age does not map to a fixed depth and varies by place.'),
 sources:[cam,ucmp]}
],
encounters:[
{id:'son-doong',name:B('Hang Sơn Đoòng (Quảng Bình)','Sơn Đoòng Cave (Quảng Bình)'),region:'vn',zone:'hang-sau',species:['doi-stoliczka'],
 desc:B('Guinness ghi nhận là hang đơn lớn nhất thế giới: cao khoảng 200 m, rộng 150 m, dài ít nhất 6,5 km (một số nguồn nêu gần 9 km). Trần sập tạo hố sáng cho cây mọc.','Guinness lists it as the largest single cave passage: about 200 m high, 150 m wide, at least 6.5 km long (some sources say nearly 9 km). Collapsed ceilings let light in for trees.'),
 dims:{height_m:200,width_m:150,length_km:6.5,year:2013,note:'Guinness công nhận năm 2013; chiều dài khác nhau giữa các nguồn'},
 sources:[gwrBig,live,sdBats]},
{id:'phong-nha',name:B('Phong Nha – Kẻ Bàng','Phong Nha – Kẻ Bàng'),region:'vn',zone:'hang-sau',species:['doi-stoliczka'],
 desc:B('Vườn quốc gia ở Quảng Bình, Di sản Thế giới UNESCO (2003), có hang lớn và sông ngầm. Chỉ gắn loài có nguồn: dơi mũi lá Stoliczka ghi nhận ở Sơn Đoòng.','Park in Quảng Bình, UNESCO World Heritage (2003), with large caves and underground rivers. Only sourced species are linked: Stoliczka\'s trident bat, recorded in Sơn Đoòng.'),
 sources:[unesco,sdBats]},
{id:'to-kien',name:B('Tổ kiến cắt lá (cắt ngang)','Leafcutter ant nest (cross-section)'),region:'chau-my',zone:'hang-nong',species:['kien-cat-la'],
 desc:B('Chạm vào từng buồng: cửa tổ, buồng trồng nấm, buồng rác. Một loài họ hàng (Atta laevigata) có tổ hơn 7.000 buồng, sâu tới 8 m.','Tap each chamber: entrances, fungus chambers, refuse chambers. A relative (Atta laevigata) builds nests with over 7,000 chambers up to 8 m deep.'),
 sources:[atta]},
{id:'go-moi',name:B('Gò mối thông gió','Ventilated termite mound'),region:'chau-phi',zone:'hang-nong',species:['moi-macrotermes'],
 desc:B('Mối Macrotermes xây gò có mạng ống thông khí; nghiên cứu mô hình cho thấy gò dùng dao động nhiệt ngày đêm để lưu thông không khí.','Macrotermes termites build mounds with ventilation tunnels; modelling studies show the mound uses day-night temperature swings to move air.'),
 sources:[term,king]},
{id:'hang-doi-hoang-hon',name:B('Hang dơi lúc hoàng hôn','Bat cave at dusk'),region:'chau-my',zone:'hang-sau',species:['doi-duoi-tu-do'],
 desc:B('Hang Bracken (Texas) có hơn 15 triệu dơi vào mùa hè theo USFWS; hoàng hôn cả đàn bay ra kiếm ăn.','Bracken Cave (Texas) holds over 15 million bats in summer per USFWS; at dusk the whole colony flies out to feed.'),
 sources:[bracken]},
{id:'hang-olm',name:B('Hang kỳ giông olm (Slovenia)','Olm cave (Slovenia)'),region:'chau-au',zone:'hang-sau',species:['olm','bo-leptodirus'],
 desc:B('Olm sống trong nước ngầm hang đá vôi vùng Dinaric. Một nghiên cứu năm 2011 ước tính tuổi thọ tối đa khoảng 102 năm. Bọ cổ dài Leptodirus được mô tả từ hang Postojna năm 1832.','The olm lives in the groundwater of Dinaric limestone caves. A 2011 study estimated a maximum lifespan of about 102 years. The beetle Leptodirus was described from Postojna Cave in 1832.'),
 sources:[olmS,S('Importance of discovery of the first cave beetle Leptodirus hochenwartii Schmidt, 1832','https://digitalcommons.usf.edu/kip_articles/2749')]},
{id:'cot-dia-tang',name:B('Cột địa tầng','Strata column'),region:'toan-cau',zone:'hoa-thach',species:['voi-ma-mut','ho-rang-kiem','vuon-khong-lo','khung-long-bao-chua','tam-giac-ba-sung','khung-long-lung-kiem','archaeopteryx','ca-ham-sat','tiktaalik','bo-ba-thuy'],
 desc:B('Trượt từ lớp trẻ xuống lớp cổ: voi ma mút, khủng long, cá giáp, bọ ba thuỳ. Mỗi loài ghi niên đại theo nguồn bảo tàng.','Slide from young layers to old: mammoths, dinosaurs, armoured fish, trilobites. Each age comes from a museum source.'),
 sources:[cam,ucmp]}
]};
fs.writeFileSync('/Users/lap60775/a4b/game/landing/long-dat/data/zones.json',JSON.stringify(doc,null,1)+'\n');

"use strict";
/* Đấu Từ Đánh Quái — từ vựng (hình = SVG có sẵn ở shared/art/learn/icons). KHÔNG dùng giọng đọc.
   W: [tiếng Anh, nghĩa tiếng Việt, tên hình ('' = không có hình), bậc 1-3, nhóm]. Nhóm: an con vật, fo đồ ăn, th đồ vật,
     bo cơ thể, we thiên nhiên, cl quần áo, tr phương tiện, co màu, ac hành động, ad tính từ, fa gia đình. */
const W = [];
const addW = (cat, tier, s) => s.split("|").forEach(x => { const p = x.split(","); W.push([p[0], p[1], p[2] === undefined ? p[0] : p[2], tier, cat]); });
addW("an", 1, "cat,con mèo|dog,con chó|bird,con chim|fish,con cá|duck,con vịt|cow,con bò|pig,con heo|chicken,con gà|rabbit,con thỏ|frog,con ếch|bear,con gấu|bee,con ong");
addW("an", 2, "lion,sư tử|monkey,con khỉ|elephant,con voi|horse,con ngựa|sheep,con cừu|snake,con rắn|turtle,con rùa|giraffe,hươu cao cổ|butterfly,con bướm|ant,con kiến|crab,con cua|owl,con cú");
addW("an", 3, "fox,con cáo|wolf,chó sói|swan,thiên nga|goat,con dê|dragon,con rồng|unicorn,kỳ lân|ladybug,bọ rùa|raccoon,gấu mèo");
addW("fo", 1, "apple,quả táo|banana,quả chuối|egg,quả trứng|milk,sữa|bread,bánh mì|cake,bánh kem|cookie,bánh quy");
addW("fo", 2, "carrot,cà rốt|tomato,cà chua|pizza,bánh pizza|candy,kẹo|rice,cơm|pear,quả lê|grapes,chùm nho|strawberry,dâu tây|watermelon,dưa hấu|orange,quả cam");
addW("fo", 3, "mango,quả xoài|peach,quả đào|coconut,quả dừa|cabbage,bắp cải|lollipop,kẹo mút|mushroom,cây nấm");
addW("th", 1, "ball,quả bóng|book,quyển sách|hat,cái mũ|cup,cái cốc|bed,cái giường|chair,cái ghế|house,ngôi nhà|car,xe hơi|balloon,bóng bay");
addW("th", 2, "bus,xe buýt|key,chìa khóa|clock,đồng hồ|door,cửa ra vào|pencil,bút chì|ruler,thước kẻ|backpack,ba lô|umbrella,cái ô|kite,con diều|drum,cái trống|box,cái hộp|"
  + "bowl,cái bát|basket,cái giỏ");
addW("th", 3, "window,cửa sổ|gift,món quà|lock,ổ khóa|map,bản đồ|bulb,bóng đèn,bulb|candle,cây nến|crown,vương miện|laptop,máy tính xách tay|headphones,tai nghe");
addW("bo", 2, "eye,con mắt|ear,cái tai|nose,cái mũi|mouth,cái miệng|foot,bàn chân|tooth,cái răng|tongue,cái lưỡi|leg,cái chân");
addW("we", 1, "sun,mặt trời|moon,mặt trăng|star,ngôi sao|tree,cái cây|flower,bông hoa");
addW("we", 2, "rain,cơn mưa|snow,tuyết|cloud,đám mây|rainbow,cầu vồng|leaf,chiếc lá");
addW("we", 3, "wind,cơn gió|mountain,ngọn núi");
addW("cl", 2, "shirt,áo sơ mi|shoe,chiếc giày");
addW("cl", 3, "sock,chiếc tất|dress,cái váy|scarf,khăn quàng|shorts,quần short|sunglasses,kính râm");
addW("tr", 2, "plane,máy bay|train,tàu hỏa|ship,tàu thủy|bike,xe đạp");
addW("tr", 3, "rocket,tên lửa|helicopter,trực thăng|motorbike,xe máy|sailboat,thuyền buồm");
addW("co", 1, "red,màu đỏ,redball|blue,màu xanh dương,blueball|green,màu xanh lá,greenball|yellow,màu vàng,yellowball");
addW("co", 2, "orange,màu cam,orangeball|purple,màu tím,purpleball|brown,màu nâu,brownball|black,màu đen,blackball|white,màu trắng,whiteball");
addW("co", 3, "gray,màu xám,graysquare");
addW("ac", 1, "run,chạy,|jump,nhảy,|eat,ăn,|drink,uống,|sleep,ngủ,|sing,hát,");
addW("ac", 2, "read,đọc,|write,viết,|swim,bơi,|walk,đi bộ,|open,mở,|close,đóng,");
addW("ac", 3, "climb,trèo,|throw,ném,|catch,bắt,|draw,vẽ,|cook,nấu ăn,|laugh,cười,");
addW("ad", 1, "big,to,|small,nhỏ,|hot,nóng,|cold,lạnh,|happy,vui,");
addW("ad", 2, "sad,buồn,|fast,nhanh,|slow,chậm,|tall,cao,|short,thấp,|new,mới,|old,cũ,");
addW("ad", 3, "strong,khỏe,|hungry,đói,|thirsty,khát,|clean,sạch,|dirty,bẩn,|quiet,yên lặng,");
addW("fa", 1, "mom,mẹ,|dad,bố,|baby,em bé,");
addW("fa", 2, "brother,anh/em trai,|sister,chị/em gái,|friend,bạn,|teacher,cô giáo,");
addW("fa", 3, "grandma,bà,|grandpa,ông,");
/* số đếm: hình = N chiếc bánh/ngôi sao (vẽ lúc chơi); bậc 1: 1-5, bậc 2: 6-10 */
const NUMS = [["one", "một"], ["two", "hai"], ["three", "ba"], ["four", "bốn"], ["five", "năm"], ["six", "sáu"], ["seven", "bảy"], ["eight", "tám"], ["nine", "chín"], ["ten", "mười"]];

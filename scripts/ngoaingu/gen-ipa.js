/* Sinh landing/ngoaingu/data/ipa.json: bảng 44 âm tiếng Anh (20 nguyên âm + 24 phụ âm), mỗi âm 2 từ ví dụ + mô tả khẩu hình (VI/EN).
   Giọng đọc = đọc TỪ VÍ DỤ bằng giọng sẵn có của site (shared/tts.js), KHÔNG tổng hợp âm đơn lẻ. Chạy: node scripts/ngoaingu/gen-ipa.js (tool: js/tools/t-ipa.js) */
const fs = require("fs"), path = require("path");
// [ipa, nhóm, từ 1, từ 2, mô tả VI, mô tả EN]; nhóm: sv ngắn · lv dài · di đôi · vl phụ âm vô thanh · vd phụ âm hữu thanh
const D = [
  ["ɪ", "sv", "ship", "sit", "Môi thả lỏng, lưỡi cao ở giữa miệng, ngắn hơn \"i\" tiếng Việt.", "Lips relaxed, tongue high but loose, shorter than \"ee\"."],
  ["e", "sv", "bed", "head", "Miệng mở vừa, lưỡi ở giữa phía trước, môi hơi bè.", "Mouth half open, tongue mid-front, lips slightly spread."],
  ["æ", "sv", "cat", "bad", "Mở miệng rộng, hàm dưới hạ thấp, lưỡi trước thấp, môi bè.", "Open wide, jaw low, front of tongue low, lips spread."],
  ["ʌ", "sv", "cup", "bus", "Miệng mở nhẹ, lưỡi thả ở giữa, môi không tròn, âm ngắn từ cổ họng.", "Mouth slightly open, tongue relaxed in the centre, lips not rounded."],
  ["ʊ", "sv", "book", "foot", "Môi tròn nhẹ và thả lỏng, lưỡi lùi và cao vừa, ngắn.", "Lips loosely rounded, tongue back and fairly high, short."],
  ["ɒ", "sv", "hot", "box", "Miệng mở khá rộng, môi tròn nhẹ, lưỡi lùi và thấp (giọng Mỹ gần \"a\").", "Mouth fairly open, lips slightly rounded, tongue back and low (US: like \"ah\")."],
  ["ə", "sv", "about", "teacher", "Âm yếu nhất: miệng thả lỏng, lưỡi nằm giữa, rất ngắn, hay ở âm tiết không nhấn.",
    "The weakest sound: everything relaxed, tongue central, very short, in unstressed syllables."],
  ["iː", "lv", "see", "sheep", "Môi bè như cười, lưỡi cao và căng ở phía trước, kéo dài.", "Lips spread as in a smile, tongue high and tense at the front, held long."],
  ["ɑː", "lv", "car", "father", "Miệng mở rộng, lưỡi thấp và lùi, kéo dài, môi không tròn.", "Mouth wide open, tongue low and back, held long, lips not rounded."],
  ["ɔː", "lv", "door", "call", "Môi tròn, hàm hạ vừa, lưỡi lùi, kéo dài.", "Lips rounded, jaw half low, tongue back, held long."],
  ["uː", "lv", "blue", "food", "Môi tròn và chu ra, lưỡi cao ở phía sau, kéo dài.", "Lips rounded and pushed forward, tongue high at the back, held long."],
  ["ɜː", "lv", "bird", "learn", "Môi thả lỏng không tròn, lưỡi ở giữa hơi cong lên, kéo dài.", "Lips relaxed, not rounded, tongue central and slightly raised, held long."],
  ["eɪ", "di", "day", "make", "Bắt đầu như \"e\", trượt lên \"ɪ\"; hàm khép dần.", "Start at \"e\" and glide up to \"ɪ\"; the jaw closes gradually."],
  ["aɪ", "di", "my", "time", "Bắt đầu miệng mở rộng như \"a\", trượt lên \"ɪ\"; hàm khép dần.", "Start wide open like \"a\" and glide to \"ɪ\"; the jaw closes gradually."],
  ["ɔɪ", "di", "boy", "coin", "Bắt đầu môi tròn \"ɔ\", trượt sang \"ɪ\", môi bè dần.", "Start with rounded \"ɔ\" and glide to \"ɪ\"; lips spread out."],
  ["əʊ", "di", "go", "home", "Bắt đầu miệng thả lỏng \"ə\", trượt sang \"ʊ\", môi tròn dần.", "Start relaxed \"ə\" and glide to \"ʊ\"; lips round gradually."],
  ["aʊ", "di", "now", "house", "Bắt đầu miệng mở rộng \"a\", trượt sang \"ʊ\", môi tròn dần.", "Start wide open \"a\" and glide to \"ʊ\"; lips round gradually."],
  ["ɪə", "di", "here", "near", "Bắt đầu \"ɪ\", trượt về giữa miệng \"ə\".", "Start at \"ɪ\" and glide to the central \"ə\"."],
  ["eə", "di", "hair", "care", "Bắt đầu \"e\", trượt về giữa miệng \"ə\".", "Start at \"e\" and glide to the central \"ə\"."],
  ["ʊə", "di", "tour", "pure", "Bắt đầu \"ʊ\" môi tròn, trượt về \"ə\" (nhiều người nay đọc thành \"ɔː\").", "Start at rounded \"ʊ\" and glide to \"ə\" (many speakers now say \"ɔː\")."],
  ["p", "vl", "pen", "stop", "Hai môi khép, dồn hơi rồi bật ra; không rung dây thanh. Đặt tay trước miệng thấy luồng hơi.",
    "Lips closed, air builds up then bursts out; no voice. A hand in front of the mouth feels a puff."],
  ["t", "vl", "tea", "cat", "Đầu lưỡi chạm lợi trên, bật hơi; không rung dây thanh.", "Tongue tip touches the ridge behind the upper teeth, then releases a puff; no voice."],
  ["k", "vl", "key", "back", "Phần sau lưỡi chạm vòm mềm, bật hơi; không rung dây thanh.", "Back of the tongue touches the soft palate, then releases a puff; no voice."],
  ["f", "vl", "fish", "off", "Răng trên chạm môi dưới, thổi hơi ra qua khe; không rung dây thanh.", "Upper teeth touch the lower lip, air flows through; no voice."],
  ["θ", "vl", "think", "bath", "Đặt đầu lưỡi giữa hai hàm răng, thổi hơi nhẹ; không rung dây thanh.", "Tongue tip between the teeth, a gentle stream of air; no voice."],
  ["s", "vl", "sun", "bus", "Đầu lưỡi gần lợi trên, hàm răng gần khít, hơi thoát thành tiếng xì; không rung.",
    "Tongue tip near the upper ridge, teeth almost together, a hissing air stream; no voice."],
  ["ʃ", "vl", "she", "fish", "Môi chu nhẹ, lưỡi nâng lên sát vòm miệng, tiếng \"sh\"; không rung dây thanh.", "Lips slightly rounded, tongue raised near the palate, an \"sh\" sound; no voice."],
  ["h", "vl", "hat", "behind", "Chỉ thở hơi ra từ cổ họng, miệng đã sẵn tư thế âm sau; không rung.", "Just breathe out from the throat, the mouth already in position for the next sound; no voice."],
  ["tʃ", "vl", "chair", "watch", "Bật \"t\" rồi chuyển ngay sang \"ʃ\" như một âm; không rung dây thanh.", "A \"t\" released straight into \"ʃ\" as one sound; no voice."],
  ["b", "vd", "bag", "job", "Giống \"p\" nhưng dây thanh rung; hai môi khép rồi bật ra.", "Like \"p\" but with voice; lips closed then released."],
  ["d", "vd", "dog", "bed", "Giống \"t\" nhưng dây thanh rung; đầu lưỡi chạm lợi trên.", "Like \"t\" but with voice; tongue tip on the upper ridge."],
  ["g", "vd", "go", "bag", "Giống \"k\" nhưng dây thanh rung; sau lưỡi chạm vòm mềm.", "Like \"k\" but with voice; back of the tongue on the soft palate."],
  ["v", "vd", "van", "love", "Giống \"f\" nhưng dây thanh rung; răng trên chạm môi dưới.", "Like \"f\" but with voice; upper teeth on the lower lip."],
  ["ð", "vd", "this", "mother", "Giống \"θ\" nhưng dây thanh rung; đầu lưỡi giữa hai hàm răng.", "Like \"θ\" but with voice; tongue tip between the teeth."],
  ["z", "vd", "zoo", "nose", "Giống \"s\" nhưng dây thanh rung; đặt tay lên cổ thấy rung.", "Like \"s\" but with voice; a hand on the throat feels the buzz."],
  ["ʒ", "vd", "vision", "measure", "Giống \"ʃ\" nhưng dây thanh rung; môi chu nhẹ, lưỡi nâng sát vòm.", "Like \"ʃ\" but with voice; lips slightly rounded, tongue near the palate."],
  ["dʒ", "vd", "job", "bridge", "Bật \"d\" rồi chuyển ngay sang \"ʒ\" như một âm; dây thanh rung.", "A \"d\" released straight into \"ʒ\" as one sound; with voice."],
  ["m", "vd", "man", "come", "Hai môi khép, hơi thoát qua mũi; dây thanh rung.", "Lips closed, air goes out through the nose; with voice."],
  ["n", "vd", "no", "sun", "Đầu lưỡi chạm lợi trên, hơi thoát qua mũi; dây thanh rung.", "Tongue tip on the upper ridge, air through the nose; with voice."],
  ["ŋ", "vd", "sing", "long", "Sau lưỡi chạm vòm mềm, hơi thoát qua mũi (như \"ng\" cuối từ); không bật ra \"g\".",
    "Back of the tongue on the soft palate, air through the nose (final \"ng\"); do not add a \"g\"."],
  ["l", "vd", "leg", "ball", "Đầu lưỡi chạm lợi trên, hơi thoát hai bên lưỡi; dây thanh rung.", "Tongue tip on the upper ridge, air flows round the sides; with voice."],
  ["r", "vd", "red", "carry", "Đầu lưỡi cuộn nhẹ lên, KHÔNG chạm vòm miệng, môi hơi chu; dây thanh rung.",
    "Tongue tip curls back without touching the roof of the mouth, lips slightly rounded; with voice."],
  ["w", "vd", "we", "away", "Môi chu tròn rồi mở ra nhanh sang âm sau; dây thanh rung.", "Lips rounded, then opened quickly into the next sound; with voice."],
  ["j", "vd", "yes", "beyond", "Lưỡi nâng cao sát vòm miệng như \"i\". Trượt nhanh sang âm sau, không dừng.", "Tongue raised near the palate like \"ee\", then glides quickly into the next sound."],
];
const G = { sv: "short", lv: "long", di: "diph", vl: "unvoiced", vd: "voiced" };
if (D.length !== 44 || new Set(D.map((x) => x[0])).size !== 44) throw new Error("cần đúng 44 âm khác nhau, có " + D.length);
const items = D.map(([ipa, g, w1, w2, vi, en]) => ({ ipa, group: G[g], words: [w1, w2], vi, en }));
const out = path.join(__dirname, "..", "..", "landing", "ngoaingu", "data", "ipa.json");
fs.writeFileSync(out, JSON.stringify({ groups: ["short", "long", "diph", "unvoiced", "voiced"], items }));
console.log("✓ " + out + " · " + items.length + " âm");

/* SINH thư viện icon SVG kiểu Pop (thay emoji) -> learn/js/pop-icons.js (window.PI). Nguồn: scripts/art/pop-icons/{core,food,misc,ui}.js.
   PI.svg(tên) → chuỗi <svg>; PI.h(chuỗi HTML) → thay mọi emoji đã biết bằng icon tương ứng. Chạy: node scripts/art/gen-pop-icons.js */
const fs = require("fs"), path = require("path");
const ic = Object.assign({}, require("./pop-icons/food"), require("./pop-icons/misc"), require("./pop-icons/ui"));
const MAP = {
  "🍎": "apple", "🧃": "juice", "🍰": "cake", "🥛": "milk", "🍪": "cookie", "🍌": "banana", "🍕": "pizza", "🍵": "tea", "🍦": "icecream", "🥪": "sandwich", "☕": "coffee", "🍔": "burger", "🍩": "donut", "🍞": "bread", "🍲": "soup", "💧": "water",
  "🧀": "cheese", "🍅": "tomato", "🥬": "lettuce", "🥕": "carrot", "🍄": "mushroom", "🥒": "cucumber", "🫓": "dough", "🥩": "meat", "🍖": "drumstick", "🐟": "fish", "🍚": "rice", "🥣": "bowl", "🌅": "sunrise", "😋": "yum", "🎂": "birthday",
  "🗽": "statue", "🏈": "football", "🌭": "hotdog", "🎎": "dolls", "🍣": "sushi", "🗻": "fuji", "🗼": "eiffel", "🥐": "croissant", "🎨": "palette", "⚽": "soccer", "🦜": "parrot", "🏖️": "beach", "🦘": "kangaroo", "🐨": "koala", "🪃": "boomerang",
  "🌙": "moon", "⭐": "star", "🎁": "gift", "🇺🇸": "flag_us", "🇯🇵": "flag_jp", "🇫🇷": "flag_fr", "🇧🇷": "flag_br", "🇦🇺": "flag_au",
  "🏦": "bank", "🏥": "hospital", "🏫": "school", "📮": "postbox", "🛒": "cart", "⛲": "fountain", "🌳": "tree", "📚": "library", "🌱": "sprout", "🌻": "sunflower", "🥚": "egg", "🐣": "hatch", "🐥": "chick", "🐔": "hen",
  "☁️": "cloud", "🌧️": "rain", "🌈": "rainbow", "☀️": "sun", "🪑": "chair", "🎶": "music", "🧑‍🍳": "chef", "👩‍🍳": "chef", "🏆": "trophy", "🔥": "fire", "🧼": "soap", "🪙": "coin", "🧑": "person",
  "🧬": "dna", "🐾": "paw", "🫧": "bubbles", "📖": "book", "📒": "notebook", "🏠": "house", "🏪": "shop", "💵": "cash", "🗺️": "map", "🔁": "swap", "🔔": "bell", "🔊": "speaker", "✕": "close", "↺": "undo", "🍃": "leaf", "💨": "puff", "✨": "sparkle", "❔": "question",
  "❓": "question", "📍": "pin", "→": "arrow", "⛺": "tent", "🏮": "lantern", "🧧": "redenv", "🎄": "xmas"
};
const missing = Object.values(MAP).filter(n => !ic[n]); if (missing.length) { console.error("thiếu icon:", missing); process.exit(1); }
const EXTRA = ["bun", "pot", "board", "knife", "plate", "salad", "check"];   /* icon gọi trực tiếp PI.svg(tên), không có emoji tương ứng */
const used = {}; EXTRA.forEach(n => { used[n] = null; }); Object.values(MAP).concat(EXTRA).forEach(n => { used[n] = '<svg class="pi" viewBox="0 0 64 64" aria-hidden="true" focusable="false">' + ic[n]() + "</svg>"; });
const out = "/* SINH BỞI scripts/art/gen-pop-icons.js — không sửa tay. Thư viện icon SVG kiểu Pop thay emoji (" + Object.keys(used).length + " icon). */\n(function (root) {\n  \"use strict\";\n  const ICONS = " + JSON.stringify(used) + ";\n  const MAP = " + JSON.stringify(MAP) + ";\n" +
  "  const keys = Object.keys(MAP).map(k => k.replace(/\\uFE0F/g, \"\")).sort((a, b) => b.length - a.length), rx = new RegExp(keys.map(k => k.replace(/[.*+?^${}()|[\\]\\\\]/g, \"\\\\$&\") + \"\\\\uFE0F?\").join(\"|\"), \"g\"), norm = {};\n  Object.keys(MAP).forEach(k => { norm[k.replace(/\\uFE0F/g, \"\")] = MAP[k]; });\n" +
  "  root.PI = { svg: n => ICONS[n] || \"\", name: ch => norm[String(ch).replace(/\\uFE0F/g, \"\")] || \"\", h: s => String(s).replace(rx, m => ICONS[norm[m.replace(/\\uFE0F/g, \"\")]] || m) };\n" +
  "  /* TỰ ĐỘNG: mọi gán innerHTML / insertAdjacentHTML có emoji đã biết đều được thay bằng icon SVG; chỗ gán textContent phải tự dùng PI.h + innerHTML */\n" +
  "  const D = Object.getOwnPropertyDescriptor(Element.prototype, \"innerHTML\"), IA = Element.prototype.insertAdjacentHTML;\n" +
  "  Object.defineProperty(Element.prototype, \"innerHTML\", { get: D.get, set: function (v) { D.set.call(this, typeof v === \"string\" ? root.PI.h(v) : v); }, configurable: true });\n" +
  "  Element.prototype.insertAdjacentHTML = function (pos, h) { return IA.call(this, pos, typeof h === \"string\" ? root.PI.h(h) : h); };\n})(window);\n";
fs.writeFileSync(path.join(__dirname, "../../learn/js/pop-icons.js"), out);
console.log("pop-icons:", Object.keys(used).length, "icon,", (out.length / 1024).toFixed(0), "KB");

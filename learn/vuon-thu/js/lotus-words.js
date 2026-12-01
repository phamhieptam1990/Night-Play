/* NHẢY LÁ SEN · kho từ + tạo ván. Từ ghép từ các "đơn vị": lớp 1–2 = phụ âm đầu + vần (c|á), lớp 3–5 = âm tiết (cà|chua). Mỗi hàng lá sen có 3 lá, 1 lá đúng, 2 lá nhiễu CÙNG LOẠI.
   ic = tên biểu tượng PI (hình minh hoạ). */
(function (V) {
  "use strict";
  const W2 = [["cá", "c|á", "fish"], ["gà", "g|à", "hen"], ["mưa", "m|ưa", "rain"], ["mây", "m|ây", "cloud"], ["nhà", "nh|à", "house"], ["cây", "c|ây", "tree"], ["sữa", "s|ữa", "milk"], ["cơm", "c|ơm", "rice"],
    ["bát", "b|át", "bowl"], ["táo", "t|áo", "apple"], ["bánh", "b|ánh", "cake"], ["trứng", "tr|ứng", "egg"], ["sách", "s|ách", "book"], ["sao", "s|ao", "star"], ["trăng", "tr|ăng", "moon"], ["nắng", "n|ắng", "sun"], ["ghế", "gh|ế", "chair"], ["chuối", "ch|uối", "banana"]];
  const WS = [["cà chua", "cà|chua", "tomato"], ["cà rốt", "cà|rốt", "carrot"], ["bánh mì", "bánh|mì", "bread"], ["mặt trời", "mặt|trời", "sun"], ["mặt trăng", "mặt|trăng", "moon"], ["ngôi sao", "ngôi|sao", "star"], ["ngôi nhà", "ngôi|nhà", "house"], ["cầu vồng", "cầu|vồng", "rainbow"],
    ["quả chuối", "quả|chuối", "banana"], ["quả táo", "quả|táo", "apple"], ["quả trứng", "quả|trứng", "egg"], ["gà con", "gà|con", "chick"], ["con vẹt", "con|vẹt", "parrot"], ["cây dừa", "cây|dừa", "tree"], ["ngôi trường", "ngôi|trường", "school"], ["quyển sách", "quyển|sách", "book"], ["chiếc ghế", "chiếc|ghế", "chair"], ["bát cơm", "bát|cơm", "rice"],
    ["hoa hướng dương", "hoa|hướng|dương", "sunflower"], ["bát cơm trắng", "bát|cơm|trắng", "rice"], ["quả cà chua", "quả|cà|chua", "tomato"], ["củ cà rốt", "củ|cà|rốt", "carrot"]];
  const ONS = ["b", "c", "d", "g", "h", "k", "l", "m", "n", "s", "t", "v", "x", "ch", "tr", "nh", "gh", "th", "kh", "ph"], RIM = ["a", "á", "à", "ây", "ưa", "ữa", "ơm", "át", "ánh", "ứng", "ách", "ao", "ăng", "ắng", "ế", "uối", "ôi", "ân", "ạ", "ả"];
  const sh = V.shuffle || (a => a.slice().sort(() => Math.random() - .5));
  const rows = (units, kind, pool) => units.map((u, i) => { const pl = pool(kind, i), bad = sh(pl.filter((x, j) => x !== u && pl.indexOf(x) === j)).slice(0, 2), o = sh([u].concat(bad)); return { ans: u, opts: o, lane: o.indexOf(u) }; });
  /* g = lớp, n = số từ → [{w, ic, units:[{ans,opts,lane}]}] */
  V.lotusPlan = (g, n) => {
    const syl = g >= 3, bank = sh(syl ? WS.filter(w => g >= 5 || w[1].split("|").length < 3 || Math.random() < .35) : W2), allSyl = [].concat.apply([], WS.map(w => w[1].split("|")));
    const pool = (kind, i) => syl ? allSyl : (i === 0 ? ONS : RIM);
    const names = (syl ? WS : W2).map(x => x[0]);
    return bank.slice(0, n).map(w => { const bad = sh(names.filter(x => x !== w[0])).slice(0, 2), o = sh([w[0]].concat(bad));
      return { w: w[0], ic: w[2], units: rows(w[1].split("|"), syl ? "s" : "o", pool), wordRow: { ans: w[0], opts: o, lane: o.indexOf(w[0]) } }; });   /* wordRow: hàng nhận mặt chữ (chọn TỪ đúng với hình) */
  };
})(window.VT);

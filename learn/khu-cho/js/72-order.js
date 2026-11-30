/* TẠO ĐƠN HÀNG bằng tiếng Anh theo LỚP + hạng quán: thực đơn rộng dần (6→16 món), số món khác nhau 1→3, số lượng tới = lớp, câu nói dài/lịch sự dần (lớp 1 "Apple, please!" … lớp 5 "Could I have…? That's all, thank you."). */
(function () {
  "use strict";
  const pick = a => a[Math.floor(Math.random() * a.length)], shuffle = a => a.slice().sort(() => Math.random() - .5);
  const art = n => /^[aeiou]/.test(n) ? "an " : "a ", NUMW = ["", "", "two ", "three ", "four ", "five "];
  const UNC = { milk: "glass of milk", tea: "cup of tea", coffee: "cup of coffee", water: "bottle of water", soup: "bowl of soup", bread: "slice of bread", icecream: "ice cream" };
  const UPL = { milk: "glasses of milk", tea: "cups of tea", coffee: "cups of coffee", water: "bottles of water", soup: "bowls of soup", bread: "slices of bread", icecream: "ice creams" };
  const phrase = (id, q) => { const m = KC.MENU.find(x => x[0] === id), name = m[2]; if (q > 1) return NUMW[q] + (UPL[id] || KC.PL[id] || name); return UNC[id] ? art(UNC[id]) + UNC[id] : art(name) + name; };
  KC.menuFor = lv => KC.MENU.slice(0, Math.max([4, 6, 8, 12, 16][lv - 1], [6, 8, 10, 13, 16][KC.curGrade() - 1]));
  KC.makeOrder = lv => {
    const g = KC.curGrade(), ids = shuffle(KC.menuFor(lv)).map(m => m[0]), kinds = g >= 4 || lv >= 5 ? 3 : g >= 3 || lv >= 3 ? 2 : 1, items = {}, maxQ = Math.max(1, Math.min(5, g));
    ids.slice(0, kinds).forEach(id => { items[id] = maxQ > 1 ? 1 + Math.floor(Math.random() * maxQ) : 1; });
    const ps = Object.keys(items).map(id => phrase(id, items[id])), list = ps.length > 1 ? ps.slice(0, -1).join(", ") + " and " + ps[ps.length - 1] : ps[0], cap = list.charAt(0).toUpperCase() + list.slice(1);
    const T = [[cap + ", please!"], ["I want " + list + "."], ["Can I have " + list + ", please?"], ["I would like " + list + ", please."], ["Could I have " + list + ", please? That's all, thank you."]];
    return { items: items, text: pick(T[Math.min(g, 5) - 1].concat(g >= 3 ? T[g - 2] : [])) };
  };
  KC.same = (a, b) => { const ka = Object.keys(a), kb = Object.keys(b); return ka.length === kb.length && ka.every(k => a[k] === b[k]); };
})();

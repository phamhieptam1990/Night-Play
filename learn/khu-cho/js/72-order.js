/* TẠO ĐƠN HÀNG bằng tiếng Anh theo hạng quán: 1 hạng 1 món · 2 hạng 2-3 cái · 3 hạng hai món · 4 hai món có số lượng · 5 ba món. Trả về {items:{id:số}, text} và câu đọc cho khách. */
(function () {
  "use strict";
  const pick = a => a[Math.floor(Math.random() * a.length)], shuffle = a => a.slice().sort(() => Math.random() - .5);
  const art = n => /^[aeiou]/.test(n) ? "an " : "a ";
  const phrase = (id, q) => { const m = KC.MENU.find(x => x[0] === id), name = m[2]; return q > 1 ? ["", "", "two ", "three "][q] + (KC.PL[id] || name) : art(name) + name; };
  KC.menuFor = lv => KC.MENU.slice(0, [4, 6, 8, 12, 16][lv - 1]);
  KC.makeOrder = lv => {
    const ids = shuffle(KC.menuFor(lv)).map(m => m[0]), kinds = lv >= 5 ? 3 : lv >= 3 ? 2 : 1, items = {};
    ids.slice(0, kinds).forEach(id => { items[id] = (lv === 2 || lv >= 4) ? 2 + Math.floor(Math.random() * 2) : 1; });
    const ps = Object.keys(items).map(id => phrase(id, items[id])), list = ps.length > 1 ? ps.slice(0, -1).join(", ") + " and " + ps[ps.length - 1] : ps[0];
    const text = kinds === 1 ? pick(["Can I have " + list + ", please?", "I would like " + list + ", please.", list.charAt(0).toUpperCase() + list.slice(1) + ", please!"]) : pick(["I would like " + list + ", please.", "Can I have " + list + ", please?"]);
    return { items: items, text: text };
  };
  KC.same = (a, b) => { const ka = Object.keys(a), kb = Object.keys(b); return ka.length === kb.length && ka.every(k => a[k] === b[k]); };
})();

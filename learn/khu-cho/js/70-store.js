/* TỰ MỞ QUÁN — dữ liệu + ví (kc:pf:<pf>:wal): xu tip, số khách đã phục vụ, quà lưu niệm, chuỗi ngày, quà ngày. Quán lên hạng theo số khách (KC.shopLv). Khách các nước mở dần theo số chủ đề tiếng Anh đã học. */
(function () {
  "use strict";
  const LVT = [0, 6, 16, 32, 52];
  KC.MENU = [["apple", "🍎", "apple"], ["juice", "🧃", "juice"], ["cake", "🍰", "cake"], ["milk", "🥛", "milk"], ["cookie", "🍪", "cookie"], ["banana", "🍌", "banana"], ["pizza", "🍕", "pizza"], ["tea", "🍵", "tea"],
    ["icecream", "🍦", "ice cream"], ["sandwich", "🥪", "sandwich"], ["coffee", "☕", "coffee"], ["burger", "🍔", "burger"], ["donut", "🍩", "donut"], ["bread", "🍞", "bread"], ["soup", "🍲", "soup"], ["water", "💧", "water"]];
  KC.PL = { sandwich: "sandwiches", cookie: "cookies", apple: "apples", banana: "bananas", cake: "cakes", juice: "juices", pizza: "pizzas", donut: "donuts", burger: "burgers" };
  KC.NATIONS = [{ id: "us", flag: "🇺🇸", name: "Emma", from: "the USA", say: "Hi!", gift: ["🗽", "🏈", "🌭"], pet: "meo" }, { id: "jp", flag: "🇯🇵", name: "Yuki", from: "Japan", say: "Hello!", gift: ["🎎", "🍣", "🗻"], pet: "tho" },
    { id: "fr", flag: "🇫🇷", name: "Pierre", from: "France", say: "Good morning!", gift: ["🗼", "🥐", "🎨"], pet: "gau" }, { id: "br", flag: "🇧🇷", name: "Ana", from: "Brazil", say: "Hello, friend!", gift: ["⚽", "🦜", "🏖️"], pet: "heo" },
    { id: "au", flag: "🇦🇺", name: "Jack", from: "Australia", say: "G'day!", gift: ["🦘", "🐨", "🪃"], pet: "meo" }];
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const pf = () => { const p = String(get("learn:pf") || "1"); return /^[A-Za-z0-9_-]{1,16}$/.test(p) ? p : "1"; };
  const wkey = () => "kc:pf:" + pf() + ":wal" + (KC.curGrade() > 1 ? ":" + KC.curGrade() : "");   /* mỗi lớp một quán riêng: ví, hạng, quà, kho món (lớp 1 giữ khoá cũ) */
  KC.wal = () => { try { const o = JSON.parse(get(wkey()) || "null"); if (o && typeof o === "object") { o.sv = o.sv || {}; return o; } } catch (e) {} return { coins: 0, served: 0, streak: 0, gift: "", sv: {} }; };
  KC.walSave = o => { try { localStorage.setItem(wkey(), JSON.stringify(o)); } catch (e) {} };
  KC.shopLv = () => { const n = KC.wal().served; let lv = 1; LVT.forEach((t, i) => { if (n >= t) lv = i + 1; }); return lv; };
  KC.nextLv = () => { const lv = KC.shopLv(); return lv < 5 ? LVT[lv] : null; };
  KC.learnedTopics = () => KC.all().reduce((a, d) => a + d.done, 0);
  KC.passedTopics = () => KC.all().reduce((a, d) => a + d.passed, 0);
  KC.nations = () => KC.NATIONS.slice(0, Math.max(1, Math.min(5, 1 + Math.floor(KC.learnedTopics() / 2) + KC.passedTopics())));   /* mở nước mới: cứ 2 chủ đề đã học HOẶC 1 bài kiểm tra qua (≥3★) */
  KC.progress = () => { const it = KC.items(); return { d: it.filter(x => x.done).length, p: it.filter(x => x.status === "passed" || x.status === "star").length, s: it.filter(x => x.status === "star").length }; };
  KC.night = () => { const h = new Date().getHours(); return h >= 18 && h < 22; };   /* Phiên chợ đêm 18–22h: khách VIP, tip nhân đôi */
  KC.today = () => { const d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); };
  const EV = [["12-20", 6, "Christmas", "🎄"], ["02-06", 8, "Tet", "🧧"], ["09-15", 5, "Mid-Autumn", "🏮"]];   /* gần đúng theo tháng-ngày; thưởng nhân đôi */
  KC.event = () => { const n = new Date(), y = n.getFullYear(); for (const e of EV) for (const yy of [y - 1, y, y + 1]) if (Math.abs(n - new Date(yy + "-" + e[0] + "T12:00:00")) <= e[1] * 864e5) return { name: e[2], ic: e[3] }; return null; };
  KC.mul = () => (KC.night() ? 2 : 1) * (KC.event() ? 2 : 1);
  KC.claim = () => {
    const w = KC.wal(), t = KC.today(); if (w.gift === t) return null; const gap = w.gift ? Math.round((new Date(t + "T12:00:00") - new Date(w.gift + "T12:00:00")) / 864e5) : 9;
    w.streak = gap === 1 ? w.streak + 1 : 1; w.gift = t; let c = (3 + Math.min(w.streak, 5)) * KC.mul(); if (w.streak % 7 === 0) c += 10 * KC.mul();   /* ngày thứ 7 liên tiếp: quà lớn */
    w.coins += c; KC.walSave(w); return { coins: c, streak: w.streak, big: w.streak % 7 === 0 };
  };
})();

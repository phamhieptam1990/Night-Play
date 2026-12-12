/* Clip mảng GAME. Mỗi clip = { id, hook, hint, title, mascot, url, note, url0, play }. Hàm play chỉ ĐIỀU KHIỂN game thật bằng Rec (không sửa game).
   gia-cho-viet: Đoán Giá Chợ Việt (Night Play): vào ván bằng nút Chơi ngay, ván cố định seed có "Rau muống" ở câu 1,
   dừng cho người xem đoán, đoán sai rồi GIỮ màn lộ giá, các câu sau đoán chuẩn nhanh, xem điểm. */
const NOTE = "Chơi miễn phí · không quảng cáo";
const GATE_CSS = "#npSndGo{display:none!important}";

/* tìm seed mà câu đầu là món cần (genRound/begin là hàm toàn cục của trang game) */
const seedFor = (r, name) => r.p.evaluate((n) => { for (let s = 1; s < 20000; s++) if (genRound(s)[0].it.vi === n) return s; return 1; }, name);
/* kéo thanh trượt mượt tới giá trị v (phát sự kiện input như người chơi) trong ms */
const slide = (r, v, ms) => r.p.evaluate((v, ms) => new Promise((done) => {
  const sl = document.getElementById("sl"), v0 = +sl.value, t0 = performance.now();
  const f = (t) => {
    const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3);
    sl.value = Math.round(v0 + (v - v0) * e); sl.dispatchEvent(new Event("input", { bubbles: true }));
    k < 1 ? requestAnimationFrame(f) : done();
  };
  requestAnimationFrame(f);
}), v, ms);
/* giá trị thanh trượt cho đúng giá thật (hoặc lệch) của câu hiện tại */
const goodV = (r, off) => r.p.evaluate((off) => {
  const q = G.q[G.i]; let best = 0, bd = 1e18;
  for (let v = 0; v <= 1000; v++) { const d = Math.abs(priceAt(q, v) - q.it.p * (off || 1)); if (d < bd) { bd = d; best = v; } }
  return best;
}, off);

async function playGia(r, c) {
  await r.p.evaluateOnNewDocument(() => { try { localStorage.setItem("lang", "vi"); } catch (e) {} });
  await r.go("/cozyplay/games/gia-cho-viet/index.html?lang=vi");
  await r.p.addStyleTag({ content: GATE_CSS }); await r.p.evaluate(() => { try { NPAudio.set(false); } catch (e) {} });
  const seed = await seedFor(r, "Rau muống"), click = () => r.p.evaluate(() => document.getElementById("bGo").click());
  await r.p.evaluate((s) => begin(s, "practice", null), seed); await r.w(500);   /* vào ván TRƯỚC khi quay: giây đầu đã thấy Rau muống */
  await r.start(); c.cap("Bó rau muống này <b>bao nhiêu tiền</b>?"); await r.w(500);
  c.cap("Bạn đoán bao nhiêu? <b>Comment nhé</b> 👇"); c.fxe("dim", "start"); await slide(r, 420, 900); await r.w(700); c.fxe("dim", "end");   /* khung dừng ~1,6s: chưa lộ đáp án */
  c.cap("Mình đoán… <b>hơi cao</b> 😅"); await slide(r, 880, 600); await r.w(250);
  const price = await r.p.evaluate(() => money(G.q[0].it.p));
  await r.tap("#bGo", () => { c.cap(`Giá thật: <b>${price}</b> 😱`); c.mark("boop"); c.mark("ding"); c.fxe("punch"); });   await r.w(2000);   /* phụ đề đổi ngay lúc chạm, GIỮ màn lộ giá ≥1,5s */
  await r.tap("#bGo"); await r.w(300); c.cap("Giờ thì <b>đoán chuẩn</b> 🎯");   /* chỉ hiện khi đã sang món tiếp */
  for (let i = 1; i < 5; i++) {
    const hand = i === 1;
    await slide(r, await goodV(r, 1 + (i % 2 ? 0.03 : -0.04)), hand ? 600 : 380); await r.w(hand ? 250 : 100);
    if (i === 2) c.cap("Chuẩn là <b>ăn điểm</b>, nối combo 🔥");
    if (hand) await r.tap("#bGo"); else await click();
    c.mark(i === 4 ? "cheer" : "star"); await r.w(i === 4 ? 700 : 600);
    if (i === 4) c.cap("Bạn được <b>bao nhiêu điểm</b>? 🏆");
    if (hand) await r.tap("#bGo"); else await click();
    await r.w(i === 4 ? 2000 : 200);
  }
  await r.stop(); c.finish(r);
}
module.exports = [{
  id: "gia-cho-viet", lang: "vi", frame: "full",
  hook: "Bó rau muống này bao nhiêu tiền? <em>🤔</em>", 
  find: "Đoán Giá Chợ Việt", mascot: "shared/art/mascot-n3-gia-cho-viet.svg", note: NOTE,
  url: "nightplay.vn/cozyplay/games/gia-cho-viet/",           /* link đầy đủ (dự phòng, thẻ kết không hiện); lần sau thay bằng link ngắn */
  play: playGia
}];

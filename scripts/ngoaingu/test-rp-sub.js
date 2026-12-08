"use strict";
/* Test logic phụ đề karaoke (landing/ngoaingu/js/rp/rp-sub.js) bằng Node: tách từ, ước lượng thời gian, charIndex -> từ, phân trang câu, replace, hàng phụ đề ảo.
   Chạy: node scripts/ngoaingu/test-rp-sub.js */
const fs = require("fs"), os = require("os"), path = require("path"), assert = require("assert");
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rps-")), src = path.join(__dirname, "../../landing/ngoaingu/js/rp");
fs.writeFileSync(path.join(dir, "rp-vi-sub.js"), fs.readFileSync(path.join(src, "rp-vi-sub.js"), "utf8"));
fs.writeFileSync(path.join(dir, "rp-sub-view.mjs"), fs.readFileSync(path.join(src, "rp-sub-view.js"), "utf8").replace("./rp-vi-sub.js", "./rp-vi-sub.mjs"));
fs.copyFileSync(path.join(dir, "rp-vi-sub.js"), path.join(dir, "rp-vi-sub.mjs"));
fs.writeFileSync(path.join(dir, "rp-sub.mjs"), fs.readFileSync(path.join(src, "rp-sub.js"), "utf8").replace("./rp-sub-view.js", "./rp-sub-view.mjs"));
let ok = 0;
const t = (n, fn) => (fn(), ok++, console.log("  ✓ " + n));
/* đồng hồ giả + khung hình giả + view ghi lại */
function rig() {
  let now = 0, id = 0;
  const frames = new Map(), timers = [], micro = [], log = [];
  const env = {
    now: () => now,
    raf: (f) => (frames.set(++id, f), id),
    caf: (i) => frames.delete(i),
    set: (f, ms) => (timers.push({ f, at: now + ms, id: ++id }), id),
    clear: (i) => { const k = timers.findIndex((x) => x.id === i); if (k >= 0) timers.splice(k, 1); },
    micro: (f) => micro.push(f),
  };
  const view = {
    page: [], marks: [], rests: 0, leaves: [],
    cap: () => 40,
    page_: null,
  };
  const v = {
    cap: () => view.cap(),
    page: (ws, base, how, k) => view.page.push({ text: ws.map((w) => w.t).join(" "), base, how, k }),
    mark: (i) => view.marks.push(i),
    rest: () => view.rests++,
    leave: (how) => view.leaves.push(how),
  };
  const flush = () => micro.splice(0).forEach((f) => f());
  const step = (ms) => {   // chạy khung hình mỗi 16ms + timer tới hạn
    const end = now + ms;
    while (now < end) {
      now = Math.min(end, now + 16);
      const fs_ = [...frames.values()];
      frames.clear();
      fs_.forEach((f) => f(now));
      timers.filter((x) => x.at <= now).forEach((x) => (timers.splice(timers.indexOf(x), 1), x.f()));
      flush();
    }
  };
  return { env, view, v, flush, step, frames, get now() { return now; }, log };
}
import(path.join(dir, "rp-sub.mjs")).then((M) => {
  const { tokenize, chunk, timeline, wordAt, wordAtChar, calibrate, createModel, pageOf } = M;
  t("tách từ EN: vị trí khớp chuỗi gốc, dấu câu dính từ", () => {
    const s = "Hi there,  how are you?", w = tokenize(s, "en");
    assert.deepStrictEqual(w.map((x) => x.t), ["Hi", "there,", "how", "are", "you?"]);
    w.forEach((x) => assert.strictEqual(s.slice(x.s, x.e), x.t));
    assert.strictEqual(w[w.length - 1].sp, false);
  });
  t("tách từ JA (Segmenter): không mất ký tự, trợ từ/dấu câu dính từ trước", () => {
    const s = "こんにちは、私はケンです。", w = tokenize(s, "ja");
    assert.strictEqual(w.map((x) => x.t).join(""), s);
    assert.ok(w.length >= 3 && w.length < s.length);
    assert.ok(!w.some((x) => /^[、。]$/.test(x.t)));
  });
  t("tách từ KO theo khoảng trắng", () => assert.deepStrictEqual(tokenize("안녕하세요 반가워요!", "ko").map((x) => x.t), ["안녕하세요", "반가워요!"]));
  t("phân trang: câu ngắn 1 trang; câu dài chia đều, mỗi trang ≤ max, đủ từ, ưu tiên sau dấu phẩy", () => {
    assert.deepStrictEqual(chunk(tokenize("Nice to meet you.", "en"), 40), [[0, 4]]);
    const w = tokenize("Sure, I can help you find a nice table by the window, and would you like to see the drinks menu first?", "en"), c = chunk(w, 40);
    assert.ok(c.length >= 3);
    assert.strictEqual(c[0][0], 0);
    assert.strictEqual(c[c.length - 1][1], w.length);
    for (let i = 1; i < c.length; i++) assert.strictEqual(c[i][0], c[i - 1][1]);
    c.forEach(([a, b]) => assert.ok(w.slice(a, b).map((x) => x.t).join(" ").length <= 40));
    assert.ok(c.some(([a, b]) => /,$/.test(w[b - 1].t)), "có trang kết thúc ở dấu phẩy");
    const lens = c.map(([a, b]) => w.slice(a, b).map((x) => x.t).join(" ").length);
    assert.ok(Math.min(...lens) >= 10, "không có trang lẻ loi quá ngắn: " + lens);
    assert.strictEqual(pageOf(c, 0), 0);
    assert.strictEqual(pageOf(c, w.length - 1), c.length - 1);
  });
  t("ước lượng: 0.7× dài hơn đúng tỉ lệ; dấu câu thêm khoảng nghỉ; wordAt đúng mốc", () => {
    const w = tokenize("Hello there, how are you today?", "en"), a = timeline(w, "en", 1, 1), b = timeline(w, "en", 0.7, 1);
    assert.ok(Math.abs(b.total / a.total - 1 / 0.7) < 1e-9);
    assert.ok(a.at[2] - a.at[1] > a.at[3] - a.at[2], "từ có dấu phẩy kéo dài hơn");
    assert.ok(a.total > 1500 && a.total < 3500, "≈ 14 ký tự/giây: " + a.total);
    assert.strictEqual(wordAt(a.at, -1), -1);
    a.at.forEach((ms, i) => assert.strictEqual(wordAt(a.at, ms + 1), i));
    assert.strictEqual(wordAt(a.at, 1e9), w.length - 1);
    assert.ok(timeline(w, "en", 1, 1.5).total > a.total, "k > 1 kéo dài");
  });
  t("charIndex -> từ (đầu từ, giữa từ, khoảng trắng)", () => {
    const s = "I would like a coffee, please.", w = tokenize(s, "en");
    w.forEach((x, i) => assert.strictEqual(wordAtChar(w, x.s), i));
    assert.strictEqual(wordAtChar(w, s.indexOf("offee")), 4);
    assert.strictEqual(wordAtChar(w, s.indexOf(" please")), 4);
    assert.strictEqual(wordAtChar(w, 0), 0);
  });
  t("hiệu chỉnh: đi nửa bước, có chặn", () => {
    assert.ok(Math.abs(calibrate(1, 4000, 1000) - Math.SQRT2) < 1e-9);
    assert.strictEqual(calibrate(1, 1000, 1000), 1);
    assert.strictEqual(calibrate(2.2, 9e9, 1), 2.2);
    assert.strictEqual(calibrate(1, 0, 1000), 1);
  });
  t("ước lượng (không boundary): từ sáng tăng dần, không lùi; onend -> tất cả đã đọc; k học theo thực tế", () => {
    const r = rig(), m = createModel(r.v, r.env);
    const h = m.startSpeak("Welcome to our little cafe today.", { rate: 1, lang: "en" });
    r.flush();
    assert.strictEqual(r.view.page.length, 1);
    assert.strictEqual(r.view.page[0].k, true);
    h.start();
    r.step(1200);
    const mk = r.view.marks.filter((x) => x >= 0);
    assert.ok(mk.length >= 3, "đã tô nhiều từ");
    for (let i = 1; i < mk.length; i++) assert.ok(mk[i] > mk[i - 1], "không lùi");
    r.step(3000);   // giọng thật chậm hơn ước lượng: giữ từ cuối, chờ onend
    h.end(true);
    assert.strictEqual(r.view.marks[r.view.marks.length - 1], 6);
    assert.ok(m.k() > 1, "giọng chậm hơn -> k tăng: " + m.k());
    m.finish();
    r.step(500);
    assert.strictEqual(r.view.rests, 1);
  });
  t("boundary: theo đúng charIndex, bỏ ước lượng, gom một lần vẽ mỗi khung; câu dài sang trang theo từ đang đọc", () => {
    const r = rig(), m = createModel(r.v, r.env);
    const s = "Sure, I can help you find a nice table by the window, and would you like to see the drinks menu first?";
    const h = m.startSpeak(s, { lang: "en" });
    r.flush();
    h.start();
    const w = tokenize(s, "en");
    h.boundary({ name: "word", charIndex: w[1].s });
    h.boundary({ name: "word", charIndex: w[2].s });
    r.step(16);
    assert.deepStrictEqual(r.view.marks, [2]);
    r.step(500);   // còn boundary mới (chưa quá BD_STALL): không chạy theo đồng hồ
    assert.deepStrictEqual(r.view.marks, [2]);
    r.step(2000);   // giọng ngừng báo boundary quá 900 ms: quay lại ước lượng, chữ không đứng im
    assert.ok(r.view.marks[r.view.marks.length - 1] > 2, "hết boundary thì chạy tiếp theo ước lượng");
    h.boundary({ name: "sentence", charIndex: 0 });   // không phải từ: bỏ qua
    h.boundary({ name: "word", charIndex: w[w.length - 1].s });
    r.step(16);
    assert.ok(r.view.page.length >= 2 && r.view.page[r.view.page.length - 1].how === "flow", "sang trang trong cùng câu");
    assert.strictEqual(r.view.marks[r.view.marks.length - 1], w.length - 1);
    const k0 = m.k();
    h.end(true);
    assert.strictEqual(m.k(), k0, "có boundary thì không hiệu chỉnh");
  });
  t("replace: trang cũ tan mờ (swap), câu an toàn vào bằng swap; hook câu cũ bị bỏ qua", () => {
    const r = rig(), m = createModel(r.v, r.env);
    const h1 = m.startSpeak("Some unsafe words here.", { lang: "en" });
    r.flush();
    m.setText("Let us talk about something else.", { replace: true });
    assert.deepStrictEqual(r.view.leaves, ["swap"]);
    const h2 = m.startSpeak("Let us talk about something else.", { lang: "en" });
    r.flush();
    const last = r.view.page[r.view.page.length - 1];
    assert.strictEqual(last.how, "swap");
    assert.strictEqual(last.text, "Let us talk about something else.");
    const n = r.view.marks.length;
    h1.boundary({ name: "word", charIndex: 5 });
    h1.end(true);
    r.step(32);
    assert.ok(r.view.marks.slice(n).every((x) => x < 6), "câu cũ không đánh dấu hết câu mới");
    assert.strictEqual(m.current.text, "Let us talk about something else.");
    h2.end(true);
  });
  t("nghe lại: halt rồi đọc lại -> trang mới, tô sáng chạy lại từ đầu", () => {
    const r = rig(), m = createModel(r.v, r.env);
    const h = m.startSpeak("Hello again my friend.", { lang: "en" });
    r.flush();
    r.step(3000);
    h.end(true);
    m.halt();
    m.startSpeak("Hello again my friend.", { lang: "en", rate: 0.7 }).start();
    r.flush();
    r.step(16);
    assert.strictEqual(r.view.page.length, 2);
    assert.ok(r.view.marks[r.view.marks.length - 1] <= 0);
  });
  t("không có giọng (skip): phụ đề ảo chạy lần lượt từng câu theo tốc độ đọc, xong thì sáng lại", () => {
    const r = rig(), m = createModel(r.v, r.env);
    ["First line is here.", "Second line is here.", "Third line is here."].forEach((x) => m.startSpeak(x, { lang: "en" }).skip());
    m.finish();
    r.flush();
    assert.strictEqual(r.view.page.length, 1);
    r.step(20000);
    assert.deepStrictEqual(r.view.page.map((p) => p.text), ["First line is here.", "Second line is here.", "Third line is here."]);
    assert.strictEqual(r.view.rests, 1);
  });
  t("xem trước khi giọng chậm: câu đầu hiện sau 1.6 s, giọng tới thì nhận lại không vẽ lại", () => {
    const r = rig(), m = createModel(r.v, r.env);
    m.appendText("Hi! Welcome to the shop.", { lang: "en" });
    r.step(1000);
    assert.strictEqual(r.view.page.length, 0);
    r.step(800);
    assert.strictEqual(r.view.page.length, 1);
    m.startSpeak("Hi! Welcome to the shop.", { lang: "en" }).start();
    r.flush();
    r.step(300);
    assert.strictEqual(r.view.page.length, 1, "không vẽ lại cùng câu");
    assert.ok(r.view.marks.includes(-1) && r.view.marks[r.view.marks.length - 1] >= 0);
  });
  t("clear (đang nghĩ): rời trang, huỷ xem trước", () => {
    const r = rig(), m = createModel(r.v, r.env);
    m.appendText("Hello there.", { lang: "en" });
    m.think(true);
    r.step(3000);
    assert.strictEqual(r.view.page.length, 0);
    assert.deepStrictEqual(r.view.leaves, ["clear"]);
  });
  t("giọng thật chưa started: karaoke KHÔNG chạy trước giọng; start() -> bắt đầu từ từ 0", () => {
    const r = rig(), m = createModel(r.v, r.env);
    const h = m.startSpeak("Welcome to our little cafe today.", { lang: "en" });
    r.flush();
    r.step(3000);   // giọng máy chủ đệm + mạng 3 s
    assert.ok(r.view.marks.every((x) => x < 0), "chưa tô từ nào khi giọng chưa phát: " + r.view.marks);
    h.start();
    r.step(16);
    assert.ok(Math.max(...r.view.marks) <= 0, "bắt đầu từ từ đầu");
    r.step(1000);
    assert.ok(Math.max(...r.view.marks) >= 2, "rồi chạy theo giọng");
  });
  t("giọng thật quá 6 s không start: chạy ước lượng (không đứng im); start sau đó không lùi", () => {
    const r = rig(), m = createModel(r.v, r.env);
    const h = m.startSpeak("Welcome to our little cafe today.", { lang: "en" });
    r.flush();
    r.step(5800);
    assert.ok(r.view.marks.every((x) => x < 0));
    r.step(1500);
    const hi = Math.max(...r.view.marks);
    assert.ok(hi >= 1, "đã chạy ước lượng: " + hi);
    h.start();
    r.step(16);
    assert.ok(r.view.marks[r.view.marks.length - 1] >= hi, "không lùi");
  });
  t("seg(at): đoạn 2 của câu trộn phát -> đặt lại đồng hồ tới từ tại ký tự at, không lùi", () => {
    const r = rig(), m = createModel(r.v, r.env);
    const s = "Xin chào bạn, hello my friend how are you today?";
    const h = m.startSpeak(s, { lang: "en" });
    r.flush();
    h.start();
    r.step(100);
    const at = s.indexOf("how"), w = tokenize(s, "en"), want = wordAtChar(w, at);
    h.seg(at);
    r.step(16);
    assert.ok(r.view.marks[r.view.marks.length - 1] >= want, "nhảy tới từ của đoạn 2");
    const top = Math.max(...r.view.marks);
    h.seg(0);   // đoạn cũ hơn: không lùi
    r.step(16);
    assert.ok(r.view.marks[r.view.marks.length - 1] >= top);
  });
  console.log("✓ " + ok + " ca đạt");
}).catch((e) => (console.error("✗", e), process.exit(1)));

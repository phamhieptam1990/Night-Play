/* Công thức quay clip THẬT cho từng môn. Mỗi hàm nhận Rec đã mở (r), tham số {g, subj, topic}, lời phụ đề {…} và trả {dur, taps, marks}. */
const sfxAt = (r, type) => r.marks.push([r.now(), type]);

/* Cảnh truyện (bản đồ đảo + linh vật kể chuyện): tắt cổng loa → bấm "Đi tiếp" 2 lần */
async function story(r, o, C) {
  r.marks = []; await r.go(`/learn/story/scene.html?grade=${o.g}&subj=${o.subj}&topic=${o.topic}&step=learn`);
  await r.start(); await r.w(250); await r.tap(".sgs"); await r.cap(C.s1); await r.w(2000);
  await r.cap(C.s2); await r.tap(".nxt"); sfxAt(r, "whoosh"); await r.w(2200); await r.tap(".nxt"); sfxAt(r, "whoosh"); await r.w(1500);
  await r.stop(); return Object.assign(r.save(o.out), { marks: r.marks });
}

/* Trò chơi + kiểm tra (phiêu lưu): đưa câu chọn đáp án lên đầu, sai một lần để thấy gợi ý, rồi làm đúng 3 câu liền */
async function quiz(r, o, C) {
  r.marks = []; await r.go(`/learn/index.html?grade=${o.g}&subj=${o.subj}&topic=${o.topic}`);
  await r.p.evaluate(() => { const g = document.getElementById("sgOff") || document.getElementById("sgOn"); if (g) g.click(); });
  await r.w(700);
  await r.p.evaluate(() => { const k = (b) => (/^(mc|pic)$/.test(b.kind || "mc") ? 0 : 1); bank.sort((a, b) => k(a) - k(b)); cur = 0; showQ(); });
  await r.w(900); await r.start(); await r.cap(C.q1); await r.w(700);
  for (let q = 0; q < 3; q++) {
    const info = await r.p.evaluate(() => { const b = bank[cur]; return b.o ? { kind: b.kind || "mc", ok: b.o.find((x) => x.ok).v, bad: b.o.filter((x) => !x.ok).map((x) => x.v) } : null; });
    if (!info) break;
    const tapText = async (t) => { const hs = await r.p.$$(".ab"); for (const h of hs) if ((await h.evaluate((e) => e.textContent)) === t) return r.tap(h); };
    if (q === 0) { await r.cap(C.q2); await tapText(info.bad[0]); sfxAt(r, "boop"); await r.w(1500); await r.cap(C.q3); }
    if (q === 1) await r.cap(C.q4);
    await tapText(info.ok); sfxAt(r, "star"); if (q === 2) sfxAt(r, "cheer"); await r.w(1250);
  }
  await r.stop(); return Object.assign(r.save(o.out), { marks: r.marks });
}

/* Trang phụ huynh THẬT (dữ liệu giả có thật của bé lớp 3): bản tin tuần, biểu đồ, câu nên khen, gợi ý trò chuyện */
async function parent(r, o, C) {
  r.marks = []; await r.go(`/learn/parent/index.html?lang=${r.lang}`); await r.start(); await r.cap(C.p1); await r.w(1500);
  await r.scroll(430, 1600); sfxAt(r, "whoosh"); await r.cap(C.p2); await r.w(900); await r.scroll(900, 1800); await r.cap(C.p3); await r.w(1100); await r.scroll(1500, 1800); await r.w(500);
  await r.stop(); return Object.assign(r.save(o.out), { marks: r.marks });
}
/* Thế giới phần thưởng (Vườn Thú, Khu chợ): tắt cổng loa rồi lướt bản đồ */
async function world(r, o, C) {
  r.marks = []; await r.go(o.url); await r.p.evaluate(() => { const b = document.querySelector(".sgs,#sgOff,.sg-off") || [...document.querySelectorAll("button")].find((e) => /không|mute|skip/i.test(e.textContent + (e.getAttribute("aria-label") || ""))); if (b) b.click(); }); await r.w(900);
  await r.start(); await r.cap(o.cap || C.w1); await r.w(900); sfxAt(r, "whoosh"); await r.scroll(o.to || 500, o.ms || 2400); await r.w(500);
  await r.stop(); return Object.assign(r.save(o.out), { marks: r.marks });
}
module.exports = { story, quiz, parent, world };

/* ===== VÁN CHƠI: bắt đầu, màn xin nghỉ từng lượt (chọn loại → câu → mod → gửi) ===== */
/* Thử thách Night Pass (shared/npchallenge.js): seed cố định, level 4 (Sếp Ghét Trà Sữa); ngưỡng 70 điểm là mức "giỏi" ƯỚC LƯỢNG (chưa đo bằng người chơi) */
window.NP_CHALLENGE = { id: "xin-nghi", start() { begin(20261116, "practice", null, { lv: 3, fixed: true }); },
  judge(r) { return !!r && r.score >= 70 && !!r.extra && r.extra.mode !== "daily"; } };
const newSeed = () => (Math.random() * 4294967296) >>> 0;
function begin(seed, mode, ch, o) {
  G = newRun(seed, mode, ch, o); applySkin(); show("ask");
  const tg = $("tgt");
  if (G.ch) { tg.hidden = false; $("tgtT").textContent = T("tgt", { n: G.ch.sc }); $("tgtB").style.width = Math.min(100, G.ch.sc) + "%"; } else tg.hidden = true;
  window.NP && NP.start(); renderAsk();
}
const mkBtn = (cls, html, fn) => { const b = document.createElement("button"); b.type = "button"; b.className = cls; b.innerHTML = html; b.onclick = fn; return b; };
const tagText = (w, bid) => {
  if (w.indexOf(":") < 0) return T(w);
  const [k, id] = w.split(":"), m = MODS.find(x => x.id === id);
  return m.e + " " + L2([m.vi, m.en]) + ": " + T(k);
};
function renderHud() {
  const g = G, cfg = g.cfg;
  $("hTurn").textContent = T("turn", { a: Math.min(g.turn + 1, cfg.turns), b: cfg.turns });
  const lv = leavesLeft(g); $("hLeave").textContent = T("leaves", { n: lv % 1 ? lv.toFixed(1) : lv });
  $("hTrT").textContent = T("trust") + " " + Math.max(0, g.trust); $("hTrB").style.width = clamp(0, 100, g.trust) + "%";
  $("hTr").classList.toggle("low", g.trust < 40);
}
const moodLine = (id, mood) => {
  if (BOSSES[id].never) return LANG === "vi" ? "“…”" : "“…”";
  const vi = ["“Đừng có làm phiền sếp lúc này.”", "“Có chuyện gì thế?”", "“Hôm nay sếp vui, nói nghe thử.”"];
  const en = ["“Don't bother me right now.”", "“What is it?”", "“I'm in a good mood — go on.”"];
  return (LANG === "vi" ? vi : en)[mood];
};
function renderAsk() {
  const s = G.sit, id = G.boss, b = BOSSES[id], di = dayInfo(s);
  $("aAv").innerHTML = bossFace(id) + "<small>" + MOODS[s.mood].e + "</small>";
  $("aBub").textContent = bossName(id) + ": " + moodLine(id, s.mood);
  renderHud();
  const tag = G.dcfg ? T("dailyTag") : T("lvTag", { n: G.lv + 1 });
  $("aCue").textContent = tag + " · " + b.e + " " + L2([b.vi, b.en]) + " — " + L2(b.cue);
  $("aHints").innerHTML = "";
  const H = [sitText(s), di.e + " " + L2([di.vi, di.en])];
  if (!b.never) H.push("💭 " + T("hintSoft", { c: CATS[s.soft].e + " " + L2([CATS[s.soft].vi, CATS[s.soft].en]) }));
  H.forEach(t => { const h = document.createElement("span"); h.className = "hint"; h.textContent = t; $("aHints").appendChild(h); });
  $("sAT").textContent = T("pick"); $("cats").innerHTML = "";
  CATS.forEach((c, i) => $("cats").appendChild(mkBtn("cat", '<span class="e">' + c.e + "</span>" + L2([c.vi, c.en]),
    () => { G.ci = i; G.di = 0; G.mods = []; G.own = false; sfx.pick(); renderStepB(); })));
  $("stepA").hidden = false; $("stepB").hidden = true;
}
/* biểu cảm sếp theo loại lý do đang chọn: chỉ 3 mức và hơi nhiễu (level cao không hiện) */
function thinkOf(ci) {
  const b = BOSSES[G.boss];
  if (!G.cfg.cue || b.never) return null;
  const v = b.cat[ci] + (G.sit.soft === ci ? 12 : 0) + G.sit.noise[ci] / 2;
  return v >= 10 ? ["🙂", "boss3"] : v <= -6 ? ["😒", "boss1"] : ["😐", "boss2"];
}
function renderStepB() {
  const c = CATS[G.ci], th = thinkOf(G.ci), lk = lastKey(G);
  $("stepA").hidden = true; $("stepB").hidden = false; $("own").hidden = !G.own; $("opts").hidden = G.own;
  $("own").placeholder = T("own"); $("bSend").textContent = T("send"); $("bOwn").setAttribute("aria-label", "write");
  $("sThink").hidden = !th; if (th) $("sThink").textContent = th[0] + " " + T("thinks") + ": " + T(th[1]);
  $("opts").innerHTML = "";
  c.d.forEach((d, i) => {
    const used = keyOf(G.ci, i) === lk, b = mkBtn("opt" + (G.di === i ? " on" : ""), "", () => { G.di = i; sfx.pick(); renderStepB(); });
    b.textContent = c.e + " " + L2(d) + (used ? " 🔁" : ""); b.disabled = used; $("opts").appendChild(b);
  });
  if (keyOf(G.ci, G.di) === lk) G.di = c.d.findIndex((d, i) => keyOf(G.ci, i) !== lk);
  $("mods").innerHTML = "";
  MODS.forEach(m => $("mods").appendChild(mkBtn("mod" + (G.mods.includes(m.id) ? " on" : ""), m.e + " " + L2([m.vi, m.en]), () => {
    G.mods = G.mods.includes(m.id) ? G.mods.filter(x => x !== m.id) : G.mods.concat(m.id); sfx.pick(); renderStepB();
  })));
}
$("bBack").onclick = () => { $("stepA").hidden = false; $("stepB").hidden = true; };
$("bOwn").onclick = () => { G.own = !G.own; renderStepB(); if (G.own) $("own").focus(); };
$("bSend").onclick = () => {
  if (!G || G.done || G.end || G.ci < 0) return;
  let text = null;
  if (G.own) {
    text = $("own").value.trim();
    if (BAD.test(" " + text + " ")) { toast(T("polite"), 2000); return; }
    if (text.length < 8) { toast(T("short"), 2000); return; }
  }
  if (keyOf(G.ci, G.di, text) === lastKey(G)) { toast(T("used"), 2200); return; }
  const c = CATS[G.ci], r = evalReq(G, G.ci, G.di, G.mods, text);
  G.reason = text || L2(c.d[G.di]); G.mUsed = G.mods.slice(); G.r = r; G.rBoss = G.boss;
  G.reply = replyOf(r.out, r.pick, G.boss); G.turnNo = G.turn + 1;
  applyTurn(G, r); finishTurn();
};
$("bNext").onclick = () => { if (!G || G.end) return; setTurn(G); show("ask"); renderAsk(); };

/* Màn bài nghe: nút ▶ lớn, tốc độ, nghe lại từng câu, ẩn/hiện lời thoại (mặc định ẩn). Giọng qua l-audio.js, không tự phát. */
import { el, btn, svg, speedSeg } from "./l-ui.js";
import { topicName } from "./l-i18n.js";
import * as A from "./l-audio.js";
export function lineList(L, opt) {
  const w = el("div", "lp-tr");
  L.text.forEach((ln, i) => {
    const r = el("button", "lp-ln" + (ln.who === "B" ? " b" : ""));
    r.type = "button";
    r.dataset.i = i;
    r.append(el("span", "lp-who", ln.who || "·"), el("span", "lp-lt", ln.t));
    if (opt && opt.mark && opt.mark[i]) r.append(el("span", "lp-rel", opt.mark[i]));
    r.onclick = () => opt && opt.onPick && opt.onPick(i);
    r.lang = "en";
    w.append(r);
  });
  return w;
}
export function listenView(c) {
  const { L, t, ui } = c, n = L.text.length, root = el("div", "lp-view lp-listen");
  let cur = 0, playing = false, shown = false;
  const card = el("section", "lp-card lp-player"), meta = el("p", "lp-meta"), play = el("button", "lp-play"), st = el("p", "lp-st"), note = el("p", "lp-note");
  meta.append(el("span", "lp-chip", L.level), el("span", "", topicName(L.topic, ui)), el("span", "", L.secs >= 60 ? t("mins", { n: Math.max(1, Math.round(L.secs / 60)) }) : t("secs",
    { n: Math.round(L.secs / 5) * 5 })));
  play.type = "button";
  note.setAttribute("role", "status");
  note.hidden = true;
  st.setAttribute("aria-live", "polite");
  const tr = lineList(L, { onPick: (i) => playOne(i) }), tog = btn("lp-tog", "eye", t("showText")), hid = el("p", "lp-hid", t("textHidden"));
  const rows = () => [...tr.children];
  const paintPlay = () => {
    play.innerHTML = svg(playing ? "stop" : "play", 34);
    play.setAttribute("aria-label", playing ? t("pause") : t("play"));
    play.classList.toggle("on", playing);
    st.textContent = playing ? t("playing") + " " + t("line", { n: cur + 1, m: n }) : t("line", { n: cur + 1, m: n });
    rows().forEach((r, i) => r.classList.toggle("now", playing && i === cur));
  };
  const noVoice = () => { note.hidden = false; note.textContent = A.canSpeak() ? t("voiceFail") : t("noVoice"); setShown(true); };
  const speed = () => c.speed;
  function playAll() {
    if (playing) { A.stop(); playing = false; return paintPlay(); }
    playing = true;
    A.playLines(L.text, { speed, btn: play, onNoVoice: noVoice, onLine: (i) => { if (i >= 0) cur = i; paintPlay(); },
      onDone: () => { playing = false; cur = 0; paintPlay(); } });
    paintPlay();
  }
  function playOne(i) {
    A.stop(); playing = false; cur = i; paintPlay();
    A.say(L.text[i].t, { speed: speed(), btn: rp, who: L.text[i].who, onNoVoice: noVoice, onend: () => paintPlay() });
    rows().forEach((r, k) => r.classList.toggle("now", k === i));
    setTimeout(() => rows().forEach((r) => r.classList.remove("now")), 1800);
  }
  const step = (d) => { A.stop(); playing = false; cur = (cur + d + n) % n; paintPlay(); };
  play.onclick = playAll;
  if (!A.canSpeak()) setTimeout(noVoice, 0);
  const seg = speedSeg(t, c.speed, (v) => { c.speed = v; }), stp = el("div", "lp-step");
  const pv = btn("lp-ic", "prev", "", t("prevLine")), nx = btn("lp-ic", "next", "", t("nextLine")), rp = btn("lp-rep", "replay", t("replayLine"));
  pv.onclick = () => step(-1); nx.onclick = () => step(1); rp.onclick = () => playOne(cur);
  stp.append(pv, rp, nx);
  card.append(meta, play, st, seg, stp);
  function setShown(v) {
    shown = v; tr.hidden = !v; hid.hidden = v;
    tog.innerHTML = svg(v ? "eyeoff" : "eye", 20) + "<span>" + (v ? t("hideText") : t("showText")) + "</span>";
    tog.setAttribute("aria-pressed", String(v));
  }
  tog.onclick = () => setShown(!shown);
  setShown(false);
  paintPlay();
  const b1 = btn("lp-b sec lp-dictb", "pen", t("dictate")), b2 = btn("lp-b pri", "check", t("startQuiz"));
  const dl = btn("lp-dictlink", "pen", t("dictate"));   // chữ lớn (fs≥3): "Chép chính tả" thành liên kết trong nội dung, thanh dính chỉ còn "Làm bài"
  b1.onclick = dl.onclick = () => c.go("dict"); b2.onclick = () => c.go("quiz");
  root.append(card, note, dl, tog, hid, tr);
  return { node: root, acts: [b1, b2] };
}

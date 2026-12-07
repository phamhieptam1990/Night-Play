/* Trang nghe thử giọng AI: nạp review/voices/manifest.json (script sinh mẫu), hiện đủ các giọng VieNeu (lọc theo giới tính / vùng / phong cách), mỗi giọng có 1 câu Anh + 1 câu Việt,
   so với giọng máy hiện tại; chọn mức Ổn/Tạm/Không cho từng giọng, lưu vào máy, sao chép bản tổng hợp. Nội bộ. */
const SET = ["kokoro", "azure", "hocvui"].includes(new URLSearchParams(location.search).get("set")) ? new URLSearchParams(location.search).get("set") : "vieneu";   // ?set=kokoro (Anh) | ?set=azure (có cảm xúc, thử Anh+Việt); mặc định VieNeu
const KEY = "ng-voice-review-2" + (SET === "vieneu" ? "" : "-" + SET);
const LEVELS = [["ok", "Ổn"], ["mid", "Tạm"], ["bad", "Không"]];
const DIR = { vieneu: "/ngoaingu/review/voices/", kokoro: "/ngoaingu/review/voices-kokoro/", azure: "/ngoaingu/review/voices-azure/", hocvui: "/ngoaingu/review/voices-hocvui/" }[SET];
const $ = (id) => document.getElementById(id);
const mk = (tag, cls, txt) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt != null) e.textContent = txt;
  return e;
};
let sortF0 = false,
  votes = {},
  man = null,
  flt = { gender: "", region: "", style: "", vote: "" };
try {
  votes = JSON.parse(localStorage.getItem(KEY) || "{}") || {};
} catch (e) {}
const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(votes));
  } catch (e) {}
};
const stopAll = () => {
  document.querySelectorAll("audio").forEach((a) => a.pause());
  if (window.speechSynthesis) speechSynthesis.cancel();
};
document.addEventListener("play", (e) => document.querySelectorAll("audio").forEach((a) => a !== e.target && a.pause()), true);   // chỉ một âm thanh phát một lúc

function machine(lang, text) {
  const b = mk("button", "play", "▶ " + (lang === "vi" ? "Máy đọc câu Việt" : "Máy đọc câu Anh"));
  b.type = "button";
  b.onclick = () => {
    stopAll();
    if (!window.speechSynthesis) return;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang === "vi" ? "vi-VN" : "en-US";
    const v = speechSynthesis.getVoices().find((x) => x.lang.replace("_", "-").toLowerCase().startsWith(lang));
    if (v) u.voice = v;
    u.rate = 0.95;
    speechSynthesis.speak(u);
  };
  return b;
}
function pick(id) {
  const box = mk("div", "pick");
  LEVELS.forEach(([k, label]) => {
    const b = mk("button", k === "bad" ? "bad" : "", label);
    b.type = "button";
    b.setAttribute("aria-pressed", String(votes[id] === k));
    b.onclick = () => {
      votes[id] = votes[id] === k ? undefined : k;
      save();
      box.querySelectorAll("button").forEach((x, i) => x.setAttribute("aria-pressed", String(votes[id] === LEVELS[i][0])));
      summary();
    };
    box.appendChild(b);
  });
  return box;
}
function clip(v, lang) {
  const c = v.clips[lang];
  if (c === undefined) return null;   // bộ giọng không có ngôn ngữ này (Kokoro: chỉ tiếng Anh)
  const wrap = mk("div", "clip");
  wrap.appendChild(mk("small", "", (man.clipLabels && man.clipLabels[lang]) || { vi: "Tiếng Việt", en: "English", en2: "English · câu đồng cảm" }[lang] || lang));
  if (!c || c.error) {
    wrap.appendChild(mk("em", "", "lỗi tạo mẫu"));
    return wrap;
  }
  const a = mk("audio");
  a.controls = true;
  a.preload = "none";
  a.src = DIR + c.file;
  wrap.appendChild(a);
  return wrap;
}
function card(v) {
  const c = mk("article", "voice"),
    h = mk("header"),
    tags = mk("div", "tags");
  h.append(mk("b", "", (v.star ? "★ " : "") + v.name));
  [v.gender, SET === "azure" ? v.region : "Giọng " + v.region, v.style, ...(v.f0 ? ["cao độ ~" + v.f0 + " Hz"] : []), ...(v.unsupported && v.unsupported.length ? ["không hỗ trợ: " + v.unsupported.map((x) => x.split(" ")[0]).join(", ")] : [])].forEach((t) => tags.appendChild(mk("span", "tag", t)));
  c.append(h, tags, ...Object.keys(v.clips).map((k) => clip(v, k)).filter(Boolean), pick(v.id));
  return c;
}
function chips(key, label, values) {
  const box = mk("div", "chips");
  box.appendChild(mk("span", "lbl", label));
  ["", ...values].forEach((val) => {
    const b = mk("button", "", val || "Tất cả");
    b.type = "button";
    b.setAttribute("aria-pressed", String(flt[key] === val));
    b.onclick = () => {
      flt[key] = val;
      box.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      draw();
    };
    box.appendChild(b);
  });
  return box;
}
function draw() {
  const list = $("list");
  list.replaceChildren();
  const show = man.voices.filter((v) => (!flt.gender || v.gender === flt.gender) && (!flt.region || v.region === flt.region) && (!flt.style || v.style === flt.style) && (!flt.vote || votes[v.id] === flt.vote));
  if (sortF0) show.sort((a, b) => (b.f0 || 0) - (a.f0 || 0));   // xếp theo cao độ trung bình giảm dần (đo bằng librosa.yin)
  show.forEach((v) => list.appendChild(card(v)));
  $("count").textContent = show.length + " / " + man.voices.length + " giọng";
}
function summary() {
  const by = { ok: [], mid: [], bad: [] };
  man.voices.forEach((v) => votes[v.id] && by[votes[v.id]].push(v.name + " (" + v.gender + ", " + v.region + ", " + v.style + ")"));
  const out = LEVELS.filter(([k]) => by[k].length).map(([k, l]) => l + ":\n  - " + by[k].join("\n  - "));
  $("sum").textContent = out.length ? out.join("\n") : "Chưa chọn gì.";
}
async function init() {
  try {
    man = await (await fetch(DIR + "manifest.json")).json();
  } catch (e) {}
  if (!man || !man.voices) {
    $("warn").hidden = false;
    $("warn").textContent = "Chưa có tệp mẫu (" + DIR + "manifest.json). Chạy script sinh mẫu rồi tải lại trang.";
    return;
  }
  const uniq = (k) => [...new Set(man.voices.map((v) => v[k]))];
  const f = $("filters");
  f.append(chips("gender", "Giới tính", uniq("gender")), chips("region", man.regionLabel || "Vùng", uniq("region")), chips("style", "Phong cách", uniq("style")), chips("vote", "Đã chọn", ["ok", "mid", "bad"]));
  f.querySelectorAll(".chips")[3].querySelectorAll("button").forEach((b, i) => i && (b.textContent = LEVELS[i - 1][1]));
  $("ref").append(mk("span", "", "Câu mẫu · "), machine("en", man.en), ...(man.vi ? [machine("vi", man.vi)] : []));
  $("en").textContent = man.en;
  if (man.vi) $("vi").textContent = man.vi;
  else $("viLine").hidden = true;
  if (man.title) $("title").textContent = man.title;
  if (man.note) $("note").innerHTML = "";
  if (man.note) $("note").textContent = man.note;
  document.querySelectorAll(".tabs a").forEach((a) => a.setAttribute("aria-current", String(a.dataset.set === SET)));
  draw();
  summary();
}
$("sort").onclick = () => ((sortF0 = !sortF0), $("sort").setAttribute("aria-pressed", String(sortF0)), draw());
$("stop").onclick = stopAll;
$("copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText($("sum").textContent);
    $("msg").textContent = "Đã sao chép";
  } catch (e) {
    $("msg").textContent = "Không sao chép được, hãy chọn và copy thủ công";
  }
  setTimeout(() => ($("msg").textContent = ""), 2500);
};
if (window.speechSynthesis) speechSynthesis.getVoices();
init();

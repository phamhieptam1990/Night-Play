/* Trang nghe thử giọng AI: nạp review/voice/manifest.json (do script sinh mẫu), hiện từng câu với giọng máy hiện tại + các giọng VieNeu, lưu lựa chọn vào máy, sao chép bản tổng hợp. Nội bộ. */
const KEY = "ng-voice-review";
const LEVELS = [["ok", "Ổn"], ["mid", "Tạm"], ["bad", "Không"]];
const $ = (id) => document.getElementById(id);
const mk = (tag, cls, txt) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt != null) e.textContent = txt;
  return e;
};
let votes = {};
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
/* chỉ một âm thanh phát một lúc */
document.addEventListener("play", (e) => document.querySelectorAll("audio").forEach((a) => a !== e.target && a.pause()), true);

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
function machine(line) {
  const row = mk("div", "row"),
    who = mk("div", "who", "Giọng máy hiện tại");
  who.appendChild(mk("small", "", "trình duyệt / thiết bị của bạn"));
  const b = mk("button", "play", "▶ Nghe");
  b.type = "button";
  b.onclick = () => {
    stopAll();
    if (!window.speechSynthesis) return;
    const u = new SpeechSynthesisUtterance(line.text);
    u.lang = line.lang === "vi" ? "vi-VN" : "en-US";
    const v = speechSynthesis.getVoices().find((x) => x.lang.replace("_", "-").toLowerCase().startsWith(u.lang.toLowerCase().slice(0, 2)));
    if (v) u.voice = v;
    u.rate = 0.95;
    speechSynthesis.speak(u);
  };
  row.append(who, b, pick("machine-" + line.id));
  return row;
}
function summary() {
  const lines = [];
  for (const [id, v] of Object.entries(votes)) if (v) lines.push(id + ": " + LEVELS.find((l) => l[0] === v)[1]);
  $("sum").textContent = lines.length ? lines.sort().join("\n") : "Chưa chọn gì.";
}
async function init() {
  let man = [];
  try {
    man = await (await fetch("/ngoaingu/review/voice/manifest.json")).json();
  } catch (e) {}
  if (!man.length) {
    $("warn").hidden = false;
    $("warn").textContent = "Chưa có tệp mẫu (review/voice/manifest.json). Chạy lại script sinh mẫu rồi tải lại trang.";
    return;
  }
  const lines = [];
  man.forEach((m) => lines.find((l) => l.id === m.line) || lines.push({ id: m.line, lang: m.lang, text: m.text }));
  const list = $("list");
  lines.forEach((line) => {
    const card = mk("section", "card");
    const p = mk("p", "txt");
    p.append(mk("span", "tag", line.lang === "vi" ? "Tiếng Việt" : "English"), line.text);
    card.append(p, machine(line));
    man.filter((m) => m.line === line.id).forEach((m) => {
      const row = mk("div", "row"),
        who = mk("div", "who", m.name),
        a = mk("audio");
      who.appendChild(mk("small", "", "VieNeu · " + m.sec + " s · tạo " + m.synth + " s"));
      a.controls = true;
      a.preload = "none";
      a.src = "/ngoaingu/review/voice/" + m.file;
      row.append(who, a, pick(m.voice + "-" + line.id));
      card.appendChild(row);
    });
    list.appendChild(card);
  });
  summary();
}
$("stop").onclick = stopAll;
$("copy").onclick = async () => {
  const txt = $("sum").textContent;
  try {
    await navigator.clipboard.writeText(txt);
    $("msg").textContent = "Đã sao chép";
  } catch (e) {
    $("msg").textContent = "Không sao chép được, hãy chọn và copy thủ công";
  }
  setTimeout(() => ($("msg").textContent = ""), 2500);
};
if (window.speechSynthesis) speechSynthesis.getVoices();
init();

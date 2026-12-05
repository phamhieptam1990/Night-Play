/* Trang duyệt biểu cảm: nạp SVG 9 linh vật, gắn data-mood / data-state để chủ site xem từng cảm xúc. Nội bộ. */
const IDS = ["buddy", "cafe-order", "new-friend", "lost-toy", "shop-clothes", "ask-way", "pet-shop", "school-lunch", "rainy-day"];
const MOODS = ["neutral", "happy", "excited", "curious", "sympathetic", "proud", "surprised", "playful"];
const VI = { neutral: "Bình thường", happy: "Vui", excited: "Hào hứng", curious: "Tò mò", sympathetic: "Đồng cảm", proud: "Tự hào", surprised: "Ngạc nhiên", playful: "Tinh nghịch" };
let state = "idle";
const $ = (id) => document.getElementById(id);
const cache = {};
const svg = (id) => (cache[id] = cache[id] || fetch("/ngoaingu/assets/rp/" + id + ".svg").then((r) => r.text()));
let n = 0;
async function wrap(id, mood) {
  const d = document.createElement("div");
  d.className = "rpm-wrap";
  d.dataset.mood = mood;
  d.dataset.state = state;
  d.classList.toggle("speaking", state === "speak");
  d.innerHTML = (await svg(id)).replace(/rpg-/g, "rpg" + ++n + "-");
  return d;
}
async function draw() {
  const g = $("grid");
  g.replaceChildren();
  for (const mood of MOODS) {
    for (const id of IDS) {
      const c = document.createElement("div"),
        s = document.createElement("small");
      c.className = "cell";
      s.textContent = VI[mood] + " · " + id;
      c.append(await wrap(id, mood), s);
      c.onclick = () => show(id, mood);
      g.appendChild(c);
    }
  }
}
async function show(id, mood) {
  const b = document.createElement("b");
  b.textContent = VI[mood] + " · " + id + " · " + (state === "speak" ? "đang nói" : "im lặng");
  $("big").replaceChildren(await wrap(id, mood), b);
}
function bar() {
  const el = $("bar");
  for (const [k, label] of [["idle", "Im lặng"], ["speak", "Đang nói"], ["listen", "Đang nghe"]]) {
    const b = document.createElement("button");
    b.textContent = label;
    b.setAttribute("aria-pressed", String(k === state));
    b.onclick = () => {
      state = k;
      el.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      draw();
    };
    el.appendChild(b);
  }
}
bar();
draw().then(() => show("buddy", "happy"));

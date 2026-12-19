/* Sinh cảnh cho widget story (Tin học 10): mỗi cảnh là các LỚP SVG cùng khung 320x150 xếp chồng (bg, bit-<tâm trạng>, vật phụ).
   3D mềm + LED, tự vẽ. Chạy: node scripts/ngoaingu/gen-tinhoc-story-img.js → landing/tinhoc/engine/img/scene/story-{detective,testlab,desk}/ */
const fs = require("fs"), path = require("path");
const OUT = path.join(__dirname, "../../landing/tinhoc/engine/img/scene");
const f = (n) => +n.toFixed(1);
const MONO = "ui-monospace,Menlo,Consolas,monospace";
const wrap = (label, body, defs = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 150" width="320" height="150" role="img" aria-label="${label}"><defs>${defs}</defs>${body}</svg>\n`;
const lg = (id, a, b, v = true) => `<linearGradient id="${id}" x1="0" y1="0" x2="${v ? 0 : 1}" y2="${v ? 1 : 0}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const rg = (id, c, o = 0.6) => `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
const rr = (x, y, w, h, r, fill, ex = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${ex}/>`;
const txt = (x, y, s, size, col, anc = "middle", w = 800) => `<text x="${x}" y="${y}" font-family="${MONO}" font-weight="${w}" font-size="${size}" fill="${col}" text-anchor="${anc}">${s}</text>`;
const glow = (cx, cy, r, col, id) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${id})"/>`;
const shadow = (cx, cy, rx) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${f(rx / 6)}" fill="#0b2338" opacity=".28"/>`;
/* ---------- Bit: linh vật robot tròn mềm, tai nghe, mặt LED; kit = detective|lab|desk ---------- */
function bit(cx, by, mood, kit) {
  const hx = cx - 25, hy = by - 92;   /* đầu 50x42 */
  const eye = { idle: `<ellipse cx="${cx - 11}" cy="${hy + 22}" rx="4.6" ry="6" fill="#5ff3ff"/><ellipse cx="${cx + 11}" cy="${hy + 22}" rx="4.6" ry="6" fill="#5ff3ff"/>` +
      `<path d="M${cx - 5},${hy + 33}q5,4 10,0" fill="none" stroke="#5ff3ff" stroke-width="2.4" stroke-linecap="round"/>`,
    happy: `<path d="M${cx - 16},${hy + 25}q5,-8 10,0M${cx + 6},${hy + 25}q5,-8 10,0" fill="none" stroke="#5ff3ff" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="M${cx - 8},${hy + 31}q8,9 16,0z" fill="#5ff3ff"/>`,
    sad: `<ellipse cx="${cx - 11}" cy="${hy + 24}" rx="4.4" ry="5" fill="#ff9db4"/><ellipse cx="${cx + 11}" cy="${hy + 24}" rx="4.4" ry="5" fill="#ff9db4"/>` +
      `<path d="M${cx - 16},${hy + 14}l9,3M${cx + 16},${hy + 14}l-9,3" stroke="#ff9db4" stroke-width="2.4" stroke-linecap="round"/>` +
      `<path d="M${cx - 6},${hy + 36}q6,-5 12,0" fill="none" stroke="#ff9db4" stroke-width="2.4" stroke-linecap="round"/><path d="M${cx + 24},${hy + 8}q4,7 0,10q-4,-3 0,-10z" fill="#8fd8ff"/>`,
    think: `<ellipse cx="${cx - 11}" cy="${hy + 22}" rx="4" ry="5" fill="#5ff3ff"/><ellipse cx="${cx + 11}" cy="${hy + 21}" rx="5.4" ry="6.6" fill="#5ff3ff"/>` +
      `<path d="M${cx - 14},${hy + 13}l8,-2M${cx + 7},${hy + 10}l9,2" stroke="#5ff3ff" stroke-width="2.4" stroke-linecap="round"/>` +
      `<path d="M${cx - 4},${hy + 34}h8" stroke="#5ff3ff" stroke-width="2.4" stroke-linecap="round"/>` }[mood];
  const coat = kit === "lab" ? ["#ffffff", "#e3ebff", "#b4c4ec"] : kit === "detective" ? ["#c9a06a", "#a67c47", "#7d5a2e"] : ["#a6dcff", "#4cb2fa", "#2878bd"];
  let s = shadow(cx, by + 1, 26);
  s += `<path d="M${cx - 20},${by}v-34q0,-9 9,-9h22q9,0 9,9v34z" fill="url(#bd)"/>`;
  s += `<path d="M${cx - 20},${by - 12}h40v12h-40z" fill="${coat[2]}" opacity=".35"/>`;
  s += `<path d="M${cx - 6},${by - 43}l6,10l6,-10z" fill="#fff" opacity=".8"/><circle cx="${cx}" cy="${by - 22}" r="3" fill="#5ff3ff"/>`;
  s += rr(hx, hy, 50, 42, 15, "url(#bh)") + rr(hx + 5, hy + 6, 40, 31, 11, "#14304a") + `<path d="M${hx + 8},${hy + 9}h22l-7,10h-15z" fill="#fff" opacity=".13"/>`;
  s += eye;
  s += `<line x1="${cx}" y1="${hy}" x2="${cx}" y2="${hy - 9}" stroke="#4f7f9f" stroke-width="2.6" stroke-linecap="round"/><circle cx="${cx}" cy="${hy - 11}" r="4" fill="${mood === "sad" ? "#ff9db4" : "#5ff3ff"}"/>`;
  s += `<path d="M${hx - 2},${hy + 24}v-6a27,22 0 0 1 54,0v6" fill="none" stroke="#f4799a" stroke-width="4.2" stroke-linecap="round" opacity="${kit === "desk" ? 1 : 0}"/>`;
  s += rr(hx - 7, hy + 16, 9, 17, 4.5, "#f4799a") + rr(hx + 48, hy + 16, 9, 17, 4.5, "#f4799a");
  if (kit === "detective") {
    s += `<ellipse cx="${cx}" cy="${hy + 3}" rx="31" ry="6" fill="#7d5a2e"/><path d="M${cx - 19},${hy + 3}q1,-17 19,-17q18,0 19,17z" fill="#a67c47"/><rect x="${cx - 19}" y="${hy - 6}" width="38" height="5" fill="#5a3d1c"/>`;
    s += `<circle cx="${cx + 34}" cy="${by - 20}" r="9.5" fill="#cfeeff" opacity=".45" stroke="#e3ebff" stroke-width="3"/><path d="M${cx + 40},${by - 14}l9,9" stroke="#7d5a2e" stroke-width="4.4" stroke-linecap="round"/>` +
      `<path d="M${cx + 28},${by - 25}a8,8 0 0 1 6,-3" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`;
  } else if (kit === "lab") {
    s += rr(hx + 3, hy + 11, 44, 11, 5.5, "none", 'stroke="#ffc24d" stroke-width="3"') + `<path d="M${hx + 3},${hy + 16}h-5M${hx + 47},${hy + 16}h5" stroke="#ffc24d" stroke-width="3"/>`;
    s += rr(cx + 22, by - 40, 20, 28, 4, "#e08f1c") + rr(cx + 25, by - 36, 14, 20, 2.5, "#fff0b0") + `<path d="M${cx + 28},${by - 30}h8M${cx + 28},${by - 25}h8M${cx + 28},${by - 20}h5" stroke="#e08f1c" stroke-width="1.8"/>`;
  } else {
    s += `<path d="M${hx + 50},${hy + 28}q12,6 6,14" fill="none" stroke="#f4799a" stroke-width="2.4"/><circle cx="${hx + 56}" cy="${hy + 43}" r="2.4" fill="#f4799a"/>`;
  }
  s += rr(cx - 17, by - 3, 14, 6, 3, "#2f5a78") + rr(cx + 3, by - 3, 14, 6, 3, "#2f5a78");
  return s;
}
const BD = lg("bd", "#7cc9ff", "#2f7fc4") + lg("bh", "#e3ebff", "#9fb3dc");
const MOODS = ["idle", "happy", "sad", "think"];
const scenes = {};
const add = (scene, name, label, body, defs = "") => ((scenes[scene] = scenes[scene] || {})[name] = wrap(label, body, BD + defs));
const CX = 258, BY = 138;
function chars(scene, kit) { MOODS.forEach((m) => add(scene, "bit-" + m, "Bit " + m, bit(CX, BY, m, kit))); }
const wood = lg("wd", "#d9a063", "#a86d33");
const desk = (y = 108) => `<path d="M0,${y}h320v${150 - y}h-320z" fill="url(#wd)"/><path d="M0,${y}h320v4h-320z" fill="#fff" opacity=".35"/><path d="M0,${y + 24}h320" stroke="#7d5a2e" stroke-width="2" opacity=".35"/>`;
/* ================= detective: bàn thám tử ================= */
add("detective", "bg", "Bàn thám tử tối với bảng bằng chứng",
  `<rect width="320" height="150" fill="url(#wl)"/>` +
  `<rect x="188" y="14" width="60" height="62" rx="5" fill="#16294a" stroke="#d9a063" stroke-width="3"/><circle cx="226" cy="34" r="9" fill="#ffe9a8"/><path d="M190,76v-18l10,-9l8,7l10,-14l12,16l8,-6v24z" fill="#0f1d38"/>` +
  `<rect x="14" y="12" width="140" height="66" rx="6" fill="#b9854a" stroke="#7d5a2e" stroke-width="3"/><rect x="19" y="17" width="130" height="56" rx="3" fill="#d6a76a"/>` +
  [[30, 24, "#fff0b0"], [76, 30, "#cfe9ff"], [112, 22, "#ffc9d6"]].map(([x, y, c]) => `<rect x="${x}" y="${y}" width="30" height="26" rx="2" fill="${c}"/><path d="M${x + 5},${y + 8}h20M${x + 5},${y + 14}h14" stroke="#7d5a2e" stroke-width="2" opacity=".5"/><circle cx="${x + 15}" cy="${y + 2}" r="2.6" fill="#f4799a"/>`).join("") +
  `<path d="M45,26L91,32L127,24" fill="none" stroke="#e0463e" stroke-width="2" stroke-dasharray="4 3"/>` +
  desk() + rr(132, 120, 80, 8, 4, "#7d5a2e", 'opacity=".25"') +
  `<path d="M34,108v-22l9,-6h12l9,6v22z" fill="#2f5a78"/><path d="M28,92q20,-22 44,0z" fill="#ffc24d"/><circle cx="50" cy="96" r="3" fill="#fff0b0"/>` + rr(44, 100, 12, 8, 2, "#4f7f9f"),
  lg("wl", "#4a74b0", "#223f73") + wood);
add("detective", "glow", "Đèn bàn sáng", `<ellipse cx="50" cy="92" rx="86" ry="56" fill="url(#gw)"/><path d="M28,94h44l24,46h-92z" fill="#ffe9a8" opacity=".14"/>`, rg("gw", "#ffc24d", 0.5));
const paper = (inner, c) => `<g transform="rotate(-4 108 100)">` + rr(66, 62, 88, 56, 5, "#000", 'opacity=".2" transform="translate(3 4)"') + rr(66, 62, 88, 56, 5, "#fffdf3", `stroke="${c}" stroke-width="2.4"`) + rr(66, 62, 88, 9, 5, c, 'opacity=".9"') + inner + `</g>`;
add("detective", "p-syn", "Hiện trường: thiếu ngoặc đóng",
  paper(txt(110, 90, 'print("abc"', 12, "#14304a") + `<path d="M130,95q4,-4 8,0t8,0" fill="none" stroke="#e0463e" stroke-width="2.4"/>` + txt(110, 108, "dấu ) đâu?", 11, "#c04570", "middle", 700), "#f4799a"));
add("detective", "p-run", "Hiện trường: chia cho 0 làm chương trình dừng",
  paper(txt(100, 94, "10 / 0", 18, "#14304a") + `<path d="M138,78l-9,14h8l-5,14l13,-18h-8l5,-10z" fill="#ffc24d" stroke="#e08f1c" stroke-width="1.6"/>` + txt(110, 110, "dừng giữa chừng", 11, "#c04570", "middle", 700), "#ffc24d"));
add("detective", "p-log", "Hiện trường: kết quả 3 thay vì 6",
  paper(txt(110, 86, "1+2+3", 15, "#14304a") + txt(110, 103, "in ra 3", 14, "#e08f1c") + `<circle cx="140" cy="97" r="9" fill="none" stroke="#e0463e" stroke-width="2.4"/><path d="M134,104l12,-14" stroke="#e0463e" stroke-width="2.4"/>`, "#35d0c2"));
add("detective", "stamp-ok", "Dấu xác nhận xanh", `<g transform="rotate(-14 170 48)"><circle cx="170" cy="48" r="22" fill="#35d0c2" opacity=".92" stroke="#fff" stroke-width="3"/><path d="M159,48l8,8l15,-17" fill="none" stroke="#0b2338" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>`);
add("detective", "stamp-bad", "Dấu sai đỏ", `<g transform="rotate(10 170 48)"><circle cx="170" cy="48" r="22" fill="#f4799a" opacity=".92" stroke="#fff" stroke-width="3"/><path d="M160,38l20,20m0,-20l-20,20" fill="none" stroke="#0b2338" stroke-width="5" stroke-linecap="round"/></g>`);
chars("detective", "detective");
/* ================= testlab: phòng test ================= */
const lamp = (cx, cy, on, col, id) => `<circle cx="${cx}" cy="${cy}" r="${on ? 19 : 17}" fill="${on ? col : "#6b7f93"}" ${on ? "" : 'opacity=".55"'} stroke="#fff" stroke-width="3"/><ellipse cx="${cx - 5}" cy="${cy - 6}" rx="5" ry="3.4" fill="#fff" opacity="${on ? 0.7 : 0.25}"/>` + (on ? glow(cx, cy, 44, col, id) : "");
add("testlab", "bg", "Phòng test có máy chạy chương trình và bảng đèn",
  `<rect width="320" height="150" fill="url(#tw)"/><path d="M0,40h320" stroke="#fff" stroke-opacity=".08" stroke-width="2"/>` +
  `<rect x="22" y="14" width="122" height="84" rx="9" fill="#1a5a76" stroke="#9fd8ec" stroke-width="3"/><rect x="29" y="21" width="108" height="64" rx="5" fill="#0f2c42"/><path d="M29,21h108v22l-108,30z" fill="#fff" opacity=".07"/>` +
  [[0, "#5ff3ff", 56], [1, "#ffc24d", 78], [2, "#9ff7ee", 44], [3, "#ffc9d6", 68], [4, "#5ff3ff", 34]].map(([i, c, w]) => rr(38 + (i === 1 || i === 3 ? 10 : 0), 30 + i * 11, w, 5, 2.5, c, 'opacity=".75"')).join("") +
  rr(60, 98, 38, 6, 3, "#9fd8ec") +
  rr(172, 12, 42, 86, 12, "#2f5a78", 'stroke="#9fd8ec" stroke-width="3"') + lamp(193, 33, false, "", "") + lamp(193, 76, false, "", "") +
  `<path d="M0,106h320v44h-320z" fill="url(#tb)"/><path d="M0,106h320v4h-320z" fill="#fff" opacity=".5"/><path d="M20,132h280" stroke="#8aa5bb" stroke-width="2" opacity=".5"/>`,
  lg("tw", "#3d86a0", "#1f5570") + lg("tb", "#e8f1f8", "#b3c6d6"));
add("testlab", "lamp-g", "Đèn xanh: qua", lamp(193, 33, true, "#35e0a0", "lg") + `<path d="M185,34l6,6l11,-12" fill="none" stroke="#0b2338" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`, rg("lg", "#35e0a0", 0.55));
add("testlab", "lamp-r", "Đèn đỏ: lỗi", lamp(193, 76, true, "#ff6b8a", "lr") + `<path d="M186,69l14,14m0,-14l-14,14" stroke="#0b2338" stroke-width="3.4" stroke-linecap="round"/>`, rg("lr", "#ff6b8a", 0.55));
add("testlab", "bug", "Con bọ bug trên màn hình",
  `<g transform="translate(112 56)"><ellipse cx="0" cy="3" rx="13" ry="10" fill="#f4799a" stroke="#fff" stroke-width="2"/><path d="M0,-7v20" stroke="#c04570" stroke-width="2"/><circle cx="-5" cy="-3" r="2.6" fill="#c04570"/><circle cx="5" cy="4" r="2.6" fill="#c04570"/>` +
  `<circle cx="0" cy="-12" r="6" fill="#c04570"/><circle cx="-2.4" cy="-13" r="1.7" fill="#fff"/><circle cx="2.4" cy="-13" r="1.7" fill="#fff"/><path d="M-3,-17l-5,-7M3,-17l5,-7M-12,0l-8,-3M12,0l8,-3M-11,8l-8,5M11,8l8,5" stroke="#c04570" stroke-width="2" stroke-linecap="round"/></g>`);
add("testlab", "hl", "Dòng mã bị tô sáng", rr(31, 51, 104, 10, 4, "#ffc24d", 'opacity=".5" stroke="#ffe9a8" stroke-width="1.6"') + `<circle cx="38" cy="56" r="4" fill="#ff6b8a"/>`);
add("testlab", "fixed", "Dòng mã đã sửa xong", rr(31, 51, 104, 10, 4, "#35e0a0", 'opacity=".45" stroke="#9ff7ee" stroke-width="1.6"') + `<path d="M118,56l4,4l8,-9" fill="none" stroke="#9ff7ee" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>` +
  `<g fill="#fff0b0"><path d="M150,30l2,5l5,2l-5,2l-2,5l-2,-5l-5,-2l5,-2z"/><path d="M162,64l1.4,3.6l3.6,1.4l-3.6,1.4l-1.4,3.6l-1.4,-3.6l-3.6,-1.4l3.6,-1.4z"/></g>`);
add("testlab", "tests", "Giá bộ test với ba thẻ",
  rr(150, 106, 72, 30, 6, "#2f5a78", 'stroke="#9fd8ec" stroke-width="2"') + [0, 1, 2].map((i) => rr(156 + i * 22, 98, 18, 30, 4, ["#ffc24d", "#5ff3ff", "#f4799a"][i], 'stroke="#fff" stroke-width="1.6"') + `<path d="M${160 + i * 22},108h10M${160 + i * 22},114h7" stroke="#0b2338" stroke-width="1.8" opacity=".6"/>`).join(""));
chars("testlab", "lab");
/* ================= desk: bàn làm việc ================= */
add("desk", "bg", "Bàn làm việc có laptop, cốc và cây nhỏ",
  `<rect width="320" height="150" fill="url(#dw)"/><rect x="226" y="10" width="64" height="48" rx="5" fill="#bfe3ff" stroke="#fff" stroke-width="3"/><path d="M258,10v48M226,34h64" stroke="#fff" stroke-width="3"/>` +
  `<circle cx="244" cy="24" r="9" fill="#ffe9a8" opacity=".85"/>` + desk(112) +
  `<path d="M52,112l8,-62h86l8,62z" fill="#2f5a78"/><rect x="60" y="54" width="86" height="54" rx="5" fill="#14304a" stroke="#9fb3dc" stroke-width="3"/>` +
  [[0, "#5ff3ff", 42], [1, "#ffc24d", 30], [2, "#9ff7ee", 50], [3, "#ffc9d6", 24]].map(([i, c, w]) => rr(68, 62 + i * 11, w, 5, 2.5, c, 'opacity=".75"')).join("") +
  `<path d="M40,112h120l6,10h-132z" fill="#b4c4ec"/><rect x="40" y="110" width="120" height="4" rx="2" fill="#e3ebff"/>` +
  `<path d="M184,100h20v14q0,8 -10,8t-10,-8z" fill="#f4799a"/><path d="M204,104q9,2 0,12" fill="none" stroke="#f4799a" stroke-width="3"/><path d="M190,96q2,-6 -2,-10M198,96q2,-6 -2,-10" stroke="#fff" stroke-opacity=".7" stroke-width="2" fill="none" stroke-linecap="round"/>` +
  `<path d="M16,112v-14h18v14z" fill="#e08f1c"/><path d="M25,98q-12,-6 -10,-20q10,2 10,20zM25,98q12,-8 12,-22q-10,4 -12,22z" fill="#35d0c2"/>`,
  lg("dw", "#d8ecff", "#a9c9ee") + wood);
add("desk", "scr-ok", "Màn hình báo thành công", rr(60, 54, 86, 54, 5, "#0f4a40", 'opacity=".92"') + `<circle cx="103" cy="81" r="17" fill="#35e0a0"/><path d="M94,81l7,7l13,-15" fill="none" stroke="#0b2338" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>` + glow(103, 81, 52, "#35e0a0", "gk"), rg("gk", "#35e0a0", 0.5));
add("desk", "scr-bad", "Màn hình báo lỗi", rr(60, 54, 86, 54, 5, "#5a1730", 'opacity=".94"') + `<circle cx="103" cy="81" r="17" fill="#ff6b8a"/><path d="M95,73l16,16m0,-16l-16,16" stroke="#0b2338" stroke-width="4.4" stroke-linecap="round"/>` + glow(103, 81, 52, "#ff6b8a", "gx"), rg("gx", "#ff6b8a", 0.5));
add("desk", "note", "Giấy ghi chú dán trên bàn", `<g transform="rotate(5 170 72)"><rect x="152" y="54" width="34" height="34" fill="#ffe27a" stroke="#e08f1c" stroke-width="1.6"/><path d="M158,64h22M158,71h22M158,78h14" stroke="#b97914" stroke-width="2.2"/></g>`);
add("desk", "bulb", "Bóng đèn ý tưởng", glow(212, 44, 36, "#ffc24d", "gw") + `<circle cx="212" cy="44" r="11" fill="#ffc24d" stroke="#fff" stroke-width="2.4"/><rect x="207" y="54" width="10" height="7" rx="2" fill="#4f7f9f"/><path d="M212,26v-6M198,30l-4,-4M226,30l4,-4" stroke="#ffc24d" stroke-width="2.6" stroke-linecap="round"/>`, rg("gw", "#ffc24d", 0.55));
chars("desk", "desk");
for (const [sc, files] of Object.entries(scenes)) {
  const dir = path.join(OUT, "story-" + sc);
  fs.mkdirSync(dir, { recursive: true });
  for (const [n, v] of Object.entries(files)) fs.writeFileSync(path.join(dir, n + ".svg"), v);
}
console.log("đã sinh", Object.values(scenes).reduce((a, o) => a + Object.keys(o).length, 0), "lớp cảnh story");

/* Cảnh nhỏ bằng SVG (360×240) của từng tình huống: đứng yên, "bad" (hậu quả) hoặc "good". Dùng chung cho truyện và sổ tay. */

/* điện thoại tí hon của bạn trong lớp: mặt cười, hoặc choáng khi dính */
const mate = (x, y, name, c, k) => `<g class="mate m${k}" transform="translate(${x} ${y})"><g class="bob">
<rect x="-27" y="-48" width="54" height="94" rx="12" fill="#1d1747"/><rect x="-22" y="-41" width="44" height="78" rx="7" fill="${c}"/>
<g class="face"><circle cx="-8" cy="-12" r="4" fill="#1d1747"/><circle cx="8" cy="-12" r="4" fill="#1d1747"/>
<path d="M-9 4q9 9 18 0" stroke="#1d1747" stroke-width="3.5" fill="none" stroke-linecap="round"/></g>
<g class="dizzy"><path d="M-13 -17l9 9M-4 -17l-9 9M4 -17l9 9M13 -17l-9 9" stroke="#1d1747" stroke-width="3.5" stroke-linecap="round"/>
<path d="M-10 8q5-7 10 0t10 0" stroke="#1d1747" stroke-width="3.5" fill="none"/></g>
<text y="30" class="nm">${name}</text></g></g>`;
const mates = () => mate(58, 150, "Khánh", "#8ff0d0", 1) + mate(180, 122, "Linh", "#ffd27a", 2) + mate(302, 150, "Tú", "#ffaed0", 3);

const eyes = (x, y, r = 5, gap = 9) => [-gap, gap].map((d) => `<circle cx="${x + d}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + d + 1}" cy="${y + 1}" r="${r * 0.5}" fill="#16103a"/>`).join("");

export const virus = (x, y, s = 1, cls = "") => `<g transform="translate(${x} ${y}) scale(${s})"><g class="vr ${cls}">
${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<g transform="rotate(${a})"><path d="M0 -20V-33" stroke="#7ee05a" stroke-width="6" stroke-linecap="round"/>
<circle cy="-34" r="5" fill="#b9ff8f"/></g>`).join("")}
<circle r="23" fill="#63c94a"/>${eyes(0, -4)}<path d="M-8 9q8 7 16 0" stroke="#16103a" stroke-width="3" fill="none" stroke-linecap="round"/></g></g>`;

export const worm = (x, y, s = 1, cls = "") => `<g transform="translate(${x} ${y}) scale(${s})"><g class="wm ${cls}">
${[0, 1, 2, 3, 4].map((i) => `<circle class="seg s${i}" cx="${-i * 17}" cy="0" r="${15 - i * 1.5}" fill="${i % 2 ? "#b47cff" : "#9a5cf0"}"/>`).join("")}
${eyes(2, -5, 5, 6)}<path d="M-3 -14l-6 -10M7 -14l5 -11" stroke="#9a5cf0" stroke-width="3" stroke-linecap="round"/><path d="M-4 6q6 5 12 0" stroke="#16103a" stroke-width="2.5" fill="none"/></g></g>`;

/* ngựa gỗ: trông như quà, trong bụng có con mắt */
export const horse = (x, y, s = 1, cls = "") => `<g transform="translate(${x} ${y}) scale(${s})"><g class="hs ${cls}">
<path d="M-48 8h80v-22l16-34 26 6-6 18-14-2-4 34v24H-48z" fill="#d79a52"/><path d="M40 -46l-6-18 16 12z" fill="#b97b36"/><circle cx="58" cy="-38" r="3.5" fill="#3a2410"/>
<path d="M-48 8q-22 2-22 30" stroke="#b97b36" stroke-width="9" fill="none" stroke-linecap="round"/>
<path d="M-36 30v22M-14 30v22M10 30v22M28 30v22" stroke="#b97b36" stroke-width="11"/><rect x="-56" y="52" width="96" height="10" rx="5" fill="#8d5a2b"/>
<circle cx="-42" cy="66" r="9" fill="#5a3a1c"/><circle cx="26" cy="66" r="9" fill="#5a3a1c"/>
<g class="hatch"><rect x="-28" y="-8" width="44" height="30" rx="6" fill="#3a2410"/><g class="peek">${eyes(-6, 6, 7, 9)}</g>
<rect class="door" x="-28" y="-8" width="44" height="30" rx="6" fill="#c28643"/></g></g></g>`;

const lock = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-12 -4v-9a12 12 0 0124 0v9" stroke="#ffe08a" stroke-width="6" fill="none"/>
<rect x="-19" y="-5" width="38" height="30" rx="7" fill="#ffc83d"/><circle cy="8" r="5" fill="#5a3a00"/></g>`;
const shield = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="shd"><path d="M0 -52l42 14v30c0 30-20 48-42 60-22-12-42-30-42-60v-30z" fill="#38d9a9"/>
<path d="M0 -52l42 14v30c0 30-20 48-42 60z" fill="#20b98c"/><path d="M-18 0l13 14 25-28" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g></g>`;
const bubble = (x, y, w, c, k) => `<g class="bb b${k}" transform="translate(${x} ${y})"><g class="pop"><rect x="${-w / 2}" y="-15" width="${w}" height="30" rx="15" fill="${c}"/>
<path d="M${-w / 4} 13l-4 11 14-10z" fill="${c}"/><path d="M${-w / 2 + 14} -3h${w - 28}M${-w / 2 + 14} 6h${(w - 28) * 0.6}" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".85"/>
</g></g>`;
const face = (x, y, c, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="26" fill="${c}"/><path d="M-26 -4a26 26 0 0152 0q-14-12-26-12t-26 12z" fill="#3a2a66"/>
<circle cx="-9" cy="2" r="3.5" fill="#16103a"/><circle cx="9" cy="2" r="3.5" fill="#16103a"/><path d="M-8 12q8 7 16 0" stroke="#16103a" stroke-width="3" fill="none"/></g>`;
const file = (x, y, k) => `<g class="fl f${k}" transform="translate(${x} ${y})"><path d="M-22 -30h30l14 14v46h-44z" fill="#eef1ff"/><path d="M8 -30v14h14z" fill="#b9c2ee"/>
<path d="M-13 -5h26M-13 6h26M-13 17h16" stroke="#8b96d0" stroke-width="4"/><g class="bug">${virus(10, 14, 0.42)}</g></g>`;

const VIGS = {
  mal: () => virus(70, 120, 1.3, "float") + worm(216, 120, 1.3, "float") + horse(284, 160, 0.8, "float"),
  phish: () => `<g class="idle2">${face(86, 156, "#ffcfa8", 1.3)}</g>
<g class="line"><path d="M250 -80V104" stroke="#cfd6ff" stroke-width="3"/><path d="M250 104v26a15 15 0 01-30 0l8 6" stroke="#e8ecff" stroke-width="6" fill="none" stroke-linecap="round"/>
<g class="loot"><rect x="204" y="128" width="62" height="28" rx="14" fill="#ffd65a"/>${[0, 1, 2, 3].map((i) => `<circle cx="${217 + i * 12}" cy="142" r="4.5" fill="#3a2a00"/>`).join("")}</g></g>
<g class="ok">${shield(250, 130)}</g>`,
  worm: () => `${mates()}<g class="ok">${shield(180, 205, 0.55)}</g>
<g class="crawl">${worm(40, 214, 1)}</g><g class="copy c1">${worm(58, 96, 0.5)}</g><g class="copy c2">${worm(192, 66, 0.5)}</g><g class="copy c3">${worm(314, 96, 0.5)}</g>`,
  trojan: () => `${horse(150, 130, 1.25)}<g class="keys">${[0, 1, 2, 3, 4, 5].map((i) => `<g class="key k${i}" transform="translate(${62 + i * 46} 222)">
<g class="cap3"><rect x="-18" y="-15" width="36" height="30" rx="7" fill="#eef1ff"/><circle r="5" fill="#4a2fa0"/></g></g>`).join("")}</g>
<g class="note"><rect x="262" y="36" width="76" height="58" rx="10" fill="#fff6d8"/>
<g fill="#4a2fa0">${[0, 1, 2, 3, 4, 5].map((i) => `<circle class="dot d${i}" cx="${278 + (i % 3) * 22}" cy="${54 + Math.floor(i / 3) * 22}" r="6"/>`).join("")}</g></g>
<g class="ok">${shield(60, 70, 0.8)}</g>`,
  virus: () => `<g class="usb" transform="translate(34 120)"><rect x="-22" y="-28" width="36" height="66" rx="9" fill="#5fd0ff"/>
<rect x="-14" y="-46" width="20" height="20" rx="3" fill="#d9def5"/></g>
${file(108, 130, 1)}${file(176, 130, 2)}${file(244, 130, 3)}${file(312, 130, 4)}
<g class="scan"><g class="glass"><circle cx="70" cy="128" r="30" fill="rgba(150,240,255,.28)" stroke="#bff6ff" stroke-width="7"/>
<path d="M92 150l26 26" stroke="#bff6ff" stroke-width="11" stroke-linecap="round"/></g></g>
<g class="ok">${shield(180, 58, 0.8)}</g>`,
  wifi: () => `<g class="waves" transform="translate(96 126)">${[30, 52, 74].map((r, i) => `<path class="wv w${i}" d="M${-r * 0.7} ${-r * 0.7}a${r} ${r} 0 01${r * 1.4} 0"
stroke="#8fe9ff" stroke-width="8" fill="none" stroke-linecap="round"/>`).join("")}<circle r="9" fill="#8fe9ff"/></g>
<rect x="56" y="140" width="80" height="84" rx="14" fill="#1d1747"/><rect x="63" y="148" width="66" height="68" rx="8" fill="#7a68d8"/>
<g class="paper"><rect x="100" y="80" width="62" height="28" rx="6" fill="#fff6d8"/>${[0, 1, 2, 3].map((i) => `<circle cx="${113 + i * 12}" cy="94" r="4.5" fill="#3a2a00"/>`).join("")}</g>
<g class="coon" transform="translate(274 164)"><ellipse cy="28" rx="40" ry="32" fill="#8d90ad"/><circle cy="-14" r="34" fill="#a5a8c4"/>
<path d="M-30 -34l-4-24 22 12zM30 -34l4-24-22 12z" fill="#6c6f8e"/>
<path d="M-30 -18q14-16 28 0-14 14-28 0zM30 -18q-14-16-28 0 14 14 28 0z" fill="#33354f"/>${eyes(0, -18, 6, 14)}<circle cy="0" r="6" fill="#23243a"/><g class="paw">
<circle cx="-42" cy="14" r="10" fill="#6c6f8e"/></g></g>
<g class="ok">${lock(96, 70, 1.3)}</g>`,
  stranger: () => `${face(92, 130, "#ffcfa8", 1.5)}<g class="ghost"><g class="copyface">${face(92, 130, "#ffcfa8", 1.5)}</g></g>
<g transform="translate(268 130)"><g class="mask"><circle r="40" fill="#4b4378"/><circle cx="-13" cy="-6" r="7" fill="#fff"/><circle cx="13" cy="-6" r="7" fill="#fff"/>
<path d="M-15 18q15 9 30-2" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-40 -14q40-52 80 0q-40-18-80 0z" fill="#2a2450"/></g></g>
<g class="ok">${shield(180, 130, 0.95)}</g>`,
  bully: () => `${face(180, 172, "#ffcfa8", 1.5)}<g class="cloud"><path d="M86 66q-6-40 36-36 14-30 56-20 34-14 52 20 44-6 40 36 24 30-20 36H104q-46-2-18-36z" fill="#5b5786" opacity=".75"/></g>
${bubble(66, 84, 78, "#8b7bd8", 1)}${bubble(292, 70, 92, "#6f8ed8", 2)}${bubble(82, 190, 70, "#b177c9", 3)}${bubble(288, 176, 80, "#8b7bd8", 4)}${bubble(180, 46, 100, "#6f8ed8", 5)}
<g class="adult"><g class="come">${face(284, 186, "#f3b98f", 1.5)}<path d="M246 232q38-26 76 0z" fill="#38d9a9"/></g></g>`,
  shield: () => `${shield(180, 130, 1.7)}<g class="float">${virus(44, 76, 0.8)}</g><g class="float">${worm(330, 190, 0.8)}</g>`,
};

export function vignette(kind, state = "idle") {
  const d = document.createElement("div");
  d.className = `vig v-${kind} ${state}`;
  d.innerHTML = `<svg viewBox="0 0 360 240" aria-hidden="true">${VIGS[kind]()}</svg>`;
  return d;
}

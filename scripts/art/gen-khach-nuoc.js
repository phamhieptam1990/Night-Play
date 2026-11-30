/* SINH tranh khách các nước của Khu Chợ -> learn/khu-cho/art/khach-<id>-<cho|vui>.svg (id: us jp fr br au vip).
   Phong cách POP (docs/MASCOT-ART-RULES.md): tròn mềm, viền = màu đậm hơn, mắt to 2 điểm sáng, má hồng, không filter. Chạy: node scripts/art/gen-khach-nuoc.js */
const fs = require("fs"), path = require("path"), OUT = path.join(__dirname, "../../learn/khu-cho/art");
const dk = (h, k) => "#" + [1, 3, 5].map(i => Math.max(0, Math.round(parseInt(h.substr(i, 2), 16) * (1 - k))).toString(16).padStart(2, "0")).join("");
const lt = (h, k) => "#" + [1, 3, 5].map(i => Math.min(255, Math.round(parseInt(h.substr(i, 2), 16) + (255 - parseInt(h.substr(i, 2), 16)) * k)).toString(16).padStart(2, "0")).join("");
const N = {
  us: { skin: "#F6CDA0", hair: "#7A4A22", top: "#E8445C", sig: "freckles" }, jp: { skin: "#FADBB8", hair: "#1F1B24", top: "#FFFFFF", sig: "blush" },
  fr: { skin: "#F5CBA7", hair: "#A0522D", top: "#FFFFFF", sig: "mole" }, br: { skin: "#C68642", hair: "#2A1A10", top: "#F7D21E", sig: "gap" },
  au: { skin: "#E0A878", hair: "#E8C060", top: "#C8A56A", sig: "zinc" }, vip: { skin: "#E7B88C", hair: "#C9CED8", top: "#6B3FD0", sig: "monocle" }
};
function art(id, mood) {
  const c = N[id], S = c.skin, H = c.hair, line = dk(S, .25), hl = dk(H, .28), g = "g" + id + mood; let defs = "", back = "", hair = "", hat = "", body = "";
  defs += `<linearGradient id="${g}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lt(S, .25)}"/><stop offset="1" stop-color="${S}"/></linearGradient><linearGradient id="${g}t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lt(c.top, .2)}"/><stop offset="1" stop-color="${c.top}"/></linearGradient>`;
  const tor = `<rect x="80" y="166" width="96" height="70" rx="36" fill="url(#${g}t)" stroke="${dk(c.top, .25)}" stroke-width="3"/>`;
  const arm = (x, r) => `<ellipse cx="${x}" cy="198" rx="15" ry="24" transform="rotate(${r} ${x} 198)" fill="url(#${g}t)" stroke="${dk(c.top, .25)}" stroke-width="3"/><circle cx="${x + (r < 0 ? -4 : 4)}" cy="220" r="11" fill="${S}" stroke="${line}" stroke-width="3"/>`;
  const feet = `<ellipse cx="106" cy="238" rx="21" ry="9" fill="#4A3A5A"/><ellipse cx="150" cy="238" rx="21" ry="9" fill="#4A3A5A"/>`;
  if (id === "us") { body = tor + `<rect x="100" y="188" width="56" height="48" rx="14" fill="#3E78D6" stroke="#274E95" stroke-width="3"/><path d="M104 188l-6-22M152 188l6-22" stroke="#274E95" stroke-width="7" stroke-linecap="round"/><circle cx="108" cy="196" r="4" fill="#FFD24D"/><circle cx="148" cy="196" r="4" fill="#FFD24D"/>`;
    hair = `<ellipse cx="128" cy="78" rx="62" ry="32" fill="${H}" stroke="${hl}" stroke-width="3"/>`;
    hat = `<ellipse cx="128" cy="66" rx="80" ry="15" fill="#B9803F" stroke="#7A4F1F" stroke-width="3"/><path d="M88 64C86 22 170 22 168 64z" fill="#C98F4C" stroke="#7A4F1F" stroke-width="3"/><rect x="90" y="54" width="76" height="8" rx="3" fill="#7A4F1F"/><circle cx="128" cy="58" r="5" fill="#FFD24D"/>`; }
  if (id === "jp") { body = tor + `<path d="M108 168l20 40 20-40" fill="none" stroke="#E8445C" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/><rect x="82" y="206" width="92" height="12" fill="#E8445C"/>`;
    hair = `<path d="M62 116C54 40 202 40 194 116L186 96 170 88 128 94 86 88 70 96z" fill="${H}" stroke="#000" stroke-opacity=".25" stroke-width="3"/>`;
    hat = `<path d="M64 88q64 -18 128 0v14q-64 -18 -128 0z" fill="#fff" stroke="#D9D9D9" stroke-width="3"/><circle cx="128" cy="86" r="8" fill="#E8445C"/><path d="M192 94q18 6 20 24M192 98q22 2 28 20" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`; }
  if (id === "fr") { body = `<clipPath id="${g}c"><rect x="80" y="166" width="96" height="70" rx="36"/></clipPath>` + tor + `<g clip-path="url(#${g}c)">` + [0, 1, 2, 3, 4].map(i => `<rect x="70" y="${174 + i * 15}" width="116" height="7" fill="#2B3A7A"/>`).join("") + `</g><ellipse cx="128" cy="172" rx="38" ry="11" fill="#E8445C" stroke="#A92B42" stroke-width="3"/><path d="M146 176l10 26-16-4z" fill="#E8445C" stroke="#A92B42" stroke-width="3"/>`;
    back = `<ellipse cx="128" cy="122" rx="76" ry="72" fill="${H}" stroke="${hl}" stroke-width="3"/>`; hair = `<path d="M66 108C70 52 186 52 190 108C170 86 150 76 128 78 106 76 86 86 66 108z" fill="${H}" stroke="${hl}" stroke-width="3"/>`;
    hat = `<ellipse cx="120" cy="58" rx="62" ry="24" transform="rotate(-8 120 58)" fill="#2B3A7A" stroke="#1A2352" stroke-width="3"/><circle cx="132" cy="38" r="6" fill="#1A2352"/><ellipse cx="108" cy="52" rx="20" ry="7" fill="#fff" opacity=".3"/>`; }
  if (id === "br") { body = tor + `<path d="M108 168q20 18 40 0" fill="none" stroke="#1F8A3B" stroke-width="10" stroke-linecap="round"/><circle cx="128" cy="204" r="14" fill="#1F8A3B"/><circle cx="128" cy="204" r="7" fill="#2B5BD7"/><rect x="82" y="226" width="92" height="6" fill="#1F8A3B"/>`;
    hair = [[72, 84], [96, 62], [128, 54], [160, 62], [184, 84], [66, 110], [190, 110], [110, 74], [146, 74]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="20" fill="${H}" stroke="#000" stroke-opacity=".25" stroke-width="3"/>`).join("");
    hat = `<path d="M84 76C84 40 172 40 172 76z" fill="#F7D21E" stroke="#C2A10C" stroke-width="3"/><path d="M84 76q-26 4 -34 14q30 -2 38 -8z" fill="#1F8A3B" stroke="#14602A" stroke-width="3"/><circle cx="128" cy="62" r="7" fill="#2B5BD7"/>`; }
  if (id === "au") { body = tor + `<rect x="88" y="188" width="30" height="26" rx="8" fill="#B48A4C" stroke="#7A5A28" stroke-width="3"/><rect x="138" y="188" width="30" height="26" rx="8" fill="#B48A4C" stroke="#7A5A28" stroke-width="3"/><path d="M128 168v66" stroke="#7A5A28" stroke-width="4"/>`;
    hair = `<ellipse cx="128" cy="80" rx="62" ry="30" fill="${H}" stroke="${hl}" stroke-width="3"/><path d="M70 100l-8 18M186 100l8 18" stroke="${H}" stroke-width="10" stroke-linecap="round"/>`;
    hat = `<ellipse cx="128" cy="72" rx="84" ry="17" fill="#D9B97C" stroke="#8A6B33" stroke-width="3"/><path d="M86 70C84 28 172 28 170 70z" fill="#E6C98F" stroke="#8A6B33" stroke-width="3"/><rect x="88" y="58" width="80" height="9" fill="#7A5A28"/>` + [60, 80, 176, 196].map(x => `<rect x="${x}" y="76" width="7" height="16" rx="3" fill="#8A6B33"/>`).join(""); }
  if (id === "vip") { body = tor + `<path d="M108 168l20 36 20-36" fill="#fff" stroke="#D9D9D9" stroke-width="3"/><path d="M128 178l-17-9v18zM128 178l17-9v18z" fill="#FFD24D" stroke="#B8860B" stroke-width="3" stroke-linejoin="round"/><circle cx="128" cy="178" r="5" fill="#E8445C"/>`;
    hair = `<path d="M64 112C60 46 196 46 192 112C176 86 152 76 128 78 104 76 80 86 64 112z" fill="${H}" stroke="${dk(H, .28)}" stroke-width="3"/>`;
    hat = `<path d="M78 70L72 30l30 22 26-34 26 34 30-22-6 40z" fill="#FFD24D" stroke="#B8860B" stroke-width="3" stroke-linejoin="round"/><circle cx="128" cy="52" r="6" fill="#E8445C"/><circle cx="98" cy="58" r="4" fill="#4DA3FF"/><circle cx="158" cy="58" r="4" fill="#4DA3FF"/>`; }
  const happy = mood === "vui", brow = happy ? 100 : 104;
  const face = `<circle cx="66" cy="118" r="13" fill="${S}" stroke="${line}" stroke-width="3"/><circle cx="190" cy="118" r="13" fill="${S}" stroke="${line}" stroke-width="3"/>` +
    `<circle cx="128" cy="112" r="64" fill="url(#${g}s)" stroke="${line}" stroke-width="3"/>` + hair +
    `<ellipse cx="86" cy="142" rx="13" ry="8" fill="#FF8FA3" opacity="${c.sig === "blush" ? .8 : .55}"/><ellipse cx="170" cy="142" rx="13" ry="8" fill="#FF8FA3" opacity="${c.sig === "blush" ? .8 : .55}"/>` +
    `<circle cx="102" cy="120" r="14" fill="#2D2230"/><circle cx="154" cy="120" r="14" fill="#2D2230"/><circle cx="107" cy="115" r="5" fill="#fff"/><circle cx="159" cy="115" r="5" fill="#fff"/><circle cx="97" cy="125" r="2.500" fill="#fff"/><circle cx="149" cy="125" r="2.500" fill="#fff"/>` +
    `<path d="M88 ${brow}q14 -8 28 0M140 ${brow}q14 -8 28 0" fill="none" stroke="${dk(H, .2)}" stroke-width="4" stroke-linecap="round"/><ellipse cx="128" cy="138" rx="4.500" ry="3.500" fill="${dk(S, .18)}"/>` +
    (happy ? `<path d="M106 148q22 30 44 0z" fill="#8B2E3A" stroke="#6B1F2B" stroke-width="3" stroke-linejoin="round"/><ellipse cx="128" cy="160" rx="10" ry="5" fill="#FF8FA3"/>` + (c.sig === "gap" ? `<rect x="125" y="149" width="6" height="7" fill="#fff"/>` : "") : `<path d="M114 156q14 6 28 0" fill="none" stroke="#6B1F2B" stroke-width="4" stroke-linecap="round"/>`) +
    (c.sig === "freckles" ? [[92, 134], [100, 138], [156, 138], [164, 134], [110, 134], [146, 134]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="2" fill="#C47A4A"/>`).join("") : "") +
    (c.sig === "mole" ? `<circle cx="152" cy="150" r="3" fill="#5A3A2A"/>` : "") + (c.sig === "zinc" ? `<rect x="116" y="128" width="24" height="7" rx="3" fill="#fff" opacity=".9"/>` : "") +
    (c.sig === "monocle" ? `<circle cx="154" cy="120" r="19" fill="none" stroke="#B8860B" stroke-width="3.500"/><path d="M168 134q14 24 6 46" fill="none" stroke="#B8860B" stroke-width="2.500"/>` : "");
  const lift = happy ? "" : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" role="img" aria-label="${id} customer"><defs>${defs}</defs><ellipse cx="128" cy="240" rx="64" ry="8" fill="#000" opacity=".18"/>` + back + feet + arm(74, 14) + arm(182, -14) + body + face + hat + `</svg>`;
}
fs.mkdirSync(OUT, { recursive: true });
Object.keys(N).forEach(id => ["cho", "vui"].forEach(m => fs.writeFileSync(path.join(OUT, "khach-" + id + "-" + m + ".svg"), art(id, m))));
console.log("khach-nuoc: " + Object.keys(N).length * 2 + " tranh");

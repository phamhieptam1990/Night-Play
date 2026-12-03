"use strict";
/* Đấu Toán Đánh Quái — HERO TIẾN HOÁ 5 dạng theo level đã mở (NPLevel.unlocked): Sóc Bé → Giáp Sắt → Cánh → Áo Choàng → Sóc Vương. Mỗi dạng thêm lớp SVG 2D (sau/trước) lên linh vật
(khớp khung 256x256 của mascot-pop-dau-toan-danh-quai.svg, phong cách Pop: nét viền dày, màu phẳng + bóng), to hơn,
     đòn đánh đổi màu/mạnh hơn. Dạng đã thấy lưu ở localStorage để chiếu hiệu ứng tiến hoá đúng 1 lần. */
const FORM_NAME = { vi: ["Sóc Bé", "Sóc Giáp Sắt", "Sóc Cánh", "Sóc Áo Choàng", "Sóc Vương"], en: ["Baby Squirrel", "Armor Squirrel", "Winged Squirrel", "Caped Squirrel", "Squirrel King"] };
const FORM_COL = [["#fff3a0", "#ff8a3d"], ["#d6ecff", "#3d8bff"], ["#d9ffd0", "#27b560"], ["#ffd6f4", "#c040ff"], ["#fff1a8", "#ffb000"]], FORM_SCALE = [1, 1.07, 1.14, 1.21, 1.28];
const formOfLevel = u => u < 2 ? 0 : u < 4 ? 1 : u < 6 ? 2 : u < 8 ? 3 : 4;
function heroForm() { try { return formOfLevel(window.NPLevel && NPLevel.unlocked ? NPLevel.unlocked() : 0); } catch (e) { return 0; } }
const ST2 = 'stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"';
function wingPath(f, c1, c2) { return '<path d="M80 122Q22 52 -16 98Q-8 114 6 120Q-8 132 0 148Q18 148 28 154Q22 170 38 178Q62 172 84 160Z" fill="' + c1 + '" stroke="' + c2 + '" ' + ST2 +
  '/><path d="M20 112Q48 118 70 130M16 140Q44 142 68 148" fill="none" stroke="' + c2 + '" stroke-width="3" opacity=".6" stroke-linecap="round"/>';
  }
function heroLayers(f) {
  let back = "", front = "";
if (f >= 2) { const c = f >= 4 ? ["#ffe28a", "#c8901a"] : ["#f4fbff", "#6f95c4"];
    back += wingPath(f, c[0], c[1]) + '<g transform="translate(256 0) scale(-1 1)">' + wingPath(f, c[0], c[1]) + "</g>"; }
if (f >= 3) back = '<path d="M60 108Q30 176 58 238L128 222L198 238Q226 176 196 108Z" fill="' + (f >= 4 ? "#8a3cff" : "#E63946") + '" stroke="' + (f >= 4 ? "#4a1fa0" : "#B42330") + '" ' +
    ST2 + "/>" + back;
  if (f >= 1) {
    const a = ["", "#c9d3e3", "#7fb2ff", "#ffc94d", "#ffd23d"][f], s = ["", "#5b6785", "#2f5fb8", "#b57a00", "#b57a00"][f];
front += '<ellipse cx="54" cy="150" rx="22" ry="13" transform="rotate(-28 54 150)" fill="' + a + '" stroke="' + s + '" ' + ST2 +
      '/><ellipse cx="202" cy="150" rx="22" ry="13" transform="rotate(28 202 150)" fill="' + a + '" stroke="' + s + '" ' + ST2 + "/>" +
'<path d="M90 170Q128 156 166 170L160 214Q128 228 96 214Z" fill="' + a + '" stroke="' + s + '" ' + ST2 +
        '/><path d="M104 176Q128 168 152 176" fill="none" stroke="#fff" stroke-width="4" opacity=".6" stroke-linecap="round"/>' +
      '<path d="M128 184V206M117 195H139" stroke="' + s + '" stroke-width="6" stroke-linecap="round"/>';
    if (f >= 2) front += '<circle cx="128" cy="195" r="4" fill="#fff" opacity="0"/>';
  }
if (f >= 4) front += '<path d="M94 72L102 40L117 57L128 32L139 57L154 40L162 72Z" fill="#FFD43B" stroke="#E8A317" ' + ST2 +
    '/><circle cx="128" cy="58" r="4.5" fill="#FF6B6B"/><circle cx="108" cy="62" r="3" fill="#4DABF7"/><circle cx="148" cy="62" r="3" fill="#51CF66"/>';
  return [back, front];
}
function heroHTML(f) {
  const L = heroLayers(f), sv = x => '<svg class="hl" viewBox="0 0 256 256" aria-hidden="true">' + x + "</svg>";
return (L[0] ? sv(L[0]).replace('class="hl"', 'class="hl hb"') : "") + '<img src="' + HERO_IMG + '" alt="" draggable="false">' + (L[1] ? sv(L[1]).replace('class="hl"',
    'class="hl hf"') : "");
}
const formName = f => FORM_NAME[LANG][f] || FORM_NAME.vi[f];

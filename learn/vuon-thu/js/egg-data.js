/* TRỨNG + THÚ CON: dữ liệu cố định. Mỗi chủ đề xong = một quả trứng (hoa văn do tên chủ đề quyết định, vẽ bằng SVG sinh ra từ mã). Thú nở ra: loài theo chủ đề, bậc hiếm theo kết quả ấp (đúng hết = hiếm, 5 sao = huyền thoại). */
(function (V) {
  "use strict";
  V.SPECIES = ["tho", "cun", "gautruc", "meo", "rong"];                       /* tên tranh trong learn/nha-bi/art */
  V.KIND = { tho: "thỏ", cun: "cún", gautruc: "gấu trúc", meo: "mèo", rong: "rồng" };
  V.TONE = [{ n: "Thường", f: "none", c: "#8AA0B8" }, { n: "Hiếm", f: "saturate(1.35) brightness(1.06)", c: "#E08A1E" }, { n: "Huyền thoại", f: "hue-rotate(210deg) saturate(1.7) brightness(1.08)", c: "#B23EE0" }];
  /* tên thú con HỢP VỚI LOÀI (không trùng tên linh vật các lớp: Bông, Bi, Trúc, Mây, Tia) */
  V.NAMES = { tho: ["Tuyết", "Kem", "Mochi", "Bông Gòn", "Bánh Bao", "Súp Lơ"], cun: ["Mực", "Lu", "Bắp", "Đốm", "Nâu", "Xíu"], gautruc: ["Mập", "Tre Non", "Mun", "Bột", "Bánh Quy", "Lá Tre"],
    meo: ["Miu", "Mướp", "Tam Thể", "Bơ", "Chuối", "Xiên"], rong: ["Lửa", "Sấm", "Ngọc", "Vảy", "Đậu Xanh", "Mây Con"] };
  V.PERS = [{ n: "nhát", c: "shy", say: "Em hơi nhát…" }, { n: "lém", c: "wit", say: "Hihi, em lém lắm!" }, { n: "tham ăn", c: "eat", say: "Em đói quá, nhoàm nhoàm!" }];
  V.persOf = function (id) { return V.PERS[V.hash(id + "p") % 3]; };
  /* trang sức theo bậc (vẽ bằng SVG, đặt chồng lên thú): Hiếm = nơ đỏ + lấp lánh; Huyền thoại = vương miện vàng + hào quang */
  V.toneDeco = function (t) {
    if (t === 1) return '<svg class="td bow" viewBox="0 0 40 24"><path d="M20 12L4 3v18zM20 12l16-9v18z" fill="#E8445C" stroke="#9E1F36" stroke-width="2" stroke-linejoin="round"/><circle cx="20" cy="12" r="4.5" fill="#FF8FA3" stroke="#9E1F36" stroke-width="2"/></svg>';
    if (t === 2) return '<i class="aura"></i><svg class="td crown" viewBox="0 0 40 26"><path d="M4 22L2 6l10 8 8-12 8 12 10-8-2 16z" fill="#FFD24D" stroke="#B8860B" stroke-width="2" stroke-linejoin="round"/><circle cx="20" cy="15" r="2.5" fill="#E8445C"/><circle cx="9" cy="17" r="1.8" fill="#4DA3FF"/><circle cx="31" cy="17" r="1.8" fill="#4DA3FF"/></svg>';
    return "";
  };
  V.hash = function (s) { var h = 7, i; for (i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
  V.eggKey = function (g, id, idx) { return g + ":" + id + (idx > 1 ? "#" + idx : ""); };   /* idx 1 = trứng xong bài · 2 = trứng qua kiểm tra (≥3★) · 3 = trứng 5★ */
  V.eggAllowed = function (it) { return !it.done ? 0 : it.status === "star" ? 3 : it.status === "passed" ? 2 : 1; };
  V.speciesOf = function (id) { return V.SPECIES[V.hash(id) % 5]; };
  /* thú con nở ra CÙNG LOÀI với thú của chuồng (chuồng rồng thì nở rồng, không còn ra mèo ngẫu nhiên); thiếu dữ liệu chuồng thì rơi về loài theo mã băm */
  V.penArt = function (it) { try { return V.pet(V.petOf(it.i)).pet.art; } catch (e) { return V.speciesOf(it.id); } };
  V.nameOf = function (id, art) { var L = V.NAMES[art] || V.NAMES.tho; return L[V.hash(id + "n") % L.length]; };
  var PAL = [["#FFE9A8", "#F2A93B"], ["#C9F0E4", "#34B38A"], ["#FFD3E0", "#E8648F"], ["#D8E4FF", "#5B7FE0"], ["#EAD9FF", "#9A5BE0"], ["#FFD9C2", "#E8743B"]], uid = 0;
  /* hoa văn: 0 chấm · 1 sọc ngang · 2 chữ Z · 3 ngôi sao; warm 0..3 = số vết nứt/độ sáng */
  V.eggSvg = function (id, warm) {
    var h = V.hash(id), c = PAL[h % 6], pt = (h >> 3) % 4, k = "ec" + (uid++), d = "", i;
    if (pt === 0) for (i = 0; i < 9; i++) d += '<circle cx="' + (22 + (i % 3) * 28) + '" cy="' + (40 + Math.floor(i / 3) * 30) + '" r="7" fill="' + c[1] + '"/>';
    else if (pt === 1) for (i = 0; i < 4; i++) d += '<rect x="0" y="' + (36 + i * 22) + '" width="100" height="10" fill="' + c[1] + '"/>';
    else if (pt === 2) for (i = 0; i < 3; i++) d += '<path d="M8 ' + (42 + i * 26) + 'l21 -14 21 14 21 -14 21 14" fill="none" stroke="' + c[1] + '" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>';
    else for (i = 0; i < 4; i++) d += '<path d="M' + (28 + (i % 2) * 44) + ' ' + (44 + Math.floor(i / 2) * 36) + 'l4 9 10 1 -8 6 3 10 -9 -5 -9 5 3 -10 -8 -6 10 -1z" fill="' + c[1] + '"/>';
    var crack = warm >= 2 ? '<path d="M50 12l8 14 -9 9 9 12" fill="none" stroke="#6B4A2A" stroke-width="3" stroke-linecap="round"/>' : "";
    return '<svg viewBox="0 0 100 130" class="egg-svg"><defs><clipPath id="' + k + '"><path d="M50 4C22 4 6 54 6 84c0 26 20 42 44 42s44-16 44-42C94 54 78 4 50 4z"/></clipPath></defs>' +
      '<ellipse cx="50" cy="124" rx="34" ry="5" fill="rgba(0,0,0,.2)"/><g clip-path="url(#' + k + ')"><rect width="100" height="130" fill="' + c[0] + '"/>' + d +
      '<ellipse cx="34" cy="38" rx="9" ry="16" fill="#fff" opacity=".4" transform="rotate(20 34 38)"/></g>' + crack +
      '<path d="M50 4C22 4 6 54 6 84c0 26 20 42 44 42s44-16 44-42C94 54 78 4 50 4z" fill="none" stroke="rgba(90,50,20,.35)" stroke-width="2.5"/></svg>';
  };
})(window.VT);

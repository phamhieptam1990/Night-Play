/* Dạng chia động từ tiếng Nhật (ます / ました / ない / て / た / たい) từ dạng từ điển. Chỉ trả kết quả khi NHÓM động từ chắc chắn:
   する, 来る, godan (đuôi う-cột khác る, hoặc る sau あ/う/お), ichidan (る sau い/え, trừ bảng godan ngoại lệ). Còn lại trả null. */
const ROW = { う: ["い", "わ", "っ"], つ: ["ち", "た", "っ"], る: ["り", "ら", "っ"], む: ["み", "ま", "ん"], ぶ: ["び", "ば", "ん"], ぬ: ["に", "な", "ん"], く: ["き", "か", "い"], ぐ: ["ぎ", "が", "い"], す: ["し", "さ", "し"] };
/* động từ đuôi 〜iru/〜eru nhưng chia như godan */
const GODAN_RU = "帰る かえる 切る きる 入る はいる 走る はしる 知る しる 要る いる 減る へる 参る まいる 喋る しゃべる 焦る あせる 散る ちる 滑る すべる 握る にぎる 蹴る ける 限る かぎる 練る ねる 照る てる 湿る しめる 混じる まじる 遮る さえぎる 茂る しげる 捻る ひねる 覆る くつがえる".split(" ");
const hasKana = (s) => /[぀-ゟ]$/.test(s);
function kind(w, rd) {
  if (/する$/.test(w) && w.length >= 2) return "suru";
  if (w === "来る" || w === "くる") return "kuru";
  if (!hasKana(w)) return null;
  const last = w.slice(-1);
  if (last === "る") {
    if (GODAN_RU.indexOf(w) >= 0) return /[一-鿿]/.test(w) ? "godan" : null; /* viết toàn kana mà trùng bảng ngoại lệ (かえる, きる…): mơ hồ → không chia */
    const pv = /[ぁ-ゟ]/.test(w.slice(-2, -1)) ? w.slice(-2, -1) : (rd || "").slice(-2, -1);
    if (/[いきぎしじちぢにひびぴみりえけげせぜてでねへべぺめれ]/.test(pv)) return "ichidan";
    if (/[あかがさざたなはばぱまやらわうくぐすずつづぬふぶぷむゆるおこごそぞとどのほぼぽもよろ]/.test(pv)) return "godan";
    return null;
  }
  return ROW[last] ? "godan" : null;
}
/* trả {masu, mashita, nai, te, ta, tai} hoặc null */
export function jaVerbForms(w, reading) {
  w = String(w || "").trim();
  const k = kind(w, String(reading || "").trim());
  if (!k) return null;
  if (k === "suru") { const s = w.slice(0, -2); return { masu: s + "します", mashita: s + "しました", nai: s + "しない", te: s + "して", ta: s + "した", tai: s + "したい" }; }
  if (k === "kuru") { const c = w === "来る" ? "来" : "き"; return { masu: c + "ます", mashita: c + "ました", nai: (w === "来る" ? "来" : "こ") + "ない", te: c + "て", ta: c + "た", tai: c + "たい" }; }
  const s = w.slice(0, -1);
  if (k === "ichidan") return { masu: s + "ます", mashita: s + "ました", nai: s + "ない", te: s + "て", ta: s + "た", tai: s + "たい" };
  const r = ROW[w.slice(-1)];
  const sound = (x) => (w === "行く" || /行く$/.test(w) ? "っ" : x);
  let te = s + r[2] + "て", ta = s + r[2] + "た";
  if (w.slice(-1) === "く") { te = s + sound("い") + "て"; ta = s + sound("い") + "た"; if (sound("い") === "っ") { te = s + "って"; ta = s + "った"; } }
  else if (w.slice(-1) === "ぐ") { te = s + "いで"; ta = s + "いだ"; }
  else if ("むぶぬ".indexOf(w.slice(-1)) >= 0) { te = s + "んで"; ta = s + "んだ"; }
  else if (w.slice(-1) === "す") { te = s + "して"; ta = s + "した"; }
  const nai = w === "ある" ? "ない" : s + r[1] + "ない";
  return { masu: s + r[0] + "ます", mashita: s + r[0] + "ました", nai, te, ta, tai: w === "ある" ? "" : s + r[0] + "たい" };
}

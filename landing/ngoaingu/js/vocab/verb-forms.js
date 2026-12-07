/* Các dạng của động từ tiếng Anh: nguyên thể · quá khứ · phân từ II · V-ing · ngôi thứ ba số ít. Bảng bất quy tắc + quy tắc -ed/-ing/-s.
   Chỉ dùng cho động từ MỘT từ (không phải cụm động từ). Hàm thuần, không đụng DOM; formsRow() dựng hàng chip gọn cho thẻ từ. */
import * as Speech from "../learn/speech.js";
import { jaVerbForms } from "./verb-forms-ja.js";
import { koVerbForms } from "./verb-forms-ko.js";
/* "base past pp" (past/pp có thể là "a/b": cả hai đều đúng, dạng đầu phổ biến hơn) */
const IRR = `be was/were been|become became become|begin began begun|bite bit bitten|blow blew blown|break broke broken|bring brought brought|build built built
|buy bought bought|catch caught caught|choose chose chosen|come came come|cost cost cost|cut cut cut|do did done|draw drew drawn|drink drank drunk|drive drove driven
|eat ate eaten|fall fell fallen|feel felt felt|fight fought fought|find found found|fly flew flown|forget forgot forgotten|forgive forgave forgiven|freeze froze frozen
|get got got/gotten|give gave given|go went gone|grow grew grown|hang hung hung|have had had|hear heard heard|hide hid hidden|hit hit hit|hold held held|hurt hurt hurt
|keep kept kept|know knew known|lay laid laid|lead led led|leave left left|lend lent lent|let let let|lie lay lain|lose lost lost|make made made|mean meant meant|meet met met
|pay paid paid|put put put|quit quit quit|read read read|ride rode ridden|ring rang rung|rise rose risen|run ran run|say said said|see saw seen|sell sold sold|send sent sent
|set set set|shake shook shaken|shine shone shone|shoot shot shot|show showed shown|shut shut shut|sing sang sung|sink sank sunk|sit sat sat|sleep slept slept|speak spoke spoken
|spend spent spent|stand stood stood|steal stole stolen|swim swam swum|take took taken|teach taught taught|tear tore torn|tell told told|think thought thought|throw threw thrown
|understand understood understood|wake woke woken|wear wore worn|win won won|write wrote written|bend bent bent|bet bet bet|bleed bled bled|breed bred bred|burn burnt/burned burnt/burned
|burst burst burst|creep crept crept|deal dealt dealt|dig dug dug|dream dreamt/dreamed dreamt/dreamed|feed fed fed|flee fled fled|hang hung hung|lean leant/leaned leant/leaned
|learn learnt/learned learnt/learned|light lit lit|overcome overcame overcome|prove proved proven/proved|seek sought sought|shrink shrank shrunk|slide slid slid|spin spun spun
|split split split|spread spread spread|spring sprang sprung|stick stuck stuck|sting stung stung|strike struck struck|swear swore sworn|sweep swept swept|swing swung swung
|upset upset upset|withdraw withdrew withdrawn|undo undid undone|mistake mistook mistaken
|arise arose arisen|awake awoke awoken|bear bore borne|beat beat beaten|bind bound bound|bid bid bid|broadcast broadcast broadcast|cast cast cast|cling clung clung|dive dived/dove dived
|fling flung flung|forbid forbade forbidden|forecast forecast forecast|forsake forsook forsaken|foresee foresaw foreseen|grind ground ground|kneel knelt/kneeled knelt/kneeled|leap leapt/leaped leapt/leaped
|rid rid rid|saw sawed sawn/sawed|sew sewed sewn/sewed|shed shed shed|shear sheared shorn/sheared|slay slew slain|sling slung slung|slit slit slit|smell smelled/smelt smelled/smelt|sow sowed sown/sowed
|speed sped/speeded sped/speeded|spill spilled/spilt spilled/spilt|spit spat spat|spoil spoiled/spoilt spoiled/spoilt|stride strode stridden|string strung strung|strive strove striven|swell swelled swollen
|thrust thrust thrust|tread trod trodden|weave wove woven|weep wept wept|wind wound wound|wring wrung wrung|undergo underwent undergone|undertake undertook undertaken|uphold upheld upheld|withhold withheld withheld
|withstand withstood withstood|misunderstand misunderstood misunderstood|mislead misled misled|mislay mislaid mislaid|oversleep overslept overslept|overtake overtook overtaken|outdo outdid outdone
|lie lay lain|shrink shrank shrunk|stink stank stunk|sink sank sunk|slink slunk slunk|spring sprang sprung|wed wed/wedded wed/wedded|lose lost lost|fit fit/fitted fit/fitted
|behold beheld beheld|blend blent/blended blent/blended|bust bust/busted bust/busted|chide chided/chid chided/chidden|dwell dwelt/dwelled dwelt/dwelled|heave heaved/hove heaved/hove|hew hewed hewn/hewed|knit knit/knitted knit/knitted|mow mowed mown/mowed|plead pleaded/pled pleaded/pled|rend rent rent|shave shaved shaven/shaved|smite smote smitten|sneak sneaked/snuck sneaked/snuck|spell spelled/spelt spelled/spelt|strew strewed strewn/strewed|thrive thrived/throve thrived|unwind unwound unwound|wet wet/wetted wet/wetted`;
const TABLE = {};
const PREFIX = ["re", "over", "under", "out", "mis", "up", "with", "fore", "un"],
  NOPREFIX = ["relay"]; /* relay (truyền đạt) là động từ thường: relayed */
IRR.split("|").forEach((r) => {
  const p = r.trim().split(/\s+/);
  if (p.length === 3) TABLE[p[0]] = { past: p[1], pp: p[2] };
});
/* nhiều âm tiết nhưng nhấn ở âm cuối: gấp đôi phụ âm cuối (admit → admitted) */
const STRESS_END = ["admit", "commit", "control", "equip", "occur", "omit", "permit", "prefer", "refer", "regret", "submit", "transfer", "upset", "begin", "forget"];
const V = /[aeiouy]/;
const q = (w) => w.replace(/qu/g, "q"); /* "qu" tính là một phụ âm: quit → quitting, equip → equipped */
const CVC = /[^aeiou][aeiou][^aeiouwxy]$/;
const dbl = (w) => w.length > 2 && CVC.test(q(w)) && ((q(w).match(/[aeiou]+/g) || []).length === 1 || STRESS_END.indexOf(w) >= 0);
function ed(w) {
  if (/e$/.test(w)) return w + "d";
  if (/[^aeiou]y$/.test(w)) return w.slice(0, -1) + "ied";
  return (dbl(w) ? w + w.slice(-1) : w) + "ed";
}
function ing(w) {
  if (/ie$/.test(w)) return w.slice(0, -2) + "ying";
  if (/[^e]e$/.test(w) && !/(ee|oe|ye)$/.test(w)) return w.slice(0, -1) + "ing";
  return (dbl(w) ? w + w.slice(-1) : w) + "ing";
}
function third(w) {
  if (w === "be") return "is";
  if (w === "have") return "has";
  if (w === "do") return "does";
  if (w === "go") return "goes";
  if (/(s|x|z|ch|sh)$/.test(w)) return w + "es";
  if (/[^aeiou]y$/.test(w)) return w.slice(0, -1) + "ies";
  return w + "s";
}
/* {base, past, pp, ing, third, irr} hoặc null (không phải một động từ đơn) */
export function enVerbForms(word) {
  const w = String(word || "").toLowerCase().trim();
  if (!/^[a-z]{2,}$/.test(w) || !V.test(w)) return null;
  let r = TABLE[w];
  if (!r && NOPREFIX.indexOf(w) < 0) {
    const pf = PREFIX.find((p) => w.indexOf(p) === 0 && w.length - p.length >= 2 && TABLE[w.slice(p.length)]); /* overtake ← over + take, redo ← re + do */
    if (pf) r = { past: TABLE[w.slice(pf.length)].past.split("/").map((x) => pf + x).join("/"), pp: TABLE[w.slice(pf.length)].pp.split("/").map((x) => pf + x).join("/") };
  }
  return { base: w, past: r ? r.past : ed(w), pp: r ? r.pp : ed(w), ing: w === "be" ? "being" : ing(w), third: third(w), irr: !!r };
}
const el = (tag, cls, txt) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt != null) e.textContent = txt;
  return e;
};
/* hàng "Các dạng": các chip bấm để nghe (tiếng Anh: nguyên thể / quá khứ / phân từ II / V-ing; Nhật: ます ました ない て た たい; Hàn: 해요 과거 미래 합니다 -고 싶어요 -지 않아요); null nếu không phải động từ đơn */
const JA = ["masu", "mashita", "nai", "te", "ta", "tai"],
  KO = ["haeyo", "past", "future", "formal", "want", "neg"];
export function formsRow(e, t) {
  if (e.pos !== "verb") return null;
  let items, irr = false, extra = "";
  if (e.lang === "en") {
    const f = enVerbForms(e.w);
    if (!f) return null;
    items = [["g.base", f.base], ["g.past", f.past], ["g.pp", f.pp], ["g.ing", f.ing]];
    irr = f.irr;
    extra = t("g.third") + ": " + f.third;
  } else if (e.lang === "ja" || e.lang === "ko") {
    const f = e.lang === "ja" ? jaVerbForms(e.w, e.r) : koVerbForms(e.w);
    if (!f) return null;
    items = (e.lang === "ja" ? JA : KO).map((k) => ["g." + e.lang + "." + k, f[k]]).filter((x) => x[1]);
  } else return null;
  const box = el("div", "vc-forms"),
    h = el("div", "vc-forms-h", t("g.forms") + (irr ? " · " + t("g.irr") : "")),
    row = el("div", "vc-forms-r");
  items.forEach(([k, v]) => {
    const b = el("button", "vc-form");
    b.type = "button";
    b.append(el("small", "", t(k)), el("b", "", v));
    b.lang = e.lang;
    b.onclick = () => Speech.speak(v.split("/")[0], e.lang, { rate: 0.9 });
    row.appendChild(b);
  });
  box.append(h, row);
  if (extra) box.appendChild(el("div", "vc-forms-3", extra));
  return box;
}

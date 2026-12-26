/* Trạng thái của câu chuyện và hậu quả của từng lựa chọn (không chấm điểm, chỉ để cảnh sau phản ứng đúng). */
export const FRESH = { asked: [], spec: false, screen: [], tried: false, roles: {}, test: "", ship: "", later: false, month: "" };

export const QUESTIONS = [
  { id: "order", q: "Lúc nào cô cực nhất?", a: "Cô: “Ra chơi, cả đám chen nhau gọi món!”", need: "Đặt món trước" },
  { id: "out", q: "Món có hay hết không?", a: "Cô: “Bánh mì hết sớm, vẫn có bạn đứng đợi.”", need: "Báo hết món" },
  { id: "color", q: "Cô thích app màu gì?", a: "Cô: “Màu hồng nha, cho nó tươi!”" },
  { id: "pay", q: "Các bạn trả tiền ra sao?", a: "Cô: “Tiền lẻ, cô không nhớ ai trả rồi.”", need: "Ghi đã trả" },
];
export const NEEDS = QUESTIONS.filter((q) => q.need);
export const BUTTONS = { menu: "Thực đơn", order: "Đặt món", out: "Hết món", pay: "Đã trả tiền", game: "Trò chơi" };
export const known = (S) => NEEDS.filter((q) => S.asked.includes(q.id));
export const missing = (S) => NEEDS.filter((q) => !S.asked.includes(q.id));
export const palette = (S) => ["menu", ...known(S).map((q) => q.id), "game"];

/* cô bấm thử bản giấy */
export function screenIssues(S) {
  const sc = S.screen.filter((x) => palette(S).includes(x)), out = [];
  if (!sc.includes("menu")) out.push("Cô: “Món đâu? Cô kiếm hoài không ra.”");
  else if (sc[0] !== "menu") out.push("Cô: “Món nằm dưới, phải tìm mãi con ơi.”");
  for (const q of known(S)) if (!sc.includes(q.id)) out.push(`Cô: “Nút ${BUTTONS[q.id]} đâu con?”`);
  if (sc.includes("game")) out.push("Cô: “Nút Trò chơi để chi vậy con?”");
  return out;
}

export const ROLES = {
  dev: { name: "Lập trình viên", tag: ["Lập trình", "viên"], says: "Lập trình viên viết mã. Cần cẩn thận, thạo ngôn ngữ.", color: "#0e7c86" },
  eng: { name: "Kĩ sư phần mềm", tag: ["Kĩ sư", "phần mềm"], says: "Kĩ sư phân tích, thiết kế; hiểu lập trình.", color: "#6b3fc4" },
  pm: { name: "Quản trị dự án", tag: ["Quản trị", "dự án"], says: "Quản trị dự án: tầm nhìn, lập kế hoạch, điều phối.", color: "#b4520a" },
};
export const TASKS = [
  { id: "code", who: "dev", t: "Viết mã lệnh cho các nút", short: "Viết mã" },
  { id: "design", who: "eng", t: "Thiết kế dữ liệu đơn hàng", short: "Thiết kế dữ liệu" },
  { id: "plan", who: "pm", t: "Lên lịch, chia việc, nhắc hạn", short: "Lịch và hạn" },
];
export const assigned = (S) => TASKS.filter((t) => S.roles[t.id]).length;
export const wrongTasks = (S) => TASKS.filter((t) => S.roles[t.id] && S.roles[t.id] !== t.who);
export const rolesOk = (S) => assigned(S) === TASKS.length && !wrongTasks(S).length;
export const designOk = (S) => S.tried && !screenIssues(S).length;

/* chuyện gì xảy ra trong ngày đầu dùng; scene = cảnh cần tua về */
export function problems(S) {
  const out = [], no = (id) => !S.asked.includes(id);
  if (S.test !== "ok") out.push({ t: "Giờ ra chơi đông người, app sập.", scene: 3 });
  if (S.ship === "link") out.push({ t: "Cô không biết bấm, đơn nằm im.", scene: 4 });
  if (no("order")) out.push({ t: "Không đặt trước được, hàng vẫn dài.", scene: 0 });
  if (no("out")) out.push({ t: "Hết bánh mì mà không ai biết.", scene: 0 });
  if (no("pay")) out.push({ t: "Không ghi ai trả, cô thu nhầm tiền.", scene: 0 });
  if (!designOk(S) && !out.some((p) => p.scene === 0)) out.push({ t: "Nút xếp rối, cô bấm lộn hoài.", scene: 1 });
  if (!rolesOk(S)) out.push({ t: "Trễ hạn, app ra mắt muộn.", scene: 2 });
  return out;
}

const st = (done, ok) => (!done ? "none" : ok ? "ok" : "warn");
/* bảy công đoạn: trạng thái, lời kể, cảnh để tua về */
export function steps(S) {
  const all = !missing(S).length, lack = missing(S).map((q) => q.need.toLowerCase()).join(", ");
  const n = assigned(S), shipped = S.ship === "guide", row = (name, scene, state, t) => ({ name, scene, state, t });
  const ask = all ? "Em hỏi đúng ba chỗ cô cần." : S.asked.length ? `Chưa hỏi: ${lack}.` : "Em chưa hỏi cô câu nào.";
  const spec = !S.spec ? "Chưa viết tài liệu yêu cầu." : all ? "Tài liệu yêu cầu đủ ba việc." : "Tài liệu yêu cầu còn ô trống.";
  const draw = designOk(S) ? "Cô bấm bản giấy là hiểu." : S.tried ? "Cô bấm bản giấy còn vướng." : "Chưa đưa cô bấm thử bản giấy.";
  const code = rolesOk(S) ? "Đúng người đúng việc, kịp hạn." : n === TASKS.length ? "Giao nhầm người nên trễ hạn." : "Chưa chia xong việc.";
  const test = { ok: "Bắt được lỗi chia cho 0 và đã sửa.", skip: "Bỏ thử: giờ ra chơi app sập.", bug: "Thấy lỗi mà chưa sửa." }[S.test] || "Chưa thử app.";
  const ship = shipped ? "Cài, nhập món, chỉ cô dùng." : S.ship ? "Chỉ gửi link, cô lúng túng." : "Chưa giao app cho cô.";
  const keep = S.month === "fix" ? "Thêm món mới, mở một vòng nữa." : S.month ? "Không sửa nữa, app bị bỏ dần." : "Chưa tới chuyện một tháng sau.";
  return [
    row("Khảo sát", 0, st(S.asked.length, all), ask),
    row("Phân tích", 0, st(S.spec, all), spec),
    row("Thiết kế", 1, st(S.screen.length, designOk(S)), draw),
    row("Lập trình", 2, st(n === TASKS.length, rolesOk(S)), code),
    row("Kiểm thử", 3, st(S.test, S.test === "ok"), test),
    row("Chuyển giao", 4, st(S.ship, shipped), ship),
    row("Bảo trì", 4, st(S.month, S.month === "fix"), keep),
  ];
}

/* thẻ vai: gợi ý vui theo việc em làm kĩ trong truyện */
export function suggest(S) {
  const why = {
    eng: [!missing(S).length && "hỏi cô cho kĩ", designOk(S) && "vẽ màn hình cô bấm là hiểu"].filter(Boolean),
    dev: [S.test === "ok" && "chịu chạy thử, săn lỗi", S.roles.code === "dev" && "biết việc viết mã giao cho ai"].filter(Boolean),
    pm: [rolesOk(S) && "chia việc đúng người", S.ship === "guide" && "chỉ cô dùng tới nơi", S.month === "fix" && "không bỏ app giữa chừng"].filter(Boolean),
  };
  const rank = { dev: why.dev.length + (S.test === "ok" ? 0.5 : 0), eng: why.eng.length + 0.2, pm: why.pm.length * 0.8 };
  const id = ["eng", "dev", "pm"].sort((a, b) => rank[b] - rank[a])[0];
  if (!why[id].length) return { id: "", name: "Tân binh của đội", why: "Đi thêm vài cảnh để xem em hợp vai nào.", color: "#2456a6", traits: ["Tò mò, chịu thử"] };
  const traits = {
    dev: ["Cẩn thận, tỉ mỉ", "Thạo ngôn ngữ lập trình"], eng: ["Phân tích, thiết kế", "Hiểu lập trình"], pm: ["Có tầm nhìn", "Lập kế hoạch, điều phối"],
  };
  return { id, name: ROLES[id].name, why: `Vì em ${why[id].slice(0, 2).join(" và ")}.`, color: ROLES[id].color, traits: traits[id] };
}

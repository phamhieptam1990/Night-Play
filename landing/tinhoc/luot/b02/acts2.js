/* Cảnh 3: một ngày ngoài phố, bốn lĩnh vực. Cảnh 4: vặn lùi năm, máy mất dần: bốn mốc. */
import { SPOTS, TOWN_BOX } from "../core/home-town.js";
import { ERA_BOX } from "../core/home-era.js";
import { sfx } from "../core/sound.js";

export const FIELDS = {
  bank: { time: "Sáng", spot: "Ngân hàng", field: "Quản lí", line: "Sổ ngân hàng: tin học giúp quản lí." },
  robot: { time: "Trưa", spot: "Kho hàng", field: "Tự động hoá", line: "Robot bốc hàng: tự động hoá." },
  storm: { time: "Chiều", spot: "Đài bão", field: "Khoa học, kĩ thuật", line: "Dự báo bão: giải bài toán khoa học, kĩ thuật." },
  school: { time: "Tối", spot: "Lớp online", field: "Cách làm việc", line: "Học, mua online: đổi cách làm việc, giao tiếp." },
};
export const dayAct = ({ home, town }) => {
  let last = "";
  return {
    title: "Một ngày, bốn lĩnh vực",
    reset(S) { S.lit = []; last = ""; },
    render(api) {
      const S = api.S, all = S.lit.length === 4;
      home.show("town", TOWN_BOX, { yaw: 0.04, pitch: 0.6, lift: 0.34 });
      town.set(S.lit);
      home.pins(Object.entries(FIELDS).map(([id, f]) => {
        const lit = S.lit.includes(id), [x, , z] = SPOTS[id];
        return { k: "t-" + id, at: [x, -0.1, z + 0.75], state: lit ? "on" : "ask", text: lit ? "✓ " + f.field : `${f.time}: ${f.spot}`,
          aria: lit ? `${f.spot}: ${f.field}` : `${f.time}: ghé ${f.spot}`,
          tap: () => { last = id; if (!S.lit.includes(id)) S.lit.push(id); sfx.win(); api.render(); } };
      }));
      api.say(all && !last ? "Tin học có mặt cả ngày." : last ? FIELDS[last].line : "Lướt một ngày: chạm từng nơi.");
      api.bar(all ? "Bốn lĩnh vực đều sáng đèn." : `Đã sáng ${S.lit.length}/4 nơi.`, all ? [{ k: "back", label: "Đi lại từ sáng", tone: "back", fn: api.rewind }] : []);
      if (all) api.finish();
    },
  };
};

export const MILES = [
  { y: "1957", t: "FORTRAN", x: "1957, FORTRAN: ngôn ngữ bậc cao đầu tiên dùng rộng. Sau có COBOL, C, Pascal, Python." },
  { y: "1964", t: "OS/360", x: "1964, OS/360: đưa ra hầu hết nguyên lí của hệ điều hành hiện đại." },
  { y: "1983", t: "TCP/IP", x: "1983, TCP/IP: cách các máy trao đổi dữ liệu trên Internet." },
  { y: "1989–91", t: "Web", x: "Web: đề xuất 1989, chạy 1990–1991. Dùng Internet dễ hẳn." },
];
/* lùi một nấc thì mất mốc nào (chỉ số trong MILES) */
const LOST = [null, 3, 2, 1, 0];
export const timeAct = ({ home, era }) => ({
  title: "Vặn đồng hồ lùi năm",
  reset(S) { S.era = 0; S.far = 0; },
  render(api) {
    const S = api.S, lost = LOST[S.era];
    home.show("era", ERA_BOX, { yaw: 0.08, pitch: 0.14 });
    era.set(S.era);
    home.pins([]);
    api.say(S.era === 0 ? "Vặn lùi năm, xem máy mất gì." : MILES[lost].x);
    const move = (d) => () => { S.era = Math.max(0, Math.min(4, S.era + d)); S.far = Math.max(S.far, S.era); sfx.swoosh(); api.render(); };
    api.bar(S.era === 0 ? `Đã mở ${S.far}/4 mốc.` : `Đã lùi qua mốc ${MILES[lost].y} (${MILES[lost].t}).`, [
      { k: "older", label: "◀ Lùi năm", tone: "main", off: S.era === 4, fn: move(1) },
      { k: "newer", label: "Tiến năm ▶", off: S.era === 0, fn: move(-1) },
    ]);
    if (S.far === 4) api.finish();
  },
});

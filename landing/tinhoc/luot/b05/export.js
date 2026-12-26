/* Ảnh, clip, link thách của căn phòng (khung chung ở core/share.js). */
import { openShare as share } from "../core/share.js";

export function openShare(kind, info) {
  const st = info.ctx.stage;
  const ok = share(kind, {
    ...info, stage: st, sky: ["#0c1236", "#1b2460", "#35316e"], ink: "#dfe5ff", footer: "Căn nhà mất điện · Tin học 10", file: "phong-cua-to",
    lines: [{ text: "Phòng của tớ", color: "#fff", size: 96, y: 190 }, { text: "Đèn sáng khi", color: info.color, size: 56, weight: 800, y: 285 },
      { text: info.formula, color: "#fff", size: 62, y: 372 }],
    alt: "Ảnh dọc căn phòng của em, đèn sáng khi " + info.formula, notReady: "Nối kín mạch tới đèn đã",
    dareTitle: "Đố bạn bật đèn",
    dareText: "Bạn mở link sẽ không thấy dây em nối: phải bấm thử rồi tự nối lại. Link chỉ chứa mạch và màu đèn.",
    portrait: () => { const s = info.ctx.shot(); st.frame(s.box, true, 0, s.zoom, s.view); },
    restore: () => info.ctx.reframe(),
  });
  if (!ok) info.ctx.say("Nối kín mạch tới đèn đã nha.");
}

/* Gửi bạn: clip hoặc ảnh 9:16 căn phòng tự chạy theo hai luật em đặt. */
import { openShare } from "../core/share.js";
import { ROOM_BOX } from "../core/home-room.js";
import { WHEN, DO, cap1 } from "./acts3.js";

const text = ([w, d]) => `Nếu ${WHEN[w][1]} thì ${DO[d][1]}`;
function info(stage, home, S, play, extra) {
  return {
    ready: true, stage, footer: "Tin học 10 · Nhà thông minh của em", ink: "#14243f", halo: "rgba(255,255,255,.95)", sky: ["#bfe8ff", "#eef9ff", "#ffe9c2"],
    link: location.origin + location.pathname, alt: "Căn phòng thông minh của em",
    lines: [{ text: "NHÀ CỦA EM", color: "#14243f", size: 90, y: 190 }, ...S.rules.map((r, i) => ({ text: text(r), color: "#174a9c", size: 50, y: 300 + i * 74 }))],
    /* dựng khổ dọc: máy quay nhìn thẳng vào phòng, chừa chỗ chữ phía trên */
    portrait() {
      const { clientWidth: w, clientHeight: h } = stage.renderer.domElement;
      stage.focus({ x: 0, y: h * 0.26, w, h: h * 0.64 });
      stage.frame(ROOM_BOX, true, 0, 1, { yaw: 0.14, pitch: 0.36 });
    },
    restore() { home.frame(true); },
    ...extra,
  };
}
export function sharePhoto(stage, home, S) {
  openShare("photo", info(stage, home, S, null, { file: "nha-thong-minh" }));
}
export function shareClip(stage, home, S, play) {
  const events = [...new Set(S.rules.map(([w]) => WHEN[w][0]))];
  openShare("clip", info(stage, home, S, play, { file: "nha-tu-chay", demo(step) { play(S, events[Math.floor(Math.max(0, step) / 3) % events.length]); } }));
}

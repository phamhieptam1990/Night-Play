import { createLesson } from "../core/lesson.js";
import { LOI, BOME } from "./loi.js";
import { ITEMS } from "../core/items.js";
import { s1 } from "./canh-hop.js";
import { s2, s4 } from "./canh-nhan.js";
import { s3, s5 } from "./canh-khoa.js";

createLesson({
  n: 14, topic: 4, title: "Bí mật của em. Tin học lớp 1", loi: LOI, bome: BOME, start: "play", scenes: [s1, s2, s3, s4, s5],
  prize() { const g = ITEMS[14](); g.scale.setScalar(1.4); g.position.y = 0.04; return g; },
});

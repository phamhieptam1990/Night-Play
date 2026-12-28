import { createLesson } from "../core/lesson.js";
import { LOI, BOME } from "./loi.js";
import { ITEMS } from "../core/items.js";
import { s1, s2, s3 } from "./canh-sua.js";
import { s4 } from "./canh-vong.js";
import { s5 } from "./canh-giau.js";

createLesson({
  n: 13, topic: 3, title: "Bắt bọ. Tin học lớp 1", loi: LOI, bome: BOME, start: "play", scenes: [s1, s2, s3, s4, s5],
  prize() { const g = ITEMS[13](); g.scale.setScalar(1.3); g.position.y = 0.06; return g; },
});

import { createLesson } from "../core/lesson.js";
import { LOI, BOME } from "./loi.js";
import { ITEMS } from "../core/items.js";
import { s1, s2 } from "./canh-ve.js";
import { s3, s4 } from "./canh-sua.js";
import { s5 } from "./canh-tranh.js";

createLesson({
  n: 8, topic: 2, title: "Họa sĩ nhí. Tin học lớp 1", loi: LOI, bome: BOME, start: "play", scenes: [s1, s2, s3, s4, s5],
  prize() { const g = ITEMS[8](); g.scale.setScalar(1.9); g.position.y = 0.06; return g; },
});

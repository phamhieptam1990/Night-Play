import { createLesson } from "../core/lesson.js";
import { LOI, BOME } from "./loi.js";
import { ITEMS } from "../core/items.js";
import { s1 } from "./canh-qua.js";
import { s2, s3 } from "./canh-ke.js";
import { s4, s5 } from "./canh-tin.js";

createLesson({
  n: 15, topic: 4, title: "Dừng lại, gọi người lớn. Tin học lớp 1", loi: LOI, bome: BOME, start: "play", scenes: [s1, s2, s3, s4, s5],
  prize() { const g = ITEMS[15](); g.scale.setScalar(1.4); g.position.y = 0.04; return g; },
});

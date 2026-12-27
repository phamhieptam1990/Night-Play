import { createLesson } from "../core/lesson.js";
import { LOI, BOME } from "./loi.js";
import { ITEMS } from "../core/items.js";
import { s1, s2 } from "./canh-chu.js";
import { s3, s4 } from "./canh-phim.js";
import { s5 } from "./canh-hat.js";

createLesson({
  n: 7, topic: 2, title: "Bàn phím biết hát. Tin học lớp 1", loi: LOI, bome: BOME, start: "play", scenes: [s1, s2, s3, s4, s5],
  prize() { const g = ITEMS[7](); g.scale.setScalar(1.4); g.position.y = 0.06; return g; },
});

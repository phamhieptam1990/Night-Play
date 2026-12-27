import { createLesson } from "../core/lesson.js";
import { LOI, BOME } from "./loi.js";
import { ITEMS } from "../core/items.js";
import { s1, s2 } from "./canh-rang.js";
import { s3 } from "./canh-mua.js";
import { s4, s5 } from "./canh-sang.js";

createLesson({
  n: 9, topic: 3, title: "Từng bước một. Tin học lớp 1", loi: LOI, bome: BOME, start: "play", scenes: [s1, s2, s3, s4, s5],
  prize() { const g = ITEMS[9](); g.scale.setScalar(1.3); g.position.y = 0.06; return g; },
});

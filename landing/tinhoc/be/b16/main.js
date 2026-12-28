import { createLesson } from "../core/lesson.js";
import { LOI, BOME } from "./loi.js";
import { ITEMS } from "../core/items.js";
import { s1, s2 } from "./canh-ban.js";
import { s3, s4 } from "./canh-gio.js";
import { s5 } from "./canh-tiec.js";
import { printCopy } from "./giay.js";

printCopy();
createLesson({
  n: 16, topic: 4, title: "Bạn tốt và giờ chơi. Tin học lớp 1", loi: LOI, bome: BOME, start: "play", scenes: [s1, s2, s3, s4, s5],
  prize() { const g = ITEMS[16](); g.scale.setScalar(1.4); g.position.y = 0.04; return g; },
});

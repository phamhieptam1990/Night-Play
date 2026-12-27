import { createLesson } from "../core/lesson.js";
import { laptop, CASE } from "../core/models-pc.js";
import { smile } from "../core/draw2d.js";
import { LOI, BOME } from "./loi.js";
import { s1, s2 } from "./canh-nut.js";
import { s3 } from "./canh-ve.js";
import { s4 } from "./canh-pin.js";
import { s5 } from "./canh-buoi.js";

createLesson({
  n: 3, topic: 1, title: "Bật và tắt đúng cách. Tin học lớp 1", loi: LOI, bome: BOME, start: "play", scenes: [s1, s2, s3, s4, s5],
  prize() { const t = laptop(CASE.green); t.userData.show(smile); t.position.y = 0.06; return t; },
});

import { createLesson } from "../core/lesson.js";
import { desktop, CASE } from "../core/models-pc.js";
import { smile } from "../core/draw2d.js";
import { LOI, BOME } from "./loi.js";
import { s1 } from "./canh-tron.js";
import { s2, s5 } from "./canh-ghep.js";
import { s3, s4 } from "./canh-thu.js";

createLesson({
  n: 2, topic: 1, title: "Máy tính có những gì? Tin học lớp 1", loi: LOI, bome: BOME, start: "play", scenes: [s1, s2, s3, s4, s5],
  prize() { const d = desktop(CASE.blue); d.userData.show(smile); d.userData.power(true); d.scale.setScalar(0.95); d.position.y = 0.06; return d; },
});

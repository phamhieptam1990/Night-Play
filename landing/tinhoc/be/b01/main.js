import { createLesson } from "../core/lesson.js";
import { tablet } from "../core/models-pc.js";
import { smile } from "../core/draw2d.js";
import { LOI, BOME } from "./loi.js";
import { s1, s2 } from "./canh-may.js";
import { s3 } from "./canh-thuc.js";
import { s4, s5 } from "./canh-viec.js";

createLesson({
  n: 1, topic: 1, title: "Đồ nào là máy tính? Tin học lớp 1", loi: LOI, bome: BOME, start: "call", scenes: [s1, s2, s3, s4, s5],
  prize() { const t = tablet(); t.userData.show(smile); t.position.y = 0.06; return t; },
});

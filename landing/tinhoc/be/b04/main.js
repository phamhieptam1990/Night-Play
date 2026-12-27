import { createLesson } from "../core/lesson.js";
import { group } from "../core/world.js";
import { chair, deskLamp } from "../core/models-more.js";
import { LOI, BOME } from "./loi.js";
import { s1 } from "./canh-ngoi.js";
import { s2, s3 } from "./canh-mat.js";
import { s4 } from "./canh-nghi.js";
import { s5 } from "./canh-goc.js";

createLesson({
  n: 4, topic: 1, title: "Ngồi khỏe, mắt sáng. Tin học lớp 1", loi: LOI, bome: BOME, start: "play", scenes: [s1, s2, s3, s4, s5],
  prize() {
    const c = chair(), l = deskLamp();
    c.position.x = -0.45; l.position.x = 0.5;
    l.userData.light(true);
    const g = group(c, l);
    g.position.y = 0.06;
    return g;
  },
});

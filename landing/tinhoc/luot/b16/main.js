/* Bài 16: tưới đi, robot. Bảy cảnh: từ công tắc 0/1 tới Python. */
import { createIoApp } from "../core/garden-io-app.js";
import { LEVELS } from "./levels.js";
import { switchScene, speakScene } from "./sc-machine.js";
import { interpScene } from "./sc-interp.js";
import { mathScene, errorScene, commentScene, helloScene } from "./sc-python.js";
import { lessonBook } from "./so/index.js";
import { openText } from "./sotay.js";

createIoApp({
  id: "b16", levels: LEVELS, make: [switchScene, speakScene, interpScene, mathScene, errorScene, commentScene, helloScene],
  pageOf: ["levels", "levels", "trans", "print", "syntax", "comment", "python"], lessonBook, openText,
  dare: "chao", dareIntro: "Soạn bài chào cho robot rồi bấm chạy!",
});

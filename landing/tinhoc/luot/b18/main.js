/* Bài 18: quầy hỏi đáp của robot. Bảy cảnh; mã hiện ra chạy bằng py.js, vật trong cảnh làm đúng theo vết chạy. */
import { createIoApp } from "../core/garden-io-app.js";
import { LEVELS } from "./levels.js";
import { nameScene, sumScene, deskScene } from "./sc-ask.js";
import { intScene, valueScene } from "./sc-int.js";
import { typeScene, printScene } from "./sc-show.js";
import { lessonBook } from "./so/index.js";
import { openText } from "./sotay.js";

createIoApp({
  id: "b18", levels: LEVELS, make: [nameScene, sumScene, intScene, valueScene, typeScene, printScene, deskScene],
  pageOf: ["input", "text", "cast", "error", "types", "print", "input"], lessonBook, openText,
  dare: "hoi", dareIntro: "Robot muốn hỏi bạn hai câu. Bấm chạy!",
});

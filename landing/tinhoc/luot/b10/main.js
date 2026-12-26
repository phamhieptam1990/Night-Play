/* Bài 10: khai thác tài nguyên trên Internet. Khung chạy chung: ../core/factory.js */
import { runFactory } from "../core/factory.js";
import { play, hush, audioState } from "../core/phone-audio.js";
import { STEP, bay, light } from "./world.js";
import { stTranslate, stLimit } from "./st1.js";
import { stName, stPage, stNoDns } from "./st2.js";
import { stLibrary } from "./st3.js";
import { setupShare } from "./share.js";
import { PRINT } from "./sotay.js";
import { newBook } from "./so/index.js";

runFactory({
  key: "b10", step: STEP, bay, light, snd: play, hush, audio: audioState, share: setupShare, book: newBook, print: PRINT,
  makers: [stTranslate, stLimit, stName, stPage, stNoDns, stLibrary],
  titles: ["Dịch đi, dịch ngược", "Dán quá dài", "Gõ tên, hỏi số", "Có số mới xin trang", "Tắt DNS", "Tủ học liệu"],
  pageIds: ["trans", "trans", "dns", "page", "dns", "open"],
});

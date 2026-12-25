/* Bài 11: ứng xử trên mạng và bản quyền. Khung chạy chung: ../core/factory.js */
import { runFactory } from "../core/factory.js";
import { play, hush, audioState } from "../core/phone-audio.js";
import { STEP, bay, light } from "./world.js";
import { station1, station2, station3 } from "./st1.js";
import { station4, station5, station6 } from "./st2.js";
import { setupShare } from "./share.js";
import { PRINT } from "./sotay.js";
import { newBook } from "./so/index.js";

runFactory({
  key: "b11", step: STEP, bay, light, snd: play, hush, audio: audioState, share: setupShare, book: newBook, print: PRINT,
  makers: [station1, station2, station3, station4, station5, station6],
  titles: ["Tin giật gân", "Luật và đạo đức", "Con dấu tên", "Bản sao đi đâu", "Một mã hai máy", "Xin phép Vy"],
  pageIds: ["news", "law", "person", "money", "use", "use"],
});

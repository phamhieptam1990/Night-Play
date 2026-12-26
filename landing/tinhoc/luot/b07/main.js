/* Bài 7: thực hành với thiết bị số. Khung chạy chung: ../core/factory.js */
import { runFactory } from "../core/factory.js";
import { play, hush, audioState } from "../core/phone-audio.js";
import { STEP, bay, light } from "./world.js";
import { station1, station2 } from "./st1.js";
import { station3, station4 } from "./st2.js";
import { station5, station6 } from "./st3.js";
import { setupShare } from "./share.js";
import { PRINT } from "./sotay.js";
import { newBook } from "./so/index.js";

runFactory({
  key: "b07", step: STEP, bay, light, snd: play, hush, audio: audioState, share: setupShare, book: newBook, print: PRINT,
  makers: [station1, station2, station3, station4, station5, station6],
  titles: ["Lắp máy", "Bật máy", "Chụp mèo", "Đi tìm ảnh", "Lên mây", "Màn hình của tớ"],
  pageIds: ["parts", "os", "apps", "tree", "backup", "apps"],
});

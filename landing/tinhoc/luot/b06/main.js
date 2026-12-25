/* Bài 6: xưởng ảnh. Khung chạy chung: ../core/factory.js */
import { runFactory } from "../core/factory.js";
import { play, hush, audioState } from "./audio.js";
import { STEP, bay, light } from "./world.js";
import { station1 } from "./st1.js";
import { station2 } from "./st2.js";
import { station3 } from "./st3.js";
import { station4 } from "./st4.js";
import { station5 } from "./st5.js";
import { station6 } from "./st6.js";
import { station7 } from "./st7.js";
import { setupShare } from "./share.js";
import { PRINT } from "./sotay.js";
import { newBook } from "./so/index.js";

runFactory({
  key: "b06", step: STEP, bay, light, snd: play, hush, audio: audioState, share: setupShare, book: newBook, print: PRINT,
  makers: [station1, station2, station3, station4, station5, station6, station7],
  titles: ["Kính lúp", "Ba vòi màu", "Độ sâu màu", "Cân độ phân giải", "Cọc đo sóng", "Máy ép ảnh", "Sticker"],
  /* cảnh đang đứng -> trang sổ */
  pageIds: ["pixel", "rgb", "depth", "pixel", "sample", "zip", "format"],
});

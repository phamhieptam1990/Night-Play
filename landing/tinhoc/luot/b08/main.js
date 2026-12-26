/* Bài 8: mạng máy tính. Khung chạy chung: ../core/factory.js; bản đồ mạng: ../core/net-*.js */
import { runFactory } from "../core/factory.js";
import { play, hush, audioState } from "../core/phone-audio.js";
import { STEP, bay, light } from "./world.js";
import { stShare, stLan, stWan } from "./st1.js";
import { stCut, stCloud } from "./st2.js";
import { stIot, stHome } from "./st3.js";
import { setupShare } from "./share.js";
import { PRINT } from "./sotay.js";
import { newBook } from "./so/index.js";

runFactory({
  key: "b08", step: STEP, bay, light, snd: play, hush, audio: audioState, share: setupShare, book: newBook, print: PRINT,
  makers: [stShare, stLan, stWan, stCut, stCloud, stIot, stHome],
  titles: ["Chung một máy in", "Trong nhà: LAN", "Gửi đi xa", "Cắt một router", "Thuê trên mây", "Vườn tự báo tin", "Mạng nhà em"],
  pageIds: ["mang", "lan", "net", "net", "cloud", "iot", "mang"],
});

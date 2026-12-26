/* Danh sách các bộ đồ vật theo tên cảnh. */
import { phish } from "./phish.js";
import { worm } from "./worm.js";
import { trojan } from "./trojan.js";
import { virus } from "./virus.js";
import { wifi } from "./wifi.js";
import { stranger } from "./stranger.js";
import { bully } from "./bully.js";
import { shield, mal } from "./shield.js";

export const SETS = { phish, worm, trojan, virus, wifi, stranger, bully, shield, mal };

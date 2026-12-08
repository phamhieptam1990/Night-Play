/* Các hàng cài đặt trong menu ⋯ của khung gọi AI: cỡ chữ, kiểu giọng + giọng nói (cùng một popup), tự gửi khi dừng nói. rp-chat.js chỉ nhúng danh sách này. */
import { row as fontRow } from "./rp-fontsize.js";
import { row as modeRow } from "./rp-voice-mode.js";
import { row as autoRow } from "./rp-autosend.js";
export const settingsRows = (t, lang) => [{ node: fontRow(t) }, { node: modeRow(t, lang) }, { node: autoRow(t) }];

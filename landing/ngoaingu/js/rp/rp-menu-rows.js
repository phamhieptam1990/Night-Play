/* Các hàng cài đặt trong menu ⋯ của khung gọi AI: cỡ chữ, giọng nói, tự gửi khi dừng nói. rp-chat.js chỉ nhúng danh sách này. */
import { row as fontRow } from "./rp-fontsize.js";
import { row as voiceRow } from "./rp-voice-pick.js";
import { row as autoRow } from "./rp-autosend.js";
export const settingsRows = (t) => [{ node: fontRow(t) }, { node: voiceRow(t) }, { node: autoRow(t) }];

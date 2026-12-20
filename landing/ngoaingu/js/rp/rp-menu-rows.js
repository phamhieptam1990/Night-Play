/* Các hàng cài đặt trong menu ⋯ của khung gọi AI: cỡ chữ, kiểu giọng + giọng nói (cùng một popup), tự gửi khi dừng nói. rp-chat.js chỉ nhúng danh sách này. */
import { row as fontRow } from "./rp-fontsize.js";
import { row as modeRow } from "./rp-voice-mode.js";
import { row as autoRow } from "./rp-autosend.js";
import { row as viRow } from "./rp-vi-row.js";
import { row as sttRow } from "./rp-stt-mode.js";
export const settingsRows = (t, lang, onLocked, ui) => [{ node: fontRow(t) }, { node: modeRow(t, lang) }, { node: sttRow(t, onLocked) }, { node: autoRow(t) }, { node: viRow(t, ui, lang) }].filter((r) => r.node);   // hàng "Dịch tiếng Việt" chỉ có ở giao diện Việt

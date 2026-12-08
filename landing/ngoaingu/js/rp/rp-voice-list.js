/* Danh sách giọng đã duyệt (Kokoro/VieNeu/MeloTTS) + slug tên tệp audio nghe thử (assets/voice/<lang>/<slug>.m4a, sinh bởi scripts/ngoaingu/gen-voice-samples.mjs). */
/* [id gửi lên máy chủ, tên hiện ra, giới ("f" nữ | "m" nam), vùng giọng] */
export const EN_VOICES = [
  ["af_heart", "Heart", "f", "US"], ["af_bella", "Bella", "f", "US"], ["af_sarah", "Sarah", "f", "US"], ["bf_alice", "Alice", "f", "UK"],
  ["am_adam", "Adam", "m", "US"], ["am_fenrir", "Fenrir", "m", "US"], ["am_liam", "Liam", "m", "US"],
];
export const VI_VOICES = [
  ["Trúc Ly", "Trúc Ly", "f"], ["Mỹ Duyên", "Mỹ Duyên", "f"], ["Thùy Dung", "Thùy Dung", "f"], ["Kim Thanh", "Kim Thanh", "f"], ["Thục Đoan", "Thục Đoan", "f"],
  ["Hải Đăng", "Hải Đăng", "m"], ["Quốc Tuấn", "Quốc Tuấn", "m"], ["Thái Sơn", "Thái Sơn", "m"],
];
export const JA_VOICES = [["jf_alpha", "Alpha", "f"], ["jf_gongitsune", "Gongitsune", "f"], ["jf_nezumi", "Nezumi", "f"], ["jf_tebukuro", "Tebukuro", "f"], ["jm_kumo", "Kumo", "m"]];   // Kokoro tiếng Nhật
export const KO_VOICES = [["KR", "Melo", "f"]];   // MeloTTS tiếng Hàn: một giọng
/* "Trúc Ly" → "truc-ly" */
export const slug = (id) => String(id).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const LIST = (lang) => (lang === "vi" ? VI_VOICES : lang === "ja" ? JA_VOICES : lang === "ko" ? KO_VOICES : EN_VOICES);

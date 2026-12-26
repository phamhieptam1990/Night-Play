// Bảng diễn viên: loài nào được vào cảnh, mô hình thay thế, tư thế hoá thạch trong đá.
// LIVE: dùng mô hình sống khác mô hình thẻ (doi-qua-hang chỉ có bản quét hộp sọ → dơi ăn quả loài gần).
export const LIVE = { 'doi-qua-hang': 'song-bat1' };
// có mô hình nhưng không dùng: ve-sau-17 (mô hình con trưởng thành nhìn lỗi trong phim, loài này ở đất là ấu trùng) → dùng ảnh thật
// ca-hang-nam: mô hình đang có là cá da trơn (Satan eurystomus), khác bộ với cá hang Typhlichthys → sai loài, dùng ảnh thật
// vuon-khong-lo: mô hình bóng như nhựa, đứng như người → dùng ảnh thật răng/hàm hoá thạch hoặc hình phục dựng có ghi công
export const PHOTO_ONLY = new Set(['ve-sau-17', 'ca-hang-nam', 'vuon-khong-lo',
  'lung-lon']);   // lửng lợn: mô hình loài gần trông y hệt lửng châu Âu, dùng ảnh thật đúng loài
// thứ tự ưu tiên chủ thể khi nhiều loài cùng tầm
export const ORDER = {
  'kien-cat-la': 1, 'lung-chau-au': 0.5, 'chuot-dong': 2.5, 'lung-lon': 3, 'doi-qua-hang': 0,
  'voi-ma-mut': 0, 'ho-rang-kiem': 1, 'khung-long-bao-chua': 0, 'tam-giac-ba-sung': 1, 'khung-long-lung-kiem': 0, archaeopteryx: 1, 'bo-ba-thuy': 0
};
// yaw = quay để thấy mặt bên; size = cạnh dài nhất (đơn vị cảnh); tint = màu đá thấm vào xương; era = cảnh "Dựng lại" mở ra
export const FOSSIL = {
  'voi-ma-mut': { yaw: 0.12, size: 5.4, tint: 0xd8c6a4, era: 'ice' },
  'ho-rang-kiem': { yaw: Math.PI / 2 - 0.15, size: 2.6, tint: 0xdcc8a4, era: 'ice' },
  'khung-long-bao-chua': { yaw: 0.1, size: 6.2, tint: 0xc9aa7c, bone: true, era: 'cret' },
  'tam-giac-ba-sung': { yaw: 0.1, size: 5, tint: 0xf4e4c8, gain: 2, era: 'cret' },
  'khung-long-lung-kiem': { yaw: 0.08, size: 5.4, tint: 0xf4dcae, era: null },
  archaeopteryx: { yaw: 0, size: 2.6, tint: 0xa8967a, era: null },
  'bo-ba-thuy': { yaw: 0.9, size: 1.4, tint: 0xd8c4a4, era: 'sea' }
};
// Mô hình mà CẢNH thật sự dùng cho loài (để thẻ loài ghi đúng): { main, era } là khoá trong kho mô hình; null = không xuất hiện.
export function sceneModels(sp) {
  const id = sp.model ? sp.model.replace(/\.glb$/, '') : null, F = FOSSIL[sp.id];
  // ca-ham-sat, tiktaalik: không nằm trong đá ở cảnh chung nhưng phim có bản "Dựng lại"
  const recon = { 'ca-ham-sat': 'song-dunk', tiktaalik: 'tiktaalik' }[sp.id];
  const main = recon || (!id || PHOTO_ONLY.has(sp.id) || (sp.fossil && !F) ? null : LIVE[sp.id] || id);
  const live = { ice: { 'voi-ma-mut': 'song-mammoth', 'ho-rang-kiem': 'song-smilodon' }, cret: { 'khung-long-bao-chua': 'song-rex', 'tam-giac-ba-sung': 'song-trice' } };
  return { main, era: live[F?.era]?.[sp.id] || null };
}
// nhịp vỗ cánh chậm lại (clip gốc ~7 nhịp/giây, ở 60 khung/giây nhìn thành rung)
export const FLAP_SPEED = { 'yen-hang': 0.36, 'doi-nep-mui': 0.6, 'doi-canh-dai': 0.6, 'doi-duoi-tu-do': 0.6, 'doi-stoliczka': 0.6 };
// con bơi có mô hình không clip: uốn thân dạng sóng (amp = phần chiều dài ở chót đuôi, hz = nhịp/giây, waves = số bước sóng trên thân)
export const SWIM_WAVE = {
  'kyong-mu-texas': { amp: 0.075, hz: 0.7, waves: 0.85 }, olm: { amp: 0.09, hz: 0.6, waves: 1.1 }, tiktaalik: { amp: 0.045, hz: 0.45, waves: 0.7 }
};

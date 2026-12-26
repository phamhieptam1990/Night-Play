// Chỉ hạ độ nét khi máy thật sự chậm liên tục: lấy trung vị từng cửa sổ khung (khung khựng lẻ tẻ không kéo số lên).

export function makeChinhNet(ha, { khoiDong = 45, cuaSo = 60, nguong = 24, lien = 3 } = {}) {
  let bo = khoiDong, cham = 0, mau = [];
  return (ms) => {
    if (bo > 0) { bo--; return; }
    if (ms > 120) return;   // vừa quay lại tab, dọn bộ nhớ, việc khác chen ngang
    mau.push(ms);
    if (mau.length < cuaSo) return;
    const giua = mau.sort((a, b) => a - b)[cuaSo >> 1];
    mau = [];
    cham = giua > nguong ? cham + 1 : 0;
    if (cham < lien) return;
    cham = 0; bo = khoiDong;
    ha();
  };
}

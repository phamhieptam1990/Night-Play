/* Độ tuổi tự khai (lưu trên máy): "teen" = 13+ → server bỏ lọc nội dung, phản hồi nhanh; "kid" hoặc chưa chọn → lọc chặt (mặc định an toàn). Giao diện chọn: rp-welcome.js */
const KEY = "ng-rp-age";
let mem = null;
export const getAge = () => {
  try {
    const v = localStorage.getItem(KEY);
    if (v === "kid" || v === "teen") return v;
  } catch (e) {}
  return mem;
};
export const isTeen = () => getAge() === "teen";
export function setAge(v) {
  if (v !== "kid" && v !== "teen") return;
  mem = v;
  try {
    localStorage.setItem(KEY, v);
  } catch (e) {}
}

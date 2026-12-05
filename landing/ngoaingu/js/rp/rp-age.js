/* Cửa chọn độ tuổi (tự khai, lưu trên máy): "teen" = 13+ → server bỏ lọc nội dung, phản hồi nhanh; "kid" hoặc chưa chọn → lọc chặt (mặc định an toàn). */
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
function setAge(v) {
  mem = v;
  try {
    localStorage.setItem(KEY, v);
  } catch (e) {}
}
/* Hiện popup bắt buộc chọn (không có nút đóng); trả về "kid" | "teen" sau khi chọn. t(): hàm dịch của trang. */
export function askAge(t) {
  return new Promise((done) => {
    const wrap = document.createElement("div"),
      box = document.createElement("div"),
      h = document.createElement("h2"),
      p = document.createElement("p"),
      row = document.createElement("div");
    wrap.className = "rp-age";
    box.className = "rp-age-box";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-labelledby", "rpAgeT");
    h.id = "rpAgeT";
    h.textContent = t("rp.ageTitle");
    p.textContent = t("rp.ageText");
    row.className = "rp-age-row";
    for (const [v, k] of [["kid", "rp.ageKid"], ["teen", "rp.ageTeen"]]) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "rp-age-btn rp-age-" + v;
      b.textContent = t(k);
      b.onclick = () => {
        setAge(v);
        wrap.remove();
        done(v);
      };
      row.appendChild(b);
    }
    box.append(h, p, row);
    wrap.appendChild(box);
    document.body.appendChild(wrap);
    row.firstChild.focus();
  });
}

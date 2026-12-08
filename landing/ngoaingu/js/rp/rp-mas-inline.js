/* Nhúng SVG linh vật (assets/rp/<id>.svg) vào một phần tử ở trạng thái "idle": mặt cười, KHÔNG bong bóng "…", giọt mồ hôi hay sóng tai nghe
   (các lớp đó chỉ hiện khi nghe/nghĩ, do css/rp-mascot.css điều khiển theo data-state). Dùng ở màn chào (linh vật lớn + hai thẻ tuổi). Lỗi tải → để <img> dự phòng. */
const cache = {};
let seq = 0;
export function inlineMas(host, id) {
  id = /^[a-z0-9-]{1,32}$/.test(id || "") ? id : "buddy";
  host.classList.add("rpm-wrap");
  host.setAttribute("data-state", "idle");
  host.setAttribute("data-mas", id);
  const src = "/ngoaingu/assets/rp/" + id + ".svg";
  (cache[id] = cache[id] || fetch(src).then((r) => (r.ok ? r.text() : Promise.reject(r.status))))
    .then((txt) => {
      if (host.getAttribute("data-mas") !== id || !/^\s*<svg[\s>]/.test(txt)) return;   // đã đổi sang linh vật khác
      host.innerHTML = txt.replace(/rpg-/g, "rpgw" + ++seq + "-");   // id gradient riêng từng bản nhúng
    })
    .catch(() => {
      delete cache[id];
      if (host.getAttribute("data-mas") === id) host.innerHTML = '<img src="' + src + '" alt="" width="100%" height="100%">';
    });
}

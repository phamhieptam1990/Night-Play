/* ĐẤT DƯỚI CÂY ĂN TRÁI khi nền chưa phải cảnh ĐẦY ĐỦ. Mỗi cây có mảnh đất hình thoi riêng, nhưng nó chỉ nằm trong tranh nền của cảnh đầy đủ (sau khi mua kho); cảnh xây (xay-N) không vẽ.
   Vườn khởi đầu (lớp 2-5 có sẵn 2-3 cây) hay vườn đã nhận cây trước đó thì cây hiện ra mà nền là cỏ trống → "cây mọc không có đất". Hàm này vẽ bù mảnh đất (SVG) dưới từng cây đang mở, cùng màu + viền với tranh nền;
   khi nền là cảnh đầy đủ thì xoá hết (tránh vẽ đôi). Gọi từ applyUnlock() (garden-unlock.js). */
var TSOIL = { hw: 46, hh: 25 };
function treeSoilSync(){
  var lay = GardenLayout.layer("shadow"); [].forEach.call(lay.querySelectorAll("svg.tsoil"), function(e){ e.remove(); });
  var full = typeof stageNow === "function" && stageNow() >= UNL.full && (typeof khoOn !== "function" || khoOn()); if(full) return;
  PLOTS.forEach(function(p){
    if(!p.tree || p.locked || !treeOfPlot(p)) return;
    var hw = TSOIL.hw, hh = TSOIL.hh, s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("class", "tsoil"); s.setAttribute("viewBox", "0 0 " + 2 * hw + " " + 2 * hh); s.setAttribute("aria-hidden", "true");
    s.style.left = ((p.x - hw) / W * 100) + "%"; s.style.top = ((p.y - hh) / H * 100) + "%"; s.style.width = (2 * hw / W * 100) + "%"; s.style.height = (2 * hh / H * 100) + "%";
    s.innerHTML = "<defs><linearGradient id='tsg' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#9A6A3C'/><stop offset='1' stop-color='#7A4B24'/></linearGradient></defs>" +
      "<path d='M" + hw + " 3L" + (2 * hw - 3) + " " + hh + "L" + hw + " " + (2 * hh - 3) + "L3 " + hh + "z' fill='url(#tsg)' stroke='#7A4B24' stroke-width='4' stroke-linejoin='round'/>" +
      "<path d='M" + hw + " " + (hh * .22) + "L" + (2 * hw - hw * .16) + " " + hh + "L" + hw + " " + (2 * hh - hh * .22) + "L" + (hw * .16) + " " + hh + "z' fill='none' stroke='#C58B4E' stroke-width='2.2' stroke-linejoin='round'/>";
    lay.insertBefore(s, lay.firstChild);
  });
}

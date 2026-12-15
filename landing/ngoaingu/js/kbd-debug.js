/* Chẩn đoán bàn phím: chỉ nạp khi URL có ?kbdbg=1 (js/m-dict-dock.js). Bảng nhỏ ở góc trên: số đo visualViewport, vị trí dock, tần suất sự kiện. Chụp màn hình gửi lại. */
const v = window.visualViewport, d = document, box = d.createElement("pre");
box.style.cssText = "position:fixed;top:0;left:0;right:0;z-index:2147483647;margin:0;padding:4px 6px;font:10px/1.3 monospace;color:#0f0;background:rgba(0,0,0,.8);pointer-events:none;white-space:pre-wrap";
d.documentElement.append(box);
let nr = 0, ns = 0, sec = 0, sr = 0, ss = 0;
if (v) { v.addEventListener("resize", () => nr++); v.addEventListener("scroll", () => ns++); }
setInterval(() => { sr = nr; ss = ns; nr = ns = 0; sec++; }, 1000);
const paint = () => {
  const k = d.querySelector(".m-dk"), q = k && k.getBoundingClientRect(), a = d.activeElement;
  box.textContent = "innerH " + innerHeight + "  vv.h " + (v ? v.height.toFixed(1) : "-") + "  vv.top " + (v ? v.offsetTop.toFixed(1) : "-") + "  scale " + (v ? v.scale : "-") + "  scrollY " + Math.round(scrollY) +
    "\ndock top " + (q ? q.top.toFixed(1) : "-") + " bottom " + (q ? q.bottom.toFixed(1) : "-") + "  vvBottom " + (v ? (v.offsetTop + v.height).toFixed(1) : "-") +
    "\nactive " + (a ? a.tagName + "." + String(a.className).slice(0, 24) : "-") + "  html." + d.documentElement.className.split(" ").filter((c) => /kb|fs/.test(c)).join(".") + "\nvv resize/s " + sr + "  scroll/s " + ss + "  t " + sec;
  requestAnimationFrame(paint);
};
paint();

/* Ảnh ngang của Trung tâm Ngoại Ngữ (chạy trong trang /ngoaingu/hoc/ thật): ghép linh vật Mực Tí với chính các khối giao diện của trung tâm
   (nút chọn thứ tiếng, hàng cấp độ) thành một bố cục gọn. Chủ thể nằm giữa (25-75% ngang, trên 2/3) vì thẻ lớn cắt hai bên và đặt chữ ở đáy. */
"use strict";
module.exports = function () {
  const app = document.querySelector(".pl-app.cs-app"), langs = app.querySelector(".cs-langs").cloneNode(true), levels = app.querySelector(".cs-levels").cloneNode(true);
  [...levels.children].slice(4).forEach((li) => li.remove());   // thẻ giới thiệu nói A1-B2 (chung cho cả ba thứ tiếng)
  const stage = document.createElement("div");
  stage.className = app.className;
  stage.style.cssText = "position:fixed;inset:0;z-index:2147483000;margin:0;max-width:none;padding:0;overflow:hidden;"
    + "background:radial-gradient(60% 70% at 50% 30%,#1f6f86 0,#123a52 45%,#0a1424 100%)";
  const at = (el, css) => { el.style.cssText += ";position:absolute;margin:0;" + css; stage.appendChild(el); return el; };
  const box = (css, text) => { const d = document.createElement("div"); d.textContent = text || ""; return at(d, css); };
  for (const r of [330, 250]) box(`left:${400 - r / 2}px;top:${132 - r / 2}px;width:${r}px;height:${r}px;border-radius:50%;border:1.5px solid rgba(94,240,255,${r > 300 ? .2 : .42});`
    + (r < 300 ? "box-shadow:0 0 46px rgba(94,240,255,.35),inset 0 0 46px rgba(94,240,255,.22)" : ""));
  const m = document.createElement("img"); m.src = "/ngoaingu/assets/mascot.svg";
  at(m, "left:305px;top:36px;width:190px;height:190px;filter:drop-shadow(0 18px 24px rgba(0,0,0,.45))");
  const bubble = (t, x, y, deg) => box(`left:${x}px;top:${y}px;padding:9px 16px;border-radius:18px;background:rgba(255,255,255,.95);color:#10182c;font:800 19px/1.2 system-ui;`
    + `transform:rotate(${deg}deg);box-shadow:0 10px 26px rgba(0,0,0,.35);white-space:nowrap`, t);
  bubble("Hello!", 206, 52, -7); bubble("こんにちは", 500, 70, 6); bubble("안녕하세요", 176, 164, 4);
  at(levels, "left:200px;top:232px;width:400px;transform:none;grid-template-columns:repeat(4,1fr)");
  at(langs, "left:200px;top:342px;width:400px;justify-content:center;opacity:.9");
  app.parentElement.appendChild(stage);
  for (const e of document.querySelectorAll("body > *")) if (!e.contains(stage)) e.style.visibility = "hidden";
  stage.style.visibility = "visible";
};

/* Khối "đang tải" và "không tải được" dùng chung (cùng kiểu với khối có sẵn trong HTML). */
export function loader(text) {
  const w = document.createElement("div");
  w.className = "ng-loader";
  w.setAttribute("role", "status");
  const i = document.createElement("img");
  const id = document.documentElement.getAttribute("data-persona");   /* linh vật của bạn đồng hành đang chọn */
  i.src = id ? "/ngoaingu/assets/rp/" + id + ".svg" : "/ngoaingu/assets/mascot.svg";
  i.setAttribute("data-pt-logo", "1");
  i.alt = "";
  i.width = i.height = 76;
  const st = document.createElement("span");
  st.className = "ld-stage";
  st.appendChild(i);
  const s = document.createElement("span");
  s.textContent = text;
  const d = document.createElement("span");
  d.className = "dots";
  d.innerHTML = "<i></i><i></i><i></i>";
  w.append(st, s, d);
  return w;
}
export function loadError(text, retryText, onRetry) {
  const w = loader(text);
  w.classList.add("err");
  w.querySelector(".dots").remove();
  const b = document.createElement("button");
  b.type = "button";
  b.className = "ng-btn go";
  b.textContent = retryText;
  b.onclick = onRetry || (() => location.reload());
  w.appendChild(b);
  return w;
}

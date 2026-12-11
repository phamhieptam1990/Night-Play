/* Hội thoại luyện nói mở như một hộp nổi (css/chat-fb.css): điện thoại = toàn màn hình (trượt lên), máy tính = hộp to giữa màn hình (phóng nhẹ), nền phía sau mờ dần (scrim).
   Khung (root) nằm trong các khối có lớp xếp chồng riêng nên khi mở được "dời" ra cuối <body> (chừa một chỗ giữ vị trí), đóng lại (sau hiệu ứng thoát) thì trả về chỗ cũ.
   Lớp ng-convo do module này giữ: thêm khi mở, bỏ khi hiệu ứng thoát xong. */
let holder = null, scrim = null, timer = 0, fin = null, pushed = false, closer = null, wired = false, savedY = 0;
/* Nút Back của trình duyệt / vuốt lùi (điện thoại) và phím Esc đóng màn hình luyện: mở thì pushState, đóng bằng nút trong trang thì lùi lại một bước */
function wire() {
  if (wired) return;
  wired = true;
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  addEventListener("popstate", () => {
    if (!pushed) return;
    pushed = false;
    closer && closer();
  });
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && holder && closer) closer();
  });
}
const OUT_MS = 200;
function finish() {
  if (!fin) return;
  clearTimeout(timer);
  const f = fin;
  fin = null;
  f();
}
export function setFullscreen(root, on, onClose) {
  if (!on) {
    if (!holder || fin) return;
    if (pushed) {
      pushed = false;
      history.back();
    }
    const h = holder, sc = scrim;
    holder = scrim = null;
    root.classList.add("ng-convo-out");
    document.body.classList.remove("ng-convo-open");
    if (sc) sc.classList.add("out");
    fin = () => {
      h.replaceWith(root);
      root.classList.remove("ng-convo", "ng-convo-out");
      if (sc) sc.remove();
      scrollTo(0, savedY); /* trả về đúng vị trí cuộn cũ */
    };
    timer = setTimeout(finish, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : OUT_MS);
    return;
  }
  finish(); /* mở lại khi đang thoát: kết thúc ngay lần thoát trước */
  closer = onClose || null;
  if (!holder) savedY = scrollY;
  wire();
  if (!pushed && matchMedia("(max-width: 700px)").matches) {
    history.pushState({ ngFs: 1 }, "");
    pushed = true;
  }
  root.classList.add("ng-convo");
  document.body.classList.add("ng-convo-open");
  if (holder) return;
  holder = document.createElement("div");
  holder.hidden = true;
  holder.className = "ng-convo-holder";
  root.before(holder);
  if (!matchMedia("(max-width: 700px)").matches) {
    scrim = document.createElement("div");
    scrim.className = "ng-convo-scrim";
    scrim.addEventListener("click", () => onClose && onClose());
    document.body.append(scrim);
  }
  document.body.append(root);
}

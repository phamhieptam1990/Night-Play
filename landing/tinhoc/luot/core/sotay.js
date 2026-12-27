/* SỔ TAY SỐNG: nửa trên là chính cảnh vừa chơi (vẫn chạm được, cùng một WebGL), nửa dưới là ý SGK.
   Lật trang: vuốt ngang trên trang giấy, nút ‹ ›, phím mũi tên. Mục lục có ô tìm và nút in một trang. */
import { $, el, announce } from "./ui.js";
import { sfx } from "./sound.js";

const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h6a2 2 0 012 2v14a2 2 0 00-2-2H5zM19 4h-4a2 2 0 00-2 2v14a2 2 0 012-2h4z"/></svg>';
const plain = (s) => s.replace(/<[^>]+>/g, " ");
const fold = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");

/* pages: {t, key, html, why, view}; quiz: {t, q, options, answer, view, run(show), after} */
export function createBook({ title, pages, quiz, show, hide, leave, print }) {
  const list = [{ t: "Mục lục", toc: true }, ...pages, ...quiz.map((q, i) => ({ ...q, t: `Gặp trong đề ${i + 1}`, quiz: true }))];
  let i = 0, root = null, paper, head, count, prev, next, opener, job = 0, x0 = null, y0 = 0;
  const open = el("button", { type: "button", id: "book", "aria-label": "Sổ tay", "data-k": "book" });
  open.innerHTML = ICON;
  open.onclick = () => openAt(pageFor());
  document.body.append(open);
  let pageFor = () => 0;

  function build() {
    const btn = (k, label, text, fn) => el("button", { type: "button", class: "bb", "aria-label": label, "data-k": k, text, on: { click: fn } });
    prev = btn("bk-prev", "Trang trước", "‹", () => go(i - 1));
    next = btn("bk-next", "Trang sau", "›", () => go(i + 1));
    head = el("h2", { id: "bkT" });
    count = el("span", { class: "bk-n" });
    paper = el("div", { class: "bk-paper" });
    const bar = el("div", { class: "bk-bar" }, [prev, el("div", { class: "bk-title" }, [head, count]), next,
      btn("bk-close", "Đóng sổ tay", "✕", close)]);
    root = el("section", { id: "sotay", role: "dialog", "aria-labelledby": "bkT" }, [bar, paper]);
    root.addEventListener("pointerdown", (e) => { x0 = e.clientX; y0 = e.clientY; });
    root.addEventListener("pointerup", (e) => {
      if (x0 === null) return;
      const dx = e.clientX - x0, dy = e.clientY - y0;
      x0 = null;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5 && !e.target.closest("input")) go(i + (dx < 0 ? 1 : -1));
    });
  }
  /* chỗ còn trống cho cảnh: phần màn hình không bị trang giấy che */
  function pane() {
    /* lấy theo cỡ trang giấy, không theo vị trí: lúc đang trượt lên vị trí còn lệch */
    const left = root.offsetLeft, top = innerHeight - root.offsetHeight, side = left > 40;
    return side ? { x: 0, y: 52, w: left, h: innerHeight - 60 } : { x: 0, y: 56, w: innerWidth, h: Math.max(120, top - 62) };
  }

  function toc() {
    const q = el("input", { type: "search", class: "bk-find", placeholder: "Tìm trong sổ…", "aria-label": "Tìm trong sổ tay", "data-k": "bk-find" });
    const ul = el("ul", { class: "bk-toc" });
    const fill = () => {
      const k = fold(q.value.trim());
      ul.textContent = "";
      list.forEach((p, n) => {
        if (p.toc || (k && !fold(`${p.t} ${p.key || ""} ${plain(p.html || p.q || "")}`).includes(k))) return;
        const b = el("button", { type: "button", "data-k": "bk-go" + n, text: p.t, on: { click: () => go(n) } });
        ul.append(el("li", {}, [b]));
      });
      if (!ul.children.length) ul.append(el("li", { text: "Không thấy. Thử từ khác nha." }));
    };
    q.addEventListener("input", fill);
    fill();
    paper.append(q, ul, el("button", { type: "button", class: "act", "data-k": "bk-print", text: "In một trang", on: { click: doPrint } }));
  }
  function doPrint() {
    let box = $("#print");
    if (!box) document.body.append((box = el("div", { id: "print" })));
    box.innerHTML = print;
    window.print();
  }
  /* chạm từ khoá: vật tương ứng trong cảnh sáng lên */
  function flash(keys) {
    keys.split(",").forEach((k) => {
      const h = document.querySelector(`#hots [data-k="${k}"], #code [data-k="${k}"]`);
      if (!h) return;
      h.classList.add("lit");
      setTimeout(() => h.classList.remove("lit"), 2200);
    });
    sfx.tick();
  }
  function text(p) {
    const body = el("div", { class: "bk-text" });
    body.innerHTML = p.html;
    body.querySelectorAll(".kw").forEach((b) => {
      b.addEventListener("click", () => { const me = ++job; if (b.dataset.run) p.acts?.[b.dataset.run]?.(say, () => me === job); if (b.dataset.hot) flash(b.dataset.hot); });
    });
    const out = el("p", { class: "bk-out", role: "status" });
    const say = (t) => { out.textContent = t; };
    if (p.live) paper.append(p.live());
    if (p.fig) paper.append(p.fig(say));
    paper.append(body, out);
    if (p.why) {
      const d = el("details", { class: "bk-why" }, [el("summary", { text: "Vì sao?", "data-k": "bk-why" })]);
      d.insertAdjacentHTML("beforeend", p.why);
      paper.append(d);
    }
  }
  function ask(p) {
    const body = el("div", { class: "bk-text" });
    body.innerHTML = p.q;
    let pick = -1;
    const out = el("p", { class: "bk-out", role: "status" });
    const group = el("div", { class: "bk-opts", role: "radiogroup", "aria-label": "Em đoán" });
    p.options.forEach((o, n) => group.append(el("button", {
      type: "button", role: "radio", "aria-checked": "false", "data-k": "bk-opt" + n, text: o,
      on: { click: () => { pick = n; [...group.children].forEach((c, k) => c.setAttribute("aria-checked", String(k === n))); sfx.tick(); } },
    })));
    const run = el("button", { type: "button", class: "act", "data-k": "bk-run", text: "Chạy thử" });
    run.onclick = () => {
      const me = ++job;
      out.textContent = "Đang chạy…";
      p.run((t) => { if (me === job) out.textContent = t; }, () => me === job).then((result) => {
        if (me !== job) return;
        const guess = pick < 0 ? "" : pick === p.answer ? "Đúng như em đoán! " : `Khác em đoán (${p.options[pick]}) nè. `;
        out.textContent = `${guess}Cảnh chạy ra: ${result}. ${p.after}`;
        out.scrollIntoView({ block: "nearest" });
      });
    };
    paper.append(body);
    if (p.live) paper.append(p.live());
    paper.append(group, run, out);
  }
  function go(to) {
    const n = Math.max(0, Math.min(list.length - 1, to)), p = list[n];
    if (n !== i) sfx.swoosh();
    i = n;
    job++;
    paper.textContent = "";
    paper.scrollTop = 0;
    head.textContent = p.t;
    count.textContent = n ? `${n}/${list.length - 1}` : title;
    prev.disabled = !n;
    next.disabled = n === list.length - 1;
    root.classList.toggle("toc", !!p.toc);
    if (p.toc) toc();
    else if (p.quiz) ask(p);
    else text(p);
    requestAnimationFrame(() => show(p, pane()));
    announce(`Sổ tay, ${p.t}`);
  }
  function openAt(n = 0) {
    if (!root) build();
    if (!root.isConnected) {
      opener = document.activeElement;
      document.body.append(root);
      document.body.classList.add("book");
    }
    i = n;
    go(n);
    next.focus({ preventScroll: true });
  }
  function close() {
    if (!root?.isConnected) return;
    job++;
    root.remove();
    document.body.classList.remove("book");
    hide();
    leave?.();
    opener?.focus?.({ preventScroll: true });
  }
  addEventListener("keydown", (e) => {
    if (!root?.isConnected || e.target.closest("input, .sheet")) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowRight") go(i + 1);
    else if (e.key === "ArrowLeft") go(i - 1);
  });
  addEventListener("resize", () => root?.isConnected && show(list[i], pane()));
  return { open: openAt, close, from: (f) => (pageFor = f), get isOpen() { return !!root?.isConnected; }, list };
}

/* Mục lục là một hình của thế giới bài học: cảnh có các ô (cells), mỗi ô một ý; xem rồi thì sáng đèn.
   h = { head, foot, scene, audio, entries, seen(Set), go(id), print(), refit() } */
import { el, announce } from "../ui.js";
import { btn } from "./kinds.js";

const fold = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");

export function contents(h, layer, end) {
  const name = el("h2", { class: "so-name small", id: "soT", text: end ? "Hết sổ rồi" : "Mục lục" });
  h.head.append(name);
  const cells = h.scene.cells;
  /* bài khác thế giới thì đổi lời (mặc định: toà nhà sáng đèn) */
  const words = {
    left: (n) => `Còn ${n} ô chưa sáng đèn.`, all: "Cả toà nhà sáng đèn. Đỉnh!",
    hint: (got, n) => `Đã sáng đèn ${got}/${n} ô. Chạm một ô để mở.`, ...h.words,
  };
  const tags = h.entries.map((e, i) => {
    const b = btn("so-cell", "so-cell" + i, "", () => h.go(e.id), { "aria-label": e.label + (h.seen.has(e.id) ? ", đã xem" : "") });
    if (e.icon) b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${e.icon}</svg>`;
    b.append(el("span", { text: e.label }));
    layer.append(b);
    return b;
  });
  if (end) {
    const left = h.entries.filter((e) => !h.seen.has(e.id)).length;
    h.head.append(el("p", { class: "so-sub", text: left ? words.left(left) : words.all }));
    h.foot.append(el("div", { class: "so-row" }, [btn("so-go", "so-done", "Chơi tiếp", h.close), btn("so-ghost", "so-again", "Xem lại", () => h.go(null))]));
  } else {
    const q = el("input", { type: "search", class: "so-find", placeholder: "Tìm trong sổ…", "aria-label": "Tìm trong sổ tay", "data-k": "so-find" });
    q.addEventListener("input", () => {
      const k = fold(q.value.trim());
      let n = 0;
      h.entries.forEach((e, i) => {
        const hit = !k || fold(`${e.label} ${e.key || ""}`).includes(k);
        tags[i].classList.toggle("dim", !hit);
        if (hit) n++;
      });
      if (k) announce(n ? `${n} ô khớp` : "Không thấy. Thử từ khác nha.");
    });
    q.addEventListener("keydown", (ev) => {
      const hit = h.entries.find((e, i) => !tags[i].classList.contains("dim"));
      if (ev.key === "Enter" && hit) h.go(hit.id);
    });
    const got = h.entries.filter((e) => h.seen.has(e.id)).length;
    h.head.append(q, el("p", { class: "so-sub so-hint", text: words.hint(got, h.entries.length) }));
    h.side(btn("so-why", "so-print", "In trang", h.print, { "aria-label": "In một trang" }));
  }
  /* ô đã xem sáng lần lượt, mỗi ô một nốt */
  h.scene.light([]);
  const lit = h.entries.map((e, i) => (h.seen.has(e.id) ? i : -1)).filter((i) => i >= 0);
  const timers = lit.map((i, k) => setTimeout(() => {
    h.scene.light(lit.slice(0, k + 1));
    tags[i].classList.add("lit");
    h.audio.note(k);
  }, h.scene.reduce ? 0 : 380 + k * 130));

  return {
    /* đặt nút đè đúng lên ô cửa */
    place(project) {
      cells.forEach((c, i) => {
        if (!tags[i]) return;
        const [x0] = project([c.at[0] - c.w / 2, c.at[1], c.at[2]]);
        const [x1] = project([c.at[0] + c.w / 2, c.at[1], c.at[2]]);
        const [, y0] = project([c.at[0], c.at[1] + c.h / 2, c.at[2]]);
        const [, y1] = project([c.at[0], c.at[1] - c.h / 2, c.at[2]]);
        const s = tags[i].style;
        s.transform = `translate(${x0.toFixed(1)}px,${y0.toFixed(1)}px)`;
        s.width = (x1 - x0).toFixed(1) + "px";
        s.height = (y1 - y0).toFixed(1) + "px";
      });
    },
    leave() { timers.forEach(clearTimeout); },
  };
}

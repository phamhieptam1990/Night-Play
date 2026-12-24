/* Ảnh dọc 1080×1920, clip ngắn, link thách bạn. Dựng ngay trên máy, không gửi gì đi. */
import { openSheet } from "./notes.js";
import { el, announce } from "../core/ui.js";

function compose(g, w, h, info) {
  const k = w / 1080, gl = info.ctx.stage.renderer.domElement;
  const bg = g.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, "#0c1236"); bg.addColorStop(0.6, "#1b2460"); bg.addColorStop(1, "#35316e");
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);
  g.drawImage(gl, 0, 0, w, h);
  const F = "ui-rounded, 'SF Pro Rounded', system-ui, sans-serif";
  g.textAlign = "center";
  g.shadowColor = "rgba(5,8,30,.95)"; g.shadowBlur = 20 * k;
  g.fillStyle = "#fff"; g.font = `900 ${96 * k}px ${F}`;
  g.fillText("Phòng của tớ", w / 2, 190 * k);
  g.fillStyle = info.color; g.font = `800 ${56 * k}px ${F}`;
  g.fillText("Đèn sáng khi", w / 2, 285 * k);
  g.fillStyle = "#fff"; g.font = `900 ${62 * k}px ${F}`;
  g.fillText(info.formula, w / 2, 372 * k);
  g.font = `700 ${44 * k}px ${F}`; g.fillStyle = "#dfe5ff";
  g.fillText("Căn nhà mất điện · Tin học 10", w / 2, h - 80 * k);
  g.shadowBlur = 0;
}

/* tạm dựng cảnh ở khổ 9:16 rồi trả lại như cũ */
function portrait(info, w, h) {
  const st = info.ctx.stage, gl = st.renderer.domElement;
  const old = [gl.style.width, gl.style.height];
  gl.style.width = w / 2 + "px";
  gl.style.height = h / 2 + "px";
  st.resize(2);
  st.frame(info.ctx.roomBox(), true, 0, 0.93);
  return () => {
    [gl.style.width, gl.style.height] = old;
    st.resize();
    info.ctx.reframe();
  };
}

function download(blob, name) {
  const url = URL.createObjectURL(blob), file = new File([blob], name, { type: blob.type });
  const row = el("div", { class: "acts" }, [el("a", { class: "act", href: url, download: name, text: "Tải về", "data-k": "download" })]);
  if (navigator.canShare?.({ files: [file] })) {
    const s = el("button", { type: "button", class: "act", text: "Gửi bạn", "data-k": "send" });
    s.onclick = () => navigator.share({ files: [file] }).catch(() => {});
    row.append(s);
  }
  return { url, row };
}

export function openShare(kind, info) {
  if (!info.ready) { announce("Cắm đủ hai cổng đã"); info.ctx.say("Cắm đủ hai cổng đã nha."); return; }
  if (kind === "dare") return dare(info);
  openSheet(kind === "photo" ? "Ảnh của em" : "Clip của em", (body) => (kind === "photo" ? photo(body, info) : clip(body, info)));
}

function photo(body, info) {
  const restore = portrait(info, 1080, 1920);
  info.ctx.stage.render();
  const c = document.createElement("canvas");
  c.width = 1080; c.height = 1920;
  compose(c.getContext("2d"), 1080, 1920, info);
  restore();
  c.toBlob((blob) => {
    const { url, row } = download(blob, "phong-cua-to.png");
    body.append(el("img", { class: "preview", src: url, alt: "Ảnh dọc căn phòng của em, đèn sáng khi " + info.formula }), row);
  }, "image/png");
}

function clip(body, info) {
  const c = document.createElement("canvas"), g = c.getContext("2d");
  c.width = 720; c.height = 1280;
  const type = window.MediaRecorder && ["video/mp4", "video/webm;codecs=vp9", "video/webm"].find((t) => MediaRecorder.isTypeSupported(t));
  if (!type || !c.captureStream) { body.append(el("p", { text: "Máy này chưa quay được clip. Chụp ảnh 9:16 thay nha." })); return; }
  const note = el("p", { text: "Đang quay 5 giây…" });
  c.className = "preview";
  c.setAttribute("aria-label", "Clip đang quay");
  body.append(c, note);
  const restore = portrait(info, 720, 1280);
  const rec = new MediaRecorder(c.captureStream(30), { mimeType: type, videoBitsPerSecond: 4e6 }), parts = [];
  rec.ondataavailable = (e) => e.data.size && parts.push(e.data);
  rec.onstop = () => {
    restore();
    if (!c.isConnected) return;
    const blob = new Blob(parts, { type: type.split(";")[0] });
    const { url, row } = download(blob, "phong-cua-to." + (type.includes("mp4") ? "mp4" : "webm"));
    const v = el("video", { class: "preview", src: url, controls: "", playsinline: "", loop: "", muted: "" });
    v.muted = true;
    c.replaceWith(v);
    v.play().catch(() => {});
    note.textContent = "Xong! Xem thử rồi gửi bạn.";
    body.append(row);
  };
  let step = -1;
  const t0 = performance.now();
  const frame = () => {
    const t = performance.now() - t0, s = Math.floor(t / 620);
    if (s !== step) { step = s; info.demo(s); }
    info.ctx.stage.render();
    compose(g, 720, 1280, info);
    if (t < 5000 && c.isConnected) requestAnimationFrame(frame);
    else rec.stop();
  };
  rec.start();
  requestAnimationFrame(frame);
}

function dare(info) {
  openSheet("Thách bạn", (body) => {
    body.append(el("p", { text: "Bạn mở link sẽ không thấy cổng em cắm: phải gạt thử rồi đoán. Link chỉ chứa mạch và màu đèn." }));
    const inp = el("input", { class: "link", readonly: "", value: info.link, "aria-label": "Link thách bạn" });
    const copy = el("button", { type: "button", class: "act", text: "Chép link", "data-k": "copy" });
    copy.onclick = async () => {
      try { await navigator.clipboard.writeText(info.link); } catch (e) { inp.select(); document.execCommand("copy"); }
      copy.textContent = "Đã chép!";
    };
    const row = el("div", { class: "acts" }, [copy]);
    if (navigator.share) {
      const s = el("button", { type: "button", class: "act", text: "Gửi bạn" });
      s.onclick = () => navigator.share({ title: "Đố bạn bật đèn", url: info.link }).catch(() => {});
      row.append(s);
    }
    body.append(inp, row);
  });
}

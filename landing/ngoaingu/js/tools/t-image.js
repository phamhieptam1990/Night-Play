/* Ảnh biểu đồ Task 1: đọc tệp/ảnh dán → thu nhỏ ≤1024px, JPEG ≤ ~300 KB (data URL). Chỉ xử lý trên máy, không tải lên đâu cho tới khi bấm Chấm. */
const MAXSIDE = 1024, MAXLEN = 320000;
export function shrink(file) {
  return new Promise((ok, no) => {
    if (!file || !/^image\//.test(file.type)) return no(new Error("type"));
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const k = Math.min(1, MAXSIDE / Math.max(img.width, img.height)), w = Math.max(1, Math.round(img.width * k)), h = Math.max(1, Math.round(img.height * k));
      const c = document.createElement("canvas"), x = c.getContext("2d");
      c.width = w; c.height = h;
      x.fillStyle = "#fff"; x.fillRect(0, 0, w, h);   // nền trắng cho PNG trong suốt
      x.drawImage(img, 0, 0, w, h);
      let q = 0.82, d = c.toDataURL("image/jpeg", q);
      while (d.length > MAXLEN && q > 0.4) { q -= 0.1; d = c.toDataURL("image/jpeg", q); }
      d.length > MAXLEN ? no(new Error("big")) : ok(d);
    };
    img.onerror = () => { URL.revokeObjectURL(url); no(new Error("read")); };
    img.src = url;
  });
}
export const fromPaste = (e) => { const it = [...((e.clipboardData && e.clipboardData.items) || [])].find((x) => x.kind === "file" && /^image\//.test(x.type)); return it ? it.getAsFile() : null; };

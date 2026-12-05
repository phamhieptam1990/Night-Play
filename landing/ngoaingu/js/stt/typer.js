/* Hiện chữ nhận dạng TỪNG CHỮ một (hiệu ứng gõ) thay vì nguyên cụm: Whisper chép theo cụm nên kết quả đến thành mảng; typer chia mảng đó ra từng từ cách ~70 ms để người học thấy chữ "chảy" ra
   khi đang nói. set(text, finLen): chữ đích (finLen = số ký tự đã chốt); emit(phần đã hiện, finLen cắt theo phần đã hiện). Chữ đích đổi giữa chừng thì giữ phần đầu trùng, gõ tiếp phần mới. */
export function createTyper(emit, ms = 70) {
  let words = [], shown = 0, fin = 0, h = 0;
  const out = () => { const t = words.slice(0, shown).join(" "); emit(t, Math.min(fin, t.length)); };
  const tick = () => {
    if (shown >= words.length) { clearInterval(h); h = 0; return; }
    shown++;
    out();
  };
  return {
    set(text, finLen) {
      const w = String(text || "").split(/\s+/).filter(Boolean);
      let k = 0;
      while (k < shown && k < w.length && words[k] === w[k]) k++;
      const changed = k < shown;
      words = w; fin = finLen || 0; shown = k;
      if (shown < words.length) { if (!h) { shown++; out(); h = setInterval(tick, ms); } }
      else if (changed || !h) out();
    },
    stop() { clearInterval(h); h = 0; },
  };
}

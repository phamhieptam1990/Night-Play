// Phụ đề hai ngôn ngữ của Titanic: cắt lời đang đọc và bản dịch thành cùng số nhịp theo từng câu (bộ chung kp-cine-subs), bám mốc câu thật.
// Hai bản lệch số câu thì coi cả đoạn là một đơn vị (chia đều theo nhịp) để dòng dịch không lệch ý.
import { cues } from '../../kham-pha/engine/cine/kp-cine-subs.js';
import { cau } from '../../giong-ke/giong-ke.js';

// → { lich: [[ms, chữ]], dich: [chữ dịch theo từng nhịp] }
export function lichHai(text, other, ms, moc, el) {
  let main = cau(text), sec = cau(other), timing = null;
  if (main.length === sec.length) {
    if (moc?.m?.length === main.length && Math.abs(moc.d * 1000 - ms) < 600) timing = moc;
  } else { main = [text]; sec = [other]; }
  if (!timing) {   // chia thời lượng theo số chữ
    const tong = main.reduce((n, s) => n + s.length + 1, 0); let acc = 0;
    timing = { m: main.map((s) => { const a = acc; acc += s.length + 1; return [(a / tong) * ms / 1000, (acc / tong) * ms / 1000]; }) };
  }
  const fs = +document.documentElement.dataset.ttFs || 1;
  const hep = el?.closest('.tt-walking, .tt-wreckmode');   // đang tự đi/lái: nhịp ngắn hơn để chừa tầm nhìn
  // cỡ chữ lớn thì giới hạn ký tự vốn đã thấp: không thu thêm quá tay, kẻo cắt đôi cả câu ngắn ("Chúng ta bắt | đầu lặn xuống")
  const list = cues(main, sec, timing, fs, hep ? (fs >= 3 ? 0.85 : 0.6) : innerWidth >= 600 ? 1.2 : 0.85);
  return { lich: list.map((c) => [c.at * 1000, c.text]), dich: list.map((c) => c.trans) };
}

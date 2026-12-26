/* Dữ liệu 10 trang sổ bài 6 và 10 tấm ảnh mục lục. */
import { pixelScene, rgbScene, depthScene, quizPix } from "./scene-pix.js";
import { sampleScene, sizeScene, quizSize } from "./scene-sound.js";
import { zipScene, formatScene, quizFmt } from "./scene-zip.js";

export const PAGES = [
  { id: "pixel", kind: "compare", name: "Điểm ảnh", keepName: true, line: "Ảnh số là lưới điểm ảnh.", sub: "Đổi độ phân giải thử.",
    scene: pixelScene,
    items: [
      { id: "8x6", name: "8×6", line: "8 × 6 = 48 điểm: vỡ ô." },
      { id: "16x12", name: "16×12", line: "16 × 12 = 192 điểm." },
      { id: "32x24", name: "32×24", line: "32 × 24 = 768 điểm." },
      { id: "64x48", name: "64×48", line: "64 × 48 = 3 072 điểm." },
    ],
    why: { text: "Nhiều điểm thì ảnh mịn hơn nhưng phải lưu nhiều số hơn. Ảnh 1280 × 720 có 921 600 điểm.", view: { yaw: 0.35, pitch: 0.22 } } },
  { id: "rgb", kind: "compare", name: "Màu RGB", keepName: true, line: "Đỏ, lục, lam: mỗi kênh 0 đến 255.", sub: "Chọn một màu.",
    scene: rgbScene,
    items: [
      { id: "red", name: "Đỏ", line: "Đỏ: (255, 0, 0)." },
      { id: "yellow", name: "Vàng", line: "Đỏ + lục = vàng." },
      { id: "white", name: "Trắng", line: "Cả ba hết cỡ = trắng." },
      { id: "black", name: "Đen", line: "Tắt cả ba = đen." },
    ],
    why: { text: "Mỗi kênh 8 bit có 256 mức. Ba kênh là 24 bit, khoảng 16,7 triệu màu.", view: { yaw: -0.35, pitch: 0.2 } } },
  { id: "depth", kind: "compare", name: "Độ sâu màu", keepName: true, line: "Số bit mã hoá màu một điểm.", sub: "Bớt bit thử xem.",
    scene: depthScene,
    items: [
      { id: "1", name: "1 bit", line: "1 bit: 2 màu." },
      { id: "4", name: "4 bit", line: "4 bit: 16 màu." },
      { id: "8", name: "8 bit", line: "8 bit: 256 màu." },
      { id: "24", name: "24 bit", line: "24 bit: khoảng 16,7 triệu." },
    ],
    why: { text: "Thêm 1 bit là số màu gấp đôi. Ảnh đen trắng chỉ cần 1 bit mỗi điểm.", view: { yaw: 0.35, pitch: 0.22 } } },
  { id: "sample", kind: "steps", name: "Lấy mẫu", sub: "Đo sóng sau những khoảng đều nhau.", scene: sampleScene,
    steps: [
      { line: "Sóng âm liên tục.", state: 0 },
      { line: "Đo thưa: 6 mẫu, méo nhiều.", state: 1 },
      { line: "Đo 12 mẫu: đỡ méo.", state: 2 },
      { line: "48 mẫu, 8 bit: bám sát.", state: 3 },
    ],
    why: { text: "Đo càng dày và chia càng nhiều nấc thì âm dựng lại càng giống, và tệp càng lớn.", view: { yaw: 0.35, pitch: 0.2 } } },
  { id: "size", kind: "steps", name: "Dung lượng âm", sub: "1 giây, 8 kHz, 8 bit.", scene: sizeScene,
    steps: [
      { line: "Mỗi giây đo 8 000 lần.", state: 0 },
      { line: "Mỗi mẫu ghi bằng 8 bit.", state: 1 },
      { line: "Được 64 000 bit.", state: 2 },
      { line: "8 bit là 1 byte: 8 000 byte.", state: 3 },
    ],
    why: { text: "Công thức này tính cho một kênh, chưa nén. Âm thanh nổi có hai kênh thì gấp đôi.", view: { yaw: -0.35, pitch: 0.2 } } },
  { id: "zip", kind: "compare", name: "Nén", keepName: true, line: "Ép tệp cho nhỏ.", sub: "Chọn cách nén.", scene: zipScene,
    items: [
      { id: "png", name: "PNG", line: "Không mất: mở ra y nguyên." },
      { id: "jpg", name: "JPEG", line: "Có mất: ép mạnh thì vỡ khối." },
    ],
    why: { text: "Nén có mất mát bỏ bớt chi tiết khó thấy, khó nghe nên tệp nhỏ hơn nhiều, nhưng không lấy lại được.", view: { yaw: 0.35, pitch: 0.22 } } },
  { id: "format", kind: "compare", name: "Định dạng", keepName: true, line: "Bốn loại tệp hay gặp.", sub: "Chọn một loại.", scene: formatScene,
    items: [
      { id: "png", name: "PNG", line: "PNG: ảnh, có nền trong." },
      { id: "jpg", name: "JPEG", line: "JPEG: ảnh chụp, tệp nhỏ." },
      { id: "wav", name: "WAV", line: "WAV: âm thanh, tệp lớn." },
      { id: "mp3", name: "MP3", line: "MP3: nhỏ hơn WAV cỡ 10 lần." },
    ],
    why: { text: "Muốn giữ nguyên từng chi tiết thì chọn định dạng không mất mát; muốn gửi nhanh thì chọn loại có mất.", view: { yaw: -0.3, pitch: 0.2 } } },
  { id: "quiz1", kind: "quiz", name: "Gặp trong đề 1", q: "Ảnh 16 × 12 có bao nhiêu điểm ảnh?", scene: quizPix,
    options: ["28", "192", "1612"], answer: 1, wait: "Đếm từng hàng…", after: "Ngang nhân dọc: 16 × 12 = 192." },
  { id: "quiz2", kind: "quiz", name: "Gặp trong đề 2", q: "1 giây âm 8 kHz, 8 bit nặng mấy byte?", scene: quizSize,
    options: ["1 000", "64 000", "8 000"], answer: 2, wait: "Tính từng dòng…", after: "8 000 × 8 ÷ 8 = 8 000 byte." },
  { id: "quiz3", kind: "quiz", name: "Gặp trong đề 3", q: "Định dạng ảnh nén không mất, có nền trong?", scene: quizFmt,
    options: ["PNG", "JPEG", "MP3"], answer: 0, wait: "Lật từng thẻ…", after: "PNG nén không mất và giữ được nền trong." },
];

const I = {
  pixel: '<path d="M4 4h16v16H4zM4 12h16M12 4v16"/>', rgb: '<path d="M12 4a5 5 0 100 10 5 5 0 000-10zM8 10a5 5 0 102 9M16 10a5 5 0 11-2 9"/>',
  depth: '<path d="M4 18h3v-3h3v-3h3V9h3V6h4"/>', sample: '<path d="M3 12c3-9 6-9 9 0s6 9 9 0"/>', size: '<path d="M5 8h14l-2 12H7zM9 8a3 3 0 016 0"/>',
  zip: '<path d="M4 5h16M4 19h16M12 8v8M9 11l3 3 3-3"/>', format: '<path d="M6 3h8l5 5v13H6zM14 3v5h5"/>',
  q: '<path d="M9 9a3 3 0 115 2c-1.4 1-2 1.6-2 3M12 18h.1"/>',
};
export const ENTRIES = [
  ["pixel", "Điểm ảnh", I.pixel, "pixel độ phân giải 16 12 192"], ["rgb", "RGB", I.rgb, "đỏ lục lam 255 24 bit"],
  ["depth", "Độ sâu", I.depth, "bit màu 1 4 8 24"], ["sample", "Lấy mẫu", I.sample, "âm thanh sóng tần số 44,1 kHz số hoá"],
  ["size", "Byte âm", I.size, "dung lượng 8000 byte"], ["zip", "Nén", I.zip, "mất mát không mất"],
  ["format", "Đuôi tệp", I.format, "định dạng PNG JPEG MP3 WAV FLAC"], ["quiz1", "Đề 1", I.q, "gặp trong đề điểm ảnh"],
  ["quiz2", "Đề 2", I.q, "gặp trong đề byte"], ["quiz3", "Đề 3", I.q, "gặp trong đề PNG"],
].map(([id, label, icon, key]) => ({ id, label, icon, key }));

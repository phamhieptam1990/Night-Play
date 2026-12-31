/* Hình khối đẳng cự bằng SVG theo bộ màu + kiểu khối, và thẻ XEM TRƯỚC (khối nhỏ + băng công thức mẫu đang chạy) ở đầu Cài đặt.
 * isoCube(colors, style, {patterns}) -> chuỗi SVG; previewCard(kit) -> phần tử, tự cập nhật khi RB.set đổi (bộ màu, kiểu khối, băng). */
import { createTape } from './rb-tape.js';

const GLYPH = { U: '○', D: '╱', F: '═', B: '⁝', R: '▲', L: '✕' };
const STROKE = { low: .6, mid: 1.8, high: 3.4 };
const BODY = { border: '#15151a', stickerless: '#26262c', white: '#f3f3ee' };
const S = 44, C = .866;   // cạnh khối (px trong viewBox), cos 30°
const FACES = [   // [mặt, gốc O, vectơ a, vectơ b] của ba mặt nhìn thấy: trên, trước-trái, phải
  ['U', [-C * S, -.5 * S], [C * S, -.5 * S], [C * S, .5 * S]],
  ['F', [-C * S, -.5 * S], [C * S, .5 * S], [0, S]],
  ['R', [0, 0], [C * S, -.5 * S], [0, S]]
];
const pt = (o, a, b, u, v) => [o[0] + a[0] * u + b[0] * v, o[1] + a[1] * u + b[1] * v];
const poly = (o, a, b, u0, v0, u1, v1) => [pt(o, a, b, u0, v0), pt(o, a, b, u1, v0), pt(o, a, b, u1, v1), pt(o, a, b, u0, v1)].map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');

export function isoCube(colors, st, opt) {
  const kind = st.kind || 'border', w = STROKE[st.round] != null ? STROKE[st.round] : STROKE.mid, body = BODY[kind] || BODY.border;
  const gap = st.gap === 'tight' ? 0 : .035, inset = kind === 'stickerless' ? .03 : .12, sh = (w / 2) / S, ink = kind === 'white' ? 'rgba(20,22,34,.7)' : 'rgba(20,22,34,.65)';
  let s = '<svg class="rbst-iso" viewBox="' + (-C * S - 4) + ' ' + (-S - 4) + ' ' + (2 * C * S + 8) + ' ' + (2 * S + 8) + '" aria-hidden="true" focusable="false">';
  const hex = [[0, -S], [C * S, -.5 * S], [C * S, .5 * S], [0, S], [-C * S, .5 * S], [-C * S, -.5 * S]].map((p) => p.join(',')).join(' ');
  s += '<polygon points="' + hex + '" fill="' + body + '" stroke="' + body + '" stroke-width="' + (w + 1.5) + '" stroke-linejoin="round"/>';
  FACES.forEach(([f, o, a, b]) => {
    const dim = f === 'U' ? 1 : f === 'F' ? .86 : .72;   // đổ bóng nhẹ cho ba mặt
    s += '<g style="filter:brightness(' + dim + ')">';
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      const u0 = i / 3, v0 = j / 3, u1 = (i + 1) / 3, v1 = (j + 1) / 3, d = (gap + inset) / 3 + sh;
      s += '<polygon points="' + poly(o, a, b, u0 + d, v0 + d, u1 - d, v1 - d) + '" fill="' + colors[f] + '" stroke="' + colors[f] + '" stroke-width="' + w + '" stroke-linejoin="round"/>';
      if (opt && opt.patterns) {
        const c = pt(o, a, b, (u0 + u1) / 2, (v0 + v1) / 2);
        s += '<text x="' + c[0].toFixed(1) + '" y="' + (c[1] + 3).toFixed(1) + '" text-anchor="middle" font-size="9" fill="' + ink + '">' + GLYPH[f] + '</text>';
      }
    }
    s += '</g>';
    if (opt && opt.names && opt.names.includes(f)) {   // nhãn mặt U / F trên khối xem trước
      const c = pt(o, a, b, .5, .5);
      s += '<circle cx="' + c[0].toFixed(1) + '" cy="' + c[1].toFixed(1) + '" r="9" fill="#fff" stroke="#101218"/><text x="' + c[0].toFixed(1) + '" y="' + (c[1] + 4.5).toFixed(1) +
        '" text-anchor="middle" font-size="13" font-weight="800" fill="#101218">' + f + '</text>';
    }
  });
  return s + '</svg>';
}

const SAMPLE = "(L U B' U') (R L' B R')";
export function previewCard(kit) {
  const { $ } = kit, RB = window.RB, card = $('section', 'rbst-pv'), cube = $('div', 'rbst-pv-cube'), pv = $('div', 'rbst-pv-band');
  card.setAttribute('aria-label', 'Xem trước'); cube.setAttribute('role', 'img'); cube.setAttribute('aria-label', 'Khối với bộ màu và kiểu đang chọn');
  const cap = $('p', 'rbst-pv-cap', 'Xem trước. Chạm ký hiệu để đổi nước hiện tại.');
  card.append(cube, cap, pv);
  const tape = createTape(pv); if (RB.tapeStyle) RB.tapeStyle.attach(pv);
  tape.setSequence(SAMPLE); tape.setCurrent(3, true); tape.onJump((i) => tape.setCurrent(i, true));
  function draw() {
    const id = RB.themes ? RB.themes.get() : 'chuan', t = RB.themes.list.find((x) => x.id === id) || RB.themes.list[0];
    const held = RB.home.FACES, cols = {}; 'URFDLB'.split('').forEach((k, i) => { cols[k] = t.colors[held[i]]; });
    cube.innerHTML = isoCube(cols, RB.cubeStyle ? RB.cubeStyle.get() : {}, { patterns: t.patterns });
  }
  draw(); kit.syncs.push(draw); tape.setCurrent(3, true);
  return card;
}

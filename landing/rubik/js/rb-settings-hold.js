/* rb-settings-hold.js - Cài đặt > "Cách cầm khối" (màu mặt trên U + mặt trước F, khối xem trước, về mặc định) và "Màu phím xoay".
 * holdGroup(kit, page): đổ vào trang Cài đặt. Đổi là áp ngay lên khối đang chơi: chỉ xoay cả khối (x y z vào lịch sử, hoàn tác được), không mất trạng thái. */
import { get, set, unset } from './rb-set.js';
import { isoCube } from './rb-settings-preview.js';

const NAME = { U: 'Trắng', D: 'Vàng', F: 'Xanh lá', B: 'Xanh dương', R: 'Đỏ', L: 'Cam' }, PICK = ['D', 'U', 'F', 'B', 'R', 'L'];
const hold = () => String(get('hold', 'DF'));

function applyHold() {   // đưa khối đang chơi về hướng mới
  const RB = window.RB, a = RB.anim, H = RB.home; if (!a || document.body.matches('.rb-lesson, .rb-crs, .rb-bld, .rb-algd')) return;
  if (RB.player && RB.player.isActive()) RB.player.close();
  const E = RB.dim.eng(), hist = RB.controls ? RB.controls.history() : [];
  if (E.isSolved(a.getState()) && !hist.length) {
    if (a.getState() === H.state(E)) return;
    a.setState(H.state(E)); dispatchEvent(new CustomEvent('rb:state-set', { detail: {} }));
    if (RB.resume) RB.resume.set({ dim: RB.dim.get(), cube: a.getState(), faces: a.faces(), hist: [] });
  } else a.jump(H.path(a.faces(), H.FACES) || [], 'hold');
}
addEventListener('rb:set', (e) => { const k = e.detail && e.detail.key; if (k === 'hold' || k === '*') applyHold(); });

export function holdGroup(kit, parent) {
  const RB = window.RB, { $, group, seg, syncs, sync } = kit;
  const prev = $('div', 'rbst-row col rbst-hold'), cube = $('div', 'rbst-hold-cube'); cube.setAttribute('role', 'img'); prev.appendChild(cube);
  function choose(u, f) {
    const ok = RB.home.sides(u); set('hold', u + (ok.includes(f) ? f : ok.includes('F') ? 'F' : ok[0])); sync();
  }
  function dots(label, read, pick, allowed) {
    const row = $('div', 'rbst-row col'), lab = $('div', 'rbst-rl', '<span class="rbst-lab">' + label + '</span>'), box = $('div', 'rbst-swatch');
    box.setAttribute('role', 'radiogroup'); box.setAttribute('aria-label', label);
    const bs = PICK.map((c) => {
      const b = $('button', 'rbst-dot', ''); b.type = 'button'; b.setAttribute('role', 'radio'); b.dataset.c = c; b.setAttribute('aria-label', NAME[c]); b.title = NAME[c];
      b.addEventListener('click', () => pick(c)); box.appendChild(b); return b;
    });
    row.append(lab, box);
    syncs.push(() => {
      const cols = RB.themes.colors(), ok = allowed();
      bs.forEach((b) => { b.style.background = cols[b.dataset.c]; b.disabled = !ok.includes(b.dataset.c); b.setAttribute('aria-checked', String(b.dataset.c === read())); });
    });
    return row;
  }
  const top = dots('Mặt trên (U)', () => hold()[0], (c) => choose(c, hold()[1]), () => PICK);
  const front = dots('Mặt trước (F)', () => hold()[1], (c) => choose(hold()[0], c), () => RB.home.sides(hold()[0]));
  const back = $('button', 'rbst-row rbst-nav', '<span class="rbst-lab">Về mặc định (vàng trên, xanh lá trước)</span>'); back.type = 'button';
  back.addEventListener('click', () => { unset(['hold']); sync(); });
  syncs.push(() => {
    const t = RB.themes.list.find((x) => x.id === RB.themes.get()) || RB.themes.list[0], f = RB.home.FACES, cols = {};
    'URFDLB'.split('').forEach((k, i) => { cols[k] = t.colors[f[i]]; });
    cube.innerHTML = isoCube(cols, RB.cubeStyle ? RB.cubeStyle.get() : {}, { names: ['U', 'F'] });
    cube.setAttribute('aria-label', 'U: ' + NAME[f[0]] + ', F: ' + NAME[f[2]]);
  });
  group(parent, 'Cách cầm khối', 'Áp cho chơi tự do, xáo, thư viện và luyện công thức. Bài học, khoá học vẫn cầm vàng ở trên; quét camera, bịt mắt và xáo WCA cầm trắng ở trên.',
    prev, top, front, back);
  group(parent, 'Màu phím xoay', 'Một màu: phím chỉ còn chữ, để nhớ theo vị trí.',
    seg('Màu phím', [{ v: 'cube', label: 'Theo màu khối' }, { v: 'one', label: 'Một màu' }], () => get('keycolor', 'cube'), (v) => set('keycolor', v), ['palette', '#ff9f0a']));
}

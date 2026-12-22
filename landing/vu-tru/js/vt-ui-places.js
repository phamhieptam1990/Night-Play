// Danh sách "Điểm ảnh 360°" của một nước trong sheet quốc gia (inset grouped): 5 điểm đầu, "Xem thêm" mở hết. Bấm = đứng đúng chỗ ảnh Mapillary (vt:mly-go).
import { h, icon } from './vt-ui-dom.js';
import { S, t, tr } from './vt-ui-state.js';
import { loadPlaces } from './vt-places-data.js';

const send = (name, detail) => window.dispatchEvent(new CustomEvent(name, { detail }));
const FIRST = 5;
const up = (x) => (x ? x.charAt(0).toLocaleUpperCase(S.lang) + x.slice(1) : x); // nhãn Wikidata tiếng Việt thường viết thường ("núi Phú Sĩ")
const kindIc = { whs: 'star', cap: 'earth', city: 'earth' };
export function placeRow(c, p) {
  const ic = icon(kindIc[p.k] || 'earth'); ic.classList.add('vt-place-ic');
  return h('button', { class: 'vt-cell vt-place-row', type: 'button', onclick: () => send('vt:mly-go', { lon: p.p[0], lat: p.p[1], from: c.id }) },
    ic, h('span', { class: 'vt-cell-l' }, h('b', null, up(tr(p.n))), h('small', null, t('places.k.' + p.k))), icon('chev'));
}
// trả phần tử rỗng ngay, điền khi dữ liệu về; onLoad(places) cho nơi khác (nút Đặt chân)
export function placeList(c, onLoad, skip) {
  const box = h('div', { class: 'vt-places', hidden: true });
  loadPlaces(c.id).then((all) => {
    if (onLoad) onLoad(all);
    if (!all.length) { const ll = c.capital && c.capital.ll || c.center; // chưa có ảnh 360° gần thành phố lớn: nói thật + mời đóng góp ảnh trên Mapillary
      box.replaceChildren(h('p', { class: 'vt-grp-f vt-places-none' }, t('places.none'), ll ? ' ' : null, ll ? h('a', { href: 'https://www.mapillary.com/app/?lat=' + ll[1] + '&lng=' + ll[0] + '&z=12', target: '_blank', rel: 'noopener noreferrer' }, t('places.help')) : null)); box.hidden = false; return; }
    const list = all.filter((p) => p.k !== 'cap' && !(skip && skip(p))); // skip: điểm đã có ở nhóm ảnh Commons (không lặp) if (!list.length) return;
    let open = false; const cells = h('div', { class: 'vt-cells' });
    const more = h('button', { class: 'vt-cell vt-places-more', type: 'button', 'aria-expanded': 'false', onclick: () => { open = !open; draw(); } });
    function draw() {
      cells.replaceChildren(...(open ? list : list.slice(0, FIRST)).map((p) => placeRow(c, p)));
      if (list.length > FIRST) { more.setAttribute('aria-expanded', String(open)); more.replaceChildren(h('span', { class: 'vt-cell-l' }, h('b', null, open ? t('places.less') : t('places.more', { n: list.length - FIRST }))), icon('chevron')); cells.append(more); }
    }
    draw(); box.replaceChildren(h('h3', { class: 'vt-h3' }, t('places.title', { n: list.length })), cells, h('p', { class: 'vt-grp-f' }, t('places.credit'))); box.hidden = false;
  });
  return box;
}

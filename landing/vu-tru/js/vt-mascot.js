// Linh vật phi hành gia nhỏ "Sao Bé" (SVG ở img/mascot/, sinh bởi scripts/vutru/gen-mascot.js). Chỉ nhỏ, không che cảnh:
// đầu sheet thiên thể, bìa hộ chiếu, toast dấu mới, lời chào cuối mở màn, phản ứng khi đặt chân. Ẩn khi cine chạy / chế độ chụp ảnh.
import { S } from './vt-ui-state.js';

const BASE = new URL('../img/mascot/', import.meta.url).href;
const TXT = {
  vi: { hi: 'Chào bạn, mình là Sao Bé! Chạm vào một hành tinh để bay tới nhé.', land: 'Ôi, mình đặt chân xuống rồi!', alt: 'Sao Bé, phi hành gia nhỏ' },
  en: { hi: "Hi, I'm Sao Be! Tap a planet to fly there.", land: "Wow, we've landed!", alt: 'Sao Be, the little astronaut' }
};
const tx = (k) => (TXT[S.lang] || TXT.vi)[k];

// biểu cảm theo thiên thể: lạnh (Sao Hỏa trở ra, Mặt Trăng) -> rét; nóng (>= 100 °C) -> nóng; còn lại vui
export function exprFor(b) {
  const m = b && b.num && b.num.tMean;
  if (b && (b.id === 'mat-trang' || (m != null && m <= -50))) return 'ret';
  if (m != null && m >= 100) return 'nong';
  return 'vui';
}
export function mascotImg(expr = 'main', cls = '', decorative = true) {
  const i = document.createElement('img');
  i.className = ('vt-mc ' + cls + ' vt-mc-' + expr).trim(); i.src = BASE + expr + '.svg'; i.draggable = false;
  i.width = 56; i.height = 70; i.setAttribute('aria-hidden', decorative ? 'true' : 'false'); i.alt = decorative ? '' : tx('alt');
  return i;
}
// bong bóng nhỏ có linh vật ở đáy màn (chào / hạ cánh); tự ẩn, bấm là đóng
let bub = null, bubTimer = 0;
function say(expr, text, ms, extra) {
  if (document.documentElement.dataset.vtShot || document.body.classList.contains('vt-cine-on')) return;
  clearTimeout(bubTimer); if (bub) bub.remove();
  const p = document.createElement('p'); p.textContent = text;
  bub = document.createElement('div'); bub.className = 'vt-mc-say'; bub.setAttribute('role', 'status'); bub.setAttribute('aria-live', 'polite');
  bub.append(mascotImg(expr, 'vt-mc-say-img'), p); if (extra) bub.append(extra);
  bub.addEventListener('click', () => hide());
  document.body.append(bub); const me = bub;
  const hide = () => { me.classList.add('out'); setTimeout(() => me.remove(), 320); if (bub === me) bub = null; };
  bubTimer = setTimeout(hide, ms);
}
const when = (cond, fn, tries = 120) => { const t = () => { if (cond()) fn(); else if (--tries > 0) setTimeout(t, 500); }; t(); };
// Lần lượt với thẻ sự kiện hôm nay: thẻ còn (hoặc đang tính) ở màn đầu / địa cầu thì lời chào chờ tới khi thẻ đóng hoặc hết hạn.
const scene = () => document.documentElement.dataset.vtScene;
const cardFirst = () => { const c = document.getElementById('vt-today'); return !!c && (scene() === 'system' || scene() === 'earth') && (c.dataset.wait === '1' || !c.hidden); };
const introDone = () => { const c = window.__vt && window.__vt.cine; return !(c && c.intro && c.intro.running) && !document.body.classList.contains('vt-cine-on'); };

export function initMascot() {
  addEventListener('vt:shot-hide', (e) => { const on = !!(e.detail && e.detail.on); if (on) document.documentElement.dataset.vtShot = '1'; else delete document.documentElement.dataset.vtShot; if (on && bub) { bub.remove(); bub = null; } });
  // mở thẻ thông tin (thiên thể / quốc gia) là bỏ bong bóng luôn: không đè thẻ, đóng thẻ cũng không hiện lại lời cũ
  new MutationObserver(() => { if (bub && document.documentElement.dataset.vtCard === '1') { clearTimeout(bubTimer); bub.remove(); bub = null; } })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['data-vt-card'] });
  let greeted = false; try { greeted = sessionStorage.getItem('vt-mc-hi') === '1'; } catch (e) {}
  let hiTimer = 0;
  const greet = () => {
    if (greeted || scene() !== 'system' || cardFirst() || document.documentElement.dataset.vtShot || !introDone()) return; // còn nợ: vt:today / vt:scene gọi lại
    greeted = true; try { sessionStorage.setItem('vt-mc-hi', '1'); } catch (er) {} say('main', tx('hi'), 6000);
  };
  const greetSoon = (ms) => { clearTimeout(hiTimer); hiTimer = setTimeout(greet, ms); };
  addEventListener('vt:today', () => { if (!greeted) greetSoon(900); }); // cũng đỡ trường hợp 3D phát vt:scene trước khi module này nghe
  addEventListener('vt:scene', (e) => {
    const d = e.detail || {}; if (!d.scene) return;
    if (d.scene === 'system' && !greeted) when(introDone, () => greetSoon(900));
    // đặt chân xuống một thiên thể (id thiên thể là chữ thường có gạch; quốc gia là ISO3 viết hoa) -> ngạc nhiên + dấu giày
    if (d.scene === 'pano' && d.id && /^[a-z][a-z-]+$/.test(d.id)) when(introDone, () => {
      const pr = document.createElement('img'); pr.className = 'vt-mc-print'; pr.src = BASE + 'boot.svg'; pr.alt = ''; pr.setAttribute('aria-hidden', 'true'); say('ngac-nhien', tx('land'), 3800, pr);
    }, 60);
  });
}

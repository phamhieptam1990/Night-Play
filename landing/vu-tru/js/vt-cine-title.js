// Chữ điện ảnh: nạp chữ riêng (data/i18n-cine) + dữ liệu thiên thể, thẻ tiêu đề phim tài liệu (tên tracking mở, số liệu chạy), tiêu đề mở màn.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const fmt = (n, lang) => Math.round(n).toLocaleString(lang === 'vi' ? 'de-DE' : 'en-US');

export function createTitle(host) {
  let lang = 'vi', dict = {}, bodies = {}; const cache = {};
  try { lang = JSON.parse(localStorage.getItem('vt-set') || '{}').lang || (navigator.language || 'vi').slice(0, 2); } catch (e) { /* mặc định */ }
  if (lang !== 'vi' && lang !== 'en') lang = 'vi';
  const load = async () => { try { dict = cache[lang] || (cache[lang] = await (await fetch('data/i18n-cine/' + lang + '.json')).json()); } catch (e) { dict = {}; } };
  const ready = Promise.all([load(), fetch('data/bodies.json').then((r) => r.json()).then((d) => { d.bodies.forEach((b) => { bodies[b.id] = b; }); }).catch(() => 0)]);
  let titlesOn = true; try { titlesOn = JSON.parse(localStorage.getItem('vt-set') || '{}').titles !== false; } catch (e) { /* mặc định bật */ }
  addEventListener('vt:settings', (e) => { if (e.detail && 'titles' in e.detail) titlesOn = e.detail.titles !== false; });
  addEventListener('vt:settings', (e) => { const l = e.detail && e.detail.lang; if (l && l !== lang && (l === 'vi' || l === 'en')) { lang = l; load(); } });
  const t = (path) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), dict) || '';
  const tr = (o) => (o == null ? '' : typeof o === 'string' ? o : o[lang] || o.vi || o.en || '');

  const el = document.createElement('div'); el.className = 'vt-ttl'; el.setAttribute('aria-live', 'polite'); host.append(el);
  const hint = document.createElement('div'); hint.className = 'vt-cine-hint'; hint.setAttribute('aria-hidden', 'true'); host.append(hint);

  function countUp(span, to, dur, fmtFn) {
    const t0 = performance.now(); const step = (now) => { const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3); span.textContent = fmtFn(to * e); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  // thẻ tiêu đề: kicker + tên + vạch + số liệu chạy. dur = thời gian giữ (ms) trước khi mờ đi
  async function card(id, dur = 2000, reduce = false) {
    await ready; const b = bodies[id]; if (!b) return;
    if (!titlesOn) { await sleep(Math.min(dur, 500)); return; } // tắt thẻ tiêu đề: bỏ chữ nhưng giữ nhịp chuyến bay
    const n = b.num || {}; const parts = [];
    if (n.diaKm) parts.push([t('data.dia'), n.diaKm, t('data.km'), (v) => fmt(v, lang)]);
    if (n.dayH) parts.push([t('data.day'), n.dayH, t('data.h'), (v) => (n.dayH < 100 ? (Math.round(v * 10) / 10).toLocaleString(lang === 'vi' ? 'de-DE' : 'en-US') : fmt(v, lang))]);
    if (n.tMean != null) parts.push([t('data.temp'), n.tMean, t('data.c'), (v) => fmt(v, lang)]);
    el.replaceChildren(); el.className = 'vt-ttl' + (reduce ? ' vt-ttl-r' : '');
    const k = document.createElement('div'); k.className = 'vt-ttl-k'; k.textContent = t('kicker.' + b.group) || '';
    const nm = document.createElement('div'); nm.className = 'vt-ttl-n'; nm.textContent = tr(b.name);
    const ln = document.createElement('div'); ln.className = 'vt-ttl-l';
    const dt = document.createElement('div'); dt.className = 'vt-ttl-d';
    parts.slice(0, 3).forEach(([lab, val, unit, f]) => { const s = document.createElement('span'); const num = document.createElement('b'); num.textContent = f(0); s.append(lab + ' ', num, ' ' + unit); dt.append(s); if (!reduce) countUp(num, val, 1500, f); else num.textContent = f(val); });
    el.append(k, nm, ln, dt); void el.offsetWidth; el.classList.add('vt-ttl-in');
    await sleep(dur); el.classList.add('vt-ttl-out'); await sleep(520); el.className = 'vt-ttl'; el.replaceChildren();
  }
  // tiêu đề mở màn: chữ lớn giữa khung + dòng phụ
  async function hero(dur = 4200) {
    await ready; el.replaceChildren(); el.className = 'vt-ttl vt-ttl-hero';
    const nm = document.createElement('div'); nm.className = 'vt-ttl-n'; nm.textContent = t('title') || 'KHÁM PHÁ VŨ TRỤ';
    const ln = document.createElement('div'); ln.className = 'vt-ttl-l'; const dt = document.createElement('div'); dt.className = 'vt-ttl-d'; dt.textContent = t('tagline');
    el.append(nm, ln, dt); void el.offsetWidth; el.classList.add('vt-ttl-in'); await sleep(dur);
  }
  const clear = () => { el.classList.add('vt-ttl-out'); setTimeout(() => { el.className = 'vt-ttl'; el.replaceChildren(); }, 520); };
  const setHint = (key, on = true) => { hint.textContent = key ? t(key) : ''; hint.classList.toggle('vt-on', !!on && !!key); };
  return { card, hero, clear, t, tr, ready, setHint, body: (id) => bodies[id], get lang() { return lang; }, fmt };
}

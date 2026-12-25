// Nhạc nền theo hành tinh: dùng lại bộ nhạc tổng hợp của Tin học (tinhoc/engine/js/th-music-*.js, không tệp âm thanh) + cảnh riêng ở vt-planet-scenes.js.
// Đổi cảnh/thiên thể thì nhạc chuyển (crossfade 1,5s). Chỉ phát sau cú chạm đầu; tôn trọng cài đặt âm thanh; tự phát lại khi quay lại tab.
const BASE = new URL('../../tinhoc/engine/js/', import.meta.url).href, HERE = new URL('./', import.meta.url).href;
const KEY = { 'sao-thuy': 't1', 'sao-kim': 't2', 'trai-dat': 't3', 'sao-hoa': 't4', 'sao-moc': 't5', 'sao-tho': 't6', 'mat-troi': 'sun', 'mat-trang': 'moon',
  'sao-thien-vuong': 'uranus', 'sao-hai-vuong': 'neptune', 'sao-diem-vuong': 'pluto', ceres: 'rock', vesta: 'rock', bennu: 'rock', titan: 'titan', europa: 'europa',
  ganymede: 'europa', callisto: 'europa', enceladus: 'europa', triton: 'neptune', charon: 'pluto', phobos: 'rock', deimos: 'rock', eris: 'pluto', haumea: 'pluto', makemake: 'pluto', 'sao-choi-67p': 'rock' };
const QUIET = { walk: 0.45, pano: 0.45, cloud: 0.45, fx: 0.7 }; // cảnh có tiếng riêng (đi bộ, phố 360°…) thì nhạc nhỏ lại
export function createPlanetMusic() {
  let T = null, on = true, scene = 'system', id = null, want = false, duckF = 1, loading = null;
  try { on = JSON.parse(localStorage.getItem('vt-set') || '{}').sound !== false; } catch (e) { on = true; }
  const load = (src) => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.append(s); });
  const ready = () => loading || (loading = (async () => {
    window.TH = window.TH || {};
    await load(BASE + 'th-music-scenes.js'); await load(BASE + 'th-music-synth.js'); await load(BASE + 'th-music.js'); await load(HERE + 'vt-planet-scenes.js');
    T = window.TH; return T;
  })().catch(() => null));
  const key = () => (scene === 'intro' ? null : scene === 'earth' || scene === 'country' ? 't3' : (id && KEY[id]) || 'lab');
  async function sync() {
    if (!want) return; const t = await ready(); if (!t || !t.music) return; const k = key();
    // duckF = 0 (nghe tiếng thật): dừng hẳn nhạc (engine tự mờ 0,4 s); đặt mức trước khi start để không loé
    if (!on || !k || document.hidden || duckF === 0) { if (t.music.isOn()) t.music.stop(); return; }
    t.music.scene(k); if (t.music.duck) t.music.duck(duckF * (QUIET[scene] || 1)); if (!t.music.isOn()) t.music.start();
  }
  const arm = () => { want = true; sync(); };
  ['pointerdown', 'keydown', 'touchend'].forEach((ev) => addEventListener(ev, arm, { capture: true, once: true }));
  addEventListener('vt:scene', (e) => { const d = e.detail || {}; scene = d.scene || 'system'; id = d.id || null; sync(); });
  addEventListener('vt:settings', (e) => { if (e.detail && 'sound' in e.detail) { on = !!e.detail.sound; sync(); } });
  document.addEventListener('visibilitychange', sync);
  const last = window.__vtLastScene; if (last) { scene = last.scene || 'system'; id = last.id || null; }
  return { duck(f) { duckF = f; sync(); } };
}

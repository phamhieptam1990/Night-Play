// Hiện tượng "Núi lửa": địa cầu có chấm đỏ phát sáng cho ~30 núi lửa nổi tiếng (Smithsonian GVP), chạm/chọn -> bay tới -> cảnh 3D phun trào (MÔ PHỎNG, đứng ở khoảng cách an toàn, có âm thanh ầm ì).
import { fx } from './vt-fx.js';
import { createGlobeScene } from './vt-fx-season-globe.js';
import { createDots } from './vt-fx-volcano-dots.js';
import { createVolcanoScene } from './vt-fx-volcano-scene.js';
import { mountPanel, stampEvent } from './vt-fx-weather-ui.js';
import { L, lang } from './vt-fx-i18n.js';

const FAMOUS = ['etna', 'fuji', 'kilauea', 'krakatau', 'eyjafjallajokull', 'vesuvius'];
let S = null, data = null;
const load = () => data || (data = fetch('data/volcanoes.json').then((r) => r.json()).catch(() => ({ volcanoes: [] })));
const fmtN = (n) => n.toLocaleString(lang() === 'en' ? 'en-GB' : 'vi-VN');
const lastTxt = (y) => (y == null ? '' : y < 0 ? L({ vi: 'trước CN ' + (-y), en: -y + ' BCE' }) : String(y));
const valTxt = (y) => (y == null ? '' : L({ vi: 'phun ' + lastTxt(y), en: 'erupted ' + lastTxt(y) }));
const TX = { fam: { vi: 'Nổi tiếng', en: 'Famous' }, other: { vi: 'Các núi lửa khác', en: 'Other volcanoes' }, chip: { vi: 'Núi lửa', en: 'Volcanoes' },
  tap: { vi: 'Chạm một chấm đỏ hoặc chọn trong danh sách.', en: 'Tap a red dot or pick from the list.' } };
const rowsOf = (list) => { const fam = FAMOUS.map((id) => list.find((v) => v.id === id)).filter(Boolean), rest = list.filter((v) => !FAMOUS.includes(v.id)).sort((a,
  b) => a.name.en.localeCompare(b.name.en));
  const row = (v) => ({ id: v.id, title: v.name, sub: { vi: L(v.country) + ' · ' + fmtN(v.elev) + ' m', en: L(v.country) + ' · ' + fmtN(v.elev) + ' m' }, val: valTxt(v.last) });
    return [{ sec: TX.fam }, ...fam.map(row), { sec: TX.other }, ...rest.map(row)]; };
const byId = (id) => S.list.find((v) => v.id === id);

function info(v) { const t = v.type ? L(v.type) + ' · ' : '';
  return L(v.name) + ' · ' + t + L(v.country) + ' · ' + fmtN(v.elev) + ' m · ' + L({ vi: 'phun gần nhất (GVP): ', en: 'last eruption (GVP): ' }) + lastTxt(v.last); }
function generic(v) { return { vi: (v.type ? 'Núi lửa dạng ' + v.type.vi : 'Núi lửa') + ' ở ' + v.country.vi + ', cao ' + fmtN(v.elev) + ' m. Cảnh phun trào là mô phỏng.',
  en: (v.type ? 'A ' + v.type.en : 'A volcano') + ' in ' + v.country.en + ', ' + fmtN(v.elev) + ' m high. The eruption is a simulation.' }; }
function refresh() { if (!S) return; const g = S.mode === 'globe';
  S.panel.setChip(g ? { vi: TX.chip.vi + ' (' + S.list.length + ')', en: TX.chip.en + ' (' + S.list.length + ')' } : S.sel.name);
  S.panel.setNote(g ? TX.tap : (S.sel.desc || generic(S.sel))); S.panel.setRows(rowsOf(S.list), S.sel && S.sel.id); fx.status({ text: statusText(), time: Date.now() }); }
function statusText() { if (!S) return ''; if (S.mode === 'globe') return L({ vi: S.list.length + ' núi lửa đang theo dõi · chấm đỏ = núi lửa · nguồn Smithsonian GVP',
  en: S.list.length + ' volcanoes · red dots · source Smithsonian GVP' });
  const km = S.c ? Math.round(S.c.view.camera.position.length() * 0.1) : 0;
  return info(S.sel) + ' · ' + L({ vi: 'MÔ PHỎNG · bạn đứng cách miệng ~' + km + ' km (an toàn, tỉ lệ cảnh không thật)',
    en: 'SIMULATION · you stand ~' + km + ' km from the crater (safe; scene scale is not real)' }); }
async function toCone(v) {
  if (!S || S.busy) return; S.busy = true; const ctx = S.ctx; S.sel = v; S.dots.select(S.list.indexOf(v)); S.g.fly(v.ll[0], v.ll[1], 1.55);
    stampEvent('nui-lua-' + v.id, 'Núi lửa ' + v.name.vi, 'Volcano ' + v.name.en);
  await new Promise((r) => setTimeout(r, ctx.motion() ? 900 : 0)); if (!S) return; if (ctx.motion()) { ctx.fade(true); await new Promise((r) => setTimeout(r, 360)); if (!S) return; }
  if (S.c) S.c.dispose(); S.c = createVolcanoScene(ctx, v); S.mode = 'cone'; refresh(); ctx.fade(false); S.busy = false; const f = fx.active; if (f) { f.view = 'cone';
    dispatchEvent(new CustomEvent('vt:fx-view', { detail: { id: 'cone' } })); }
}
async function toGlobe() {
  if (!S || S.busy || S.mode === 'globe') return; S.busy = true; const ctx = S.ctx; if (ctx.motion()) { ctx.fade(true); await new Promise((r) => setTimeout(r, 300)); if (!S) return; }
  if (S.c) { S.c.dispose(); S.c = null; } S.mode = 'globe'; S.g.fly(S.sel.ll[0], S.sel.ll[1], 3.6); refresh(); ctx.fade(false); S.busy = false;
}
fx.register('nui-lua', {
  group: 'geo', real: false, title: { vi: 'Núi lửa phun trào', en: 'Erupting volcanoes' },
  blurb: { vi: 'Chấm đỏ trên địa cầu là các núi lửa thật (Smithsonian GVP); chọn một núi để xem cảnh phun trào mô phỏng từ khoảng cách an toàn.',
    en: 'Red dots are real volcanoes (Smithsonian GVP); pick one to watch a simulated eruption from a safe distance.' },
  views: () => [{ id: 'globe', label: { vi: 'Địa cầu', en: 'Globe' } }, { id: 'cone', label: { vi: 'Miệng núi lửa', en: 'Crater' } }],
  setView(id) { if (!S) return; if (id === 'globe') toGlobe(); else toCone(S.sel || byId('etna') || S.list[0]); },
  async enter(ctx, opts) {
    const d = await load(), list = d.volcanoes; S = { ctx, list, mode: 'globe', sel: null, busy: false, c: null, seen: 0 };
    S.g = await createGlobeScene(ctx, { dist: 3.4, pitch: 0.4 }); S.dots = createDots(S.g.globe.earth, list); S.g.fly(20, 100, 3.4);
    S.panel = mountPanel({ title: TX.chip, onPick: (id) => toCone(byId(id)) }); S.panel.show(true); S.g.tap((p) => { if (S.mode !== 'globe' || S.busy) return;
      const i = S.dots.nearest(p, Math.max(0.045, 0.014 * S.g.st.dist)); if (i >= 0) toCone(list[i]); });
    refresh(); const start = opts.id ? byId(opts.id) : null; if (start) { S.g.fly(start.ll[0], start.ll[1], 2); setTimeout(() => toCone(start), 600); }
  },
  update(dt, t, ctx) { if (!S) return; if (S.mode === 'globe') { S.g.setDate(new Date()); S.g.update(dt); S.dots.tick(dt); } else if (S.c) S.c.update(dt); },
  render() { if (!S) return false; return S.mode === 'cone' && S.c ? S.c.render() : S.g.render(); },
  status: statusText,
  exit() { if (!S) return; if (S.c) S.c.dispose(); S.dots.dispose(); S.g.dispose(); S.panel.dispose(); S = null; }
});
export const _volcano = () => S;

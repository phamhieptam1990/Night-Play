// Khung hiện tượng đặc biệt (W6). Đăng ký: __vt.fx.register(id, { group:'sky'|'weather'|'geo'|'planet', real:true|false, title:{vi,en}, blurb:{vi,en},
//   enter(ctx, opts, fx), exit(ctx), update?(dt,t,ctx,clock), render?(ctx)->true nếu tự vẽ, items?():Promise<[{date,title,sub,opts,real?}]>, when?():Date[],
//   views?(opts):[{id,label}], setView?(id), status?():string, probe?():Promise<boolean> }).
// Chạy: vt:go {scene:'fx', id, opts} (hoặc fx.start). Thoát: vt:back. Đồng hồ mô phỏng dùng chung: fx.clock {date, rate, playing, min, max}.
import { ephemReady } from './vt-ephem.js';

export const GROUPS = ['sky', 'weather', 'geo', 'planet'];
const reg = new Map(),
  emit = (n, d) => dispatchEvent(new CustomEvent(n, { detail: d }));
export const clock = { date: new Date(), rate: 1, playing: false, min: null, max: null };
let cur = null,
  ctxR = null,
  bound = false,
  lastSt = 0;

export const fx = {
  GROUPS,
  clock,
  register(id, def) {
    reg.set(id, { id, ...def });
    emit('vt:fx-registered', { id });
  },
  get: (id) => reg.get(id),
  list: (g) => [...reg.values()].filter((d) => !g || d.group === g),
  get active() {
    return cur;
  },
  start: (id, opts) => emit('vt:go', { scene: 'fx', id, opts }),
  stop: () => emit('vt:back'),
  status: (s) => emit('vt:fx-status', s),
  setView(id) {
    if (cur && cur.def.setView) {
      cur.def.setView(id, ctxR);
      cur.view = id;
      emit('vt:fx-view', { id });
    }
  },
  seek(ms) {
    clock.date = new Date(clock.min != null ? Math.max(clock.min, Math.min(clock.max, ms)) : ms);
  },
  async probeAll() {
    const o = {};
    await Promise.all(
      [...reg.values()].map(async (d) => {
        o[d.id] = d.probe ? await d.probe().catch(() => false) : true;
      })
    );
    return o;
  }
};

function bind() {
  const sc = window.__vt && window.__vt.scenes;
  if (!sc) return setTimeout(bind, 150);
  if (bound) return;
  bound = true;
  window.__vt.fx = fx;
  sc.register('fx', {
    async enter(ctx, d) {
      const def = reg.get(d.id);
      if (!def) return;
      ctxR = ctx;
      await ephemReady;
      if (ctx.state === 'pano') ctx.pano.setGyro(false);
      if (!ctx.motion()) ctx.fade(false);
      else {
        ctx.fade(true);
        await new Promise((r) => setTimeout(r, 360));
      }
      ctx.setState('fx');
      Object.assign(clock, { date: new Date(), rate: 1, playing: false, min: null, max: null });
      cur = { def, id: d.id, opts: d.opts || {}, t0: performance.now(), stamped: false, view: null };
      try {
        await def.enter(ctx, cur.opts, fx);
      } catch (e) {
        console.error('fx', d.id, e);
      }
      if (!ctx.motion()) clock.playing = false; // giảm chuyển động: không tự chạy, người dùng bấm Chạy hoặc kéo thanh thời gian
      const v = def.views ? def.views(cur.opts) : [];
      if (v.length) cur.view = cur.opts.view && v.some((x) => x.id === cur.opts.view) ? cur.opts.view : v[0].id;
      emit('vt:scene', { scene: 'fx', id: d.id });
      emit('vt:fx-start', { id: d.id, group: def.group, real: def.real, title: def.title, blurb: def.blurb, views: v });
      ctx.fade(false);
    },
    async exit(ctx) {
      const c = cur;
      cur = null;
      if (!c) return;
      try {
        c.def.exit && c.def.exit(ctx);
      } catch (e) {
        console.error(e);
      }
      emit('vt:fx-stop', { id: c.id });
    },
    update(dt, t, ctx) {
      if (!cur) return;
      if (clock.playing) {
        let ms = clock.date.getTime() + dt * 1000 * clock.rate;
        if (clock.max != null && ms >= clock.max) {
          ms = clock.max;
          clock.playing = false;
          emit('vt:fx-clock', {});
        }
        clock.date = new Date(ms);
      }
      if (cur.def.update) cur.def.update(dt, t, ctx, clock);
      if (!cur.stamped && performance.now() - cur.t0 > 12000) {
        cur.stamped = true;
        const p = window.vtPassport;
        if (p && p.stamp) p.stamp('event', 'fx-' + cur.id, { name: cur.def.title, glyph: cur.def.group === 'sky' ? 'sun' : 'spark' });
      }
      const n = performance.now();
      if (n - lastSt > 500) {
        lastSt = n;
        if (cur.def.status) emit('vt:fx-status', { text: cur.def.status(), time: clock.date.getTime() });
      }
    },
    render(ctx) {
      return !!(cur && cur.def.render && cur.def.render(ctx));
    }
  });
  const h = location.hash;
  if (/^#fx-/.test(h)) import('./vt-fx-all.js').then(() => setTimeout(() => fx.start(h.slice(4), hashOpts()), 700));
}
const hashOpts = () => {
  const q = new URLSearchParams(location.search),
    o = {};
  for (const k of ['view', 'at', 'lat', 'lon', 'shower', 'play']) if (q.has(k)) o[k] = q.get(k);
  return o;
};
bind();

// Bộ đăng ký cảnh: module ngoài (vd. js/vt-scene-earth.js) cắm cảnh mới mà không sửa vt-main.
// __vt.scenes.register(name, { enter(ctx, detail), exit(ctx), update(dt, t, ctx), render(ctx) -> true nếu tự vẽ }).
// vt:go {scene:name} với name đã đăng ký -> thoát cảnh đang chạy, enter(). Cảnh dựng sẵn (system/body/pano/intro) thoát cảnh đăng ký qua leave().
export function createScenes(ctx) {
  const reg = {}; let active = null, busy = false;
  const api = {
    register(name, impl) { reg[name] = impl; },
    has: (n) => !!reg[n],
    get active() { return active; },
    async go(name, detail) { if (busy) return; busy = true; try { await api.leave(); active = name; await (reg[name].enter && reg[name].enter(ctx, detail || {})); } finally { busy = false; } },
    async leave() { if (!active) return; const a = active; active = null; if (reg[a].exit) await reg[a].exit(ctx); },
    update(dt, t) { if (active && reg[active].update) reg[active].update(dt, t, ctx); },
    render() { return !!(active && reg[active].render && reg[active].render(ctx) !== false); },
  };
  return api;
}

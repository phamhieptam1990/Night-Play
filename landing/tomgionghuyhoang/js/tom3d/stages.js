// Các cảnh tự dựng (chặng 2–5): dựng dần khi gần tới, hiện/ẩn theo p.
import { makeLarvae } from './st-larvae.js';
import { makePL } from './st-pl.js';
import { makeTransport } from './st-transport.js';
import { makePond } from './st-pond.js';
import { presence } from './poses.js';

const MAKERS = { 2: makeLarvae, 3: makePL, 4: makeTransport, 5: makePond };

export function makeStages(scene, warm) {
  const built = {};
  function build(k) {
    if (built[k]) return built[k];
    const fade = { value: 1 }, s = MAKERS[k](fade);
    s.fade = fade;
    scene.add(s.group);
    built[k] = s;
    warm(s.group);
    return s;
  }
  let timer = 0, queue = [2, 3, 4, 5];
  return {
    /** dựng trước từng cảnh lúc rảnh để cuộn không khựng */
    prebuild() {
      const next = () => {
        const k = queue.shift();
        if (!k) return;
        build(k);
        timer = setTimeout(next, 260);
      };
      timer = setTimeout(next, 900);
    },
    update(dt, p, portrait) {
      for (const k of [2, 3, 4, 5]) {
        const show = presence(p, k);
        if (show <= 0.004) { if (built[k]) built[k].group.visible = false; continue; }
        const s = build(k);
        s.group.visible = true;
        s.fade.value = show;
        // vào/ra từ phía xa để hai cảnh không chồng lên nhau
        // cảnh đã qua trôi sang trái, cảnh sắp tới vào từ phải
        s.group.position.set((p > k ? -1 : 1) * (1 - show) * 3.5, 0, -(1 - show) * (k >= 4 ? 2.5 : 5));
        s.update(dt, p, show, portrait);
      }
    },
    dispose() { clearTimeout(timer); queue = []; },
  };
}

// Bạn đồng hành trấn an khi bé vào vùng tối: khi vừa vượt ngưỡng (và dừng tay một chút) thì nói một câu, lần lượt đổi câu.
// createReassure({ voice, ids: [...], threshold, kid: () => bool, busy: () => bool, face: nút linh vật })
export function createReassure({ voice, ids, threshold, kid, busy, face = null }) {
  let inside = false, next = 0, timer = 0, last = -1e9;
  return {
    setDepth(d) {
      const dark = d >= threshold;
      if (!dark) { inside = false; clearTimeout(timer); return; }
      if (inside) return;
      clearTimeout(timer);
      timer = setTimeout(() => {
        inside = true;
        if (!kid() || busy() || document.hidden || performance.now() - last < 45000) return;
        last = performance.now();
        const id = ids[next++ % ids.length];
        face?.classList.add('kp-talking');
        voice.say(id).then(() => face?.classList.remove('kp-talking'));
      }, 900);
    }
  };
}

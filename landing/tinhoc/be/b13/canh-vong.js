/* Cảnh 4: vòng lặp sai số. Robot đi quá bông hoa hoặc chưa tới; bé vặn lại số rồi chạy. */
import { key3d, arrowArt } from "../core/nut3d.js";
import { ring, dial, count, LEAN } from "../core/vong.js";
import { makeRobot } from "../core/robot.js";
import { prize } from "../core/san.js";
import { bug } from "../core/bo.js";
import { shape } from "../core/world.js";
import { stand } from "../b11/vuon.js";

const G = -0.73;
const ROUND = [{ goal: 3, n: 5 }, { goal: 4, n: 2 }];

export function s4(ctx) {
  const tall = ctx.portrait;
  ctx.frame(tall ? [-1.92, G, -0.6, 1.92, 3.6, 0.6] : [-3.1, G + 0.1, -0.5, 3.1, 2.75, 0.5], { yaw: 0, pitch: LEAN, lift: 0 }, true, { san: true, gon: true });
  const st = ctx.mem("s4", () => ({ round: 0 }));
  const gap = tall ? 0.62 : 0.95, floor = tall ? 2.0 : 1.35;
  const x = (i) => (i - 2.5) * gap;
  ctx.add(stand(gap * 5 + 0.55, floor, G), 0, 0, -0.2);
  ctx.add(shape((b) => {
    for (let i = 0; i < 6; i++) b.cyl(x(i), floor + 0.025, 0, gap * 0.4, gap * 0.4, 0.05, i ? "#c3ee97" : "#ffd98a", { seg: 24 });
  }));
  const now = () => ROUND[Math.min(st.round, 1)];
  const flower = ctx.add(prize("hoa"), x(now().goal), floor, -0.3);
  flower.scale.setScalar(1.1);
  const robot = makeRobot(ctx, [x(st.round >= 2 ? now().goal : 0), floor + 0.05, 0.05], tall ? 0.62 : 0.8);
  const lx = tall ? 0 : -2.2, ly = tall ? 0.95 : 0.25;
  const loop = ctx.add(ring(0.72), lx, ly, 0);
  const card = ctx.add(key3d(0.82, 0.82, "#39b6e8", arrowArt("phai"), LEAN), lx, ly, 0.1);
  ctx.touch.add({ key: "lenh", obj: card, r: 0.42, box: [0.82, 0.8], label: "Lệnh đi một bước trong vòng lặp", bob: false, chong: true, tap: () => ctx.squash(card, 0.15) });
  /* con bọ ngồi trên vòng lặp khi số còn sai */
  const critter = ctx.add(bug(), lx + 0.55, ly + 0.45, 0.2);
  critter.scale.setScalar(0.55);
  critter.visible = st.round < 2;
  let turning = false;
  ctx.tick((dt, t) => {
    critter.userData.wiggle(t);
    if (turning) loop.userData.spin.rotation.z -= dt * 4.5;
  });
  const d = dial(ctx, { name: "v4", start: ROUND[0].n, x: tall ? 0 : 0.75, y: tall ? -0.25 : 0.18, z: 0.4, async onPlay(n) {
    if (st.round >= 2) return;
    const { goal } = now();
    turning = true;
    robot.put([x(0), floor + 0.05, 0.05]);
    for (let k = 0; k < n; k++) {
      ctx.say(count(k));
      d.show(k + 1);
      ctx.sfx.tick();
      await robot.hop([x(k + 1), floor + 0.05, 0.05], 440);
      await ctx.voiceDone();
      if (!ctx.alive()) return;
    }
    turning = false;
    if (n !== goal) {
      ctx.say(n > goal ? "qua" : "ngan");
      ctx.sfx.meow();
      await robot.shake(700);
      await ctx.voiceDone();
      if (!ctx.alive()) return;
      return robot.hop([x(0), floor + 0.05, 0.05], 600, 0.7);
    }
    st.round++;
    if (st.round < 2) ctx.keep.v4.n = ROUND[1].n;
    ctx.sfx.win();
    robot.cheer();
    ctx.say("vua");
    ctx.squash(flower, 0.35);
    await ctx.fly(critter, [lx + 1.3, ly + 1.4, 0.2], 800, 0.5);
    critter.visible = false;
    await ctx.voiceDone();
    if (!ctx.alive()) return;
    if (st.round >= 2) return ctx.done();
    await ctx.sleep(500);
    d.show(ROUND[1].n);
    flower.position.x = x(ROUND[1].goal);
    robot.put([x(0), floor + 0.05, 0.05]);
    critter.position.set(lx + 0.55, ly + 0.45, 0.2);
    critter.visible = true;
    ctx.say("s4b");
  } });
  if (st.round >= 2) ctx.done();
  ctx.say(st.round === 1 ? "s4b" : "s4");
  ctx.touch.hint(() => !d.busy && st.round < 2 && [d.n > now().goal ? "tru" : d.n < now().goal ? "cong" : "chay"]);
}

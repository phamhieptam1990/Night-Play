/* Cảnh 3: chia việc cho ba vai (lập trình). Cảnh 4: thử app hay giao luôn (kiểm thử). */
import { ROLES, TASKS, assigned, rolesOk, wrongTasks } from "./rules.js";

export const teamAct = (world) => ({
  title: "Chia việc cho đội",
  reset(S) { S.roles = {}; },
  render(api) {
    const S = api.S, n = assigned(S), task = TASKS.find((t) => !S.roles[t.id]), last = TASKS[n - 1];
    api.view(world.box(true), world.view);
    if (task) {
      const picked = last && S.roles[last.id];
      world.show({ team: picked ? { [picked]: "happy" } : {}, task: task.short, kicker: `Việc ${n + 1}/3, giao cho ai?` });
      api.say(picked ? ROLES[picked].says : "Ba người, ba vai. Việc này của ai?");
      api.bar(task.t, Object.entries(ROLES).map(([id, r]) => ({ k: "r-" + id, label: r.name, wide: true,
        fn: () => { S.roles[task.id] = id; api.render(); } })));
      return;
    }
    const ok = rolesOk(S), bad = wrongTasks(S);
    const mood = {};
    for (const id in ROLES) mood[id] = ok ? "happy" : bad.some((t) => S.roles[t.id] === id) ? "sad" : "think";
    world.show({ team: mood, task: ok ? "Kịp thứ Sáu ✓" : "Trễ hạn !", kicker: ok ? "Đúng người, đúng việc" : "Giao nhầm người" });
    api.say(ok ? "Đúng người đúng việc: kịp hạn!" : `Trễ hạn! “${bad[0].short}” giao nhầm người.`);
    if (ok) api.good(); else api.bad();
    api.bar(ok ? "Quản trị dự án lo cả quá trình, từ đầu tới cuối." : `Việc đó hợp với: ${ROLES[bad[0].who].name}.`, [
      { k: "back", label: "Chia lại", tone: "back", fn: api.rewind },
      { k: "next", label: "Thử app", tone: "main", fn: () => api.go(3) },
    ]);
    api.finish();
  },
});

export const testAct = (world) => ({
  title: "Thử app trước khi giao",
  reset(S) { S.test = ""; },
  render(api) {
    const S = api.S, set = (v) => { S.test = v; api.render(); };
    api.view(world.box(false), world.view);
    const data = { screen: S.screen };
    const next = { k: "next", label: "Đi cài cho cô", tone: "main", fn: () => api.go(4) };
    if (!S.test) {
      world.show({ screen: "app", data, co: "think", em: "happy" });
      api.say("Viết mã xong! Giao cô luôn chưa?");
      return api.bar("Kiểm thử: chạy thử để tìm và bỏ lỗi.", [
        { k: "test", label: "Chạy thử trước đã", wide: true, fn: () => { api.bad(); set("bug"); } },
        { k: "skip", label: "Giao luôn cho kịp", wide: true, fn: () => { api.bad(); set("skip"); } },
      ]);
    }
    if (S.test === "bug") {
      world.show({ screen: "bug", co: "wow", em: "wow" });
      api.say("Bắt được lỗi: chưa ai đặt mà chia cho 0!");
      return api.bar("May là thấy lúc này, chưa phải giờ ra chơi.", [
        { k: "fix", label: "Sửa lỗi rồi thử lại", tone: "main", wide: true, fn: () => { api.good(); set("ok"); } },
      ]);
    }
    if (S.test === "ok") {
      world.show({ screen: "tested", co: "happy", em: "happy" });
      api.say("Sửa xong, đối chiếu thiết kế: khớp!");
      api.bar("Thử kĩ rồi mới đưa cho người dùng.", [{ k: "back", label: "Tua lại", tone: "back", fn: api.rewind }, next]);
      return api.finish();
    }
    world.show({ screen: "crash", crash: true, co: "sad", em: "sad", crowd: 4, crowdMood: "sad" });
    api.say("Ra chơi, cả trường bấm một lúc: app sập!");
    api.bar("Lỗi không ai thử trước, giờ ai cũng thấy.", [
      { k: "back", label: "Tua lại, thử trước", tone: "back", fn: api.rewind },
      { k: "next", label: "Cứ đi tiếp", fn: () => api.go(4) },
    ]);
    api.finish();
  },
});

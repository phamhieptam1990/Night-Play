/* Chạy đúng đoạn Python bằng core/py.js rồi diễn từng bước lên sân + phòng kính (scope-world). Giá trị, tên lỗi, dòng in
   đều lấy từ trình chạy, không viết tay. hook(bước) cho cảnh chen thao tác (chờ chạm, tia nhìn...); trả false = bỏ dở. */
import { run, createProgram } from "./py.js";

export const declared = (src) => new Set([...src.matchAll(/^\s*global (\w+)/gm)].map((m) => m[1]));
const paramsOf = (src, fn) => (new RegExp(`def ${fn}\\(([^)]*)\\)`).exec(src)?.[1] || "").split(",").map((s) => s.trim()).filter(Boolean);

export async function replay(world, src, { mark = () => {}, live = () => true, wait = () => null, hook, sfx } = {}) {
  const res = run(src, { host: {} }), prog = createProgram(src, { host: {} }), globals = declared(src);
  for (;;) {
    const s = prog.next(), inside = s.type === "step" && s.depth > 0;
    if (world.open && !inside) {
      await world.closeRoom();
      sfx?.swoosh?.();
      await wait(380);
    }
    if (!live()) return null;
    if (s.type !== "step") break;
    mark(s.line);
    const { name, args, text } = s.act;
    if (name === "enter") {
      await world.openRoom(args[0]);
      paramsOf(src, args[0]).forEach((p, i) => world.put("in", p, args[i + 1]));
      sfx?.clack?.(1);
    } else if (name === "assign") {
      const [v, value] = args, out = !s.depth || globals.has(v);
      if (s.depth && out) await world.reach(v);
      if (!live()) return null;
      world.put(out ? "out" : "in", v, value);
      sfx?.tick?.();
    } else if (name === "print") world.print(text);
    if (hook && (await hook(s, res)) === false) return null;
    if (!live()) return null;
    await wait(480);
  }
  if (res.error) world.error(res.error.split(":")[0]);
  return res;
}

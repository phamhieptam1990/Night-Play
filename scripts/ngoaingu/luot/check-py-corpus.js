/* Mã lấy từ bài gốc lớp 10 (b16–b32) và từ kịch bản docs/tinhoc-v3. */
import fs from "node:fs";

export function corpus(root) {
  const lessons = {};
  const TH = { defineLesson: (id, o) => (lessons[id] = o) };
  for (let i = 16; i <= 32; i++) {
    const file = `${root}/landing/tinhoc/lop-10/lessons/b${i}.js`;
    /* tệp bài chỉ gọi TH.defineLesson; nạp bằng vm để khỏi cần trình duyệt */
    vm.runInNewContext(fs.readFileSync(file, "utf8"), { TH });
  }
  const code = [], other = [];
  const walk = (o, path, input) => {
    if (typeof o === "string") {
      const key = path[path.length - 1];
      if (key === "code") code.push({ src: o, input, from: path.join(".") });
      else if (/[=(]/.test(o)) other.push({ src: o, input, from: path.join(".") });
    } else if (o && typeof o === "object") {
      for (const [k, v] of Object.entries(o)) walk(v, [...path, k], typeof o.input === "string" ? o.input : input);
    }
  };
  for (const [id, o] of Object.entries(lessons)) walk(o, [id]);
  for (const name of fs.readdirSync(`${root}/docs/tinhoc-v3`).filter((f) => f.endsWith(".md"))) {
    const text = fs.readFileSync(`${root}/docs/tinhoc-v3/${name}`, "utf8");
    let n = 0;
    for (const m of text.matchAll(/```python\n([\s\S]*?)```/g)) code.push({ src: m[1], from: `${name} khối ${++n}` });
    for (const m of text.matchAll(/`([^`\n]*[=(][^`\n]*)`/g)) other.push({ src: m[1], from: `${name} trong dòng` });
  }
  return { code, other };
}
import vm from "node:vm";

/* Gọi AI nhập vai (server/roleplay.js). Lỗi / hết hạn mức → ném lỗi để giao diện chuyển chế độ kịch bản. */
export async function post(path, body) {
  const ctl = new AbortController(),
    to = setTimeout(() => ctl.abort(), 12000);
  try {
    const r = await fetch("/api/roleplay/" + path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), signal: ctl.signal });
    if (!r.ok) throw new Error("http " + r.status);
    return await r.json();
  } finally {
    clearTimeout(to);
  }
}
/* mô tả tình huống gửi cho AI (luôn tiếng Anh để AI hiểu rõ; AI không nhận dữ liệu cá nhân nào) */
export const briefOf = (sit) => ({
  title: sit.te || sit.t,
  situation: sit.ste || sit.st,
  role: "the other person in this scene (the learner is the person described as 'you')",
});

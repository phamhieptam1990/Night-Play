/* Token PHIÊN của AI nhập vai (server/roleplay-session.js): vào khung chat thì xin một token có chữ ký + hết hạn, gửi kèm mỗi lượt (header x-rp-session).
   Gọi API mà không có token hợp lệ thì server từ chối. Xin token = GET thử thách → giải (hash có 14 bit 0 ở đầu, ~0,3 s) → POST nghiệm.
   Cần WebCrypto (https hoặc localhost); không có thì không xin được token và trang tự chạy chế độ cơ bản. Luôn resolve (không chặn màn chào). */
let tok = null,
  exp = 0,
  pending = null;
export const sessionHeader = () => (tok && Date.now() < exp ? { "x-rp-session": tok } : {});

const lead0 = (h, bits) => {
  let n = 0;
  for (const b of h) {
    if (b === 0) {
      n += 8;
      continue;
    }
    n += Math.clz32(b) - 24;
    break;
  }
  return n >= bits;
};
async function solve(ch, bits) {
  const enc = new TextEncoder(),
    STEP = 256;
  for (let base = 0; base < 5e6; base += STEP) {   // theo lô để bớt chi phí await từng hash
    const hs = await Promise.all(Array.from({ length: STEP }, (_, i) => crypto.subtle.digest("SHA-256", enc.encode(ch + ":" + (base + i)))));
    for (let i = 0; i < STEP; i++) if (lead0(new Uint8Array(hs[i]), bits)) return base + i;
  }
  return null;
}
async function acquire() {
  try {
    if (!(window.crypto && crypto.subtle)) return null;
    const c = await fetch("/api/roleplay/session");
    if (!c.ok) return null;
    const j = await c.json();
    if (j.off) return null;   // server không đòi token
    const nonce = await solve(j.challenge, j.bits);
    if (nonce == null) return null;
    const r = await fetch("/api/roleplay/session", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ challenge: j.challenge, nonce }) });
    if (!r.ok) return null;
    const t = await r.json();
    tok = t.sid;
    exp = Date.now() + (t.ttl || 0) - 30000;   // trừ 30 s dự phòng đồng hồ lệch
    return tok;
  } catch (e) {
    return null;
  }
}
/* xin (hoặc dùng lại) token; force=true khi server báo token hỏng/hết hạn */
export function ensure(force) {
  if (!force && tok && exp - Date.now() > 60000) return Promise.resolve(tok);
  if (!pending) pending = acquire().finally(() => (pending = null));
  return pending;
}

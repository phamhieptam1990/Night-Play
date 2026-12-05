/* Token PHIÊN của AI nhập vai (server/roleplay-session.js): vào khung chat thì xin một token có chữ ký + hết hạn, gửi kèm mỗi lượt (header x-rp-session).
   Gọi API mà không có token hợp lệ thì server từ chối. Xin token = GET thử thách → giải (hash có 14 bit 0 ở đầu, ~0,3 s) → POST nghiệm.
   Cần WebCrypto (https hoặc localhost); không có thì không xin được token và trang tự chạy chế độ cơ bản. Luôn resolve (không chặn màn chào). */
const KEY = "ng-rp-sid";   // giữ token qua các lần tải lại trang (mỗi lần tải mà xin token mới thì mau chạm giới hạn token/giờ/IP → AI bị chặn → chế độ cơ bản)
let tok = null,
  exp = 0,
  pending = null;
try {
  const v = JSON.parse(localStorage.getItem(KEY) || "null");
  if (v && v.exp > Date.now() + 60000 && typeof v.tok === "string") ((tok = v.tok), (exp = v.exp));
} catch (e) {}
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
/* Cloudflare Turnstile: server báo `ts` (khoá công khai) thì lấy mã từ một widget gần như vô hình (chỉ hiện khi Cloudflare cần người thật bấm). Hết 20 s thì bỏ → không có token → chế độ cơ bản. */
let tsLoad = null;
const loadTs = () => (tsLoad = tsLoad || new Promise((ok, no) => {
  if (window.turnstile) return ok();
  const s = document.createElement("script");
  s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
  s.async = true;
  s.onload = () => ok();
  s.onerror = () => ((tsLoad = null), no(new Error("ts")));
  document.head.appendChild(s);
}));
async function turnstileToken(sitekey) {
  await loadTs();
  return new Promise((ok) => {
    const box = document.createElement("div");
    box.style.cssText = "position:fixed;left:50%;bottom:12px;transform:translateX(-50%);z-index:2000";
    document.body.appendChild(box);
    const done = (v) => {
      clearTimeout(to);
      try {
        window.turnstile.remove(id);
      } catch (e) {}
      box.remove();
      ok(v);
    };
    const to = setTimeout(() => done(null), 20000);
    const id = window.turnstile.render(box, { sitekey, appearance: "interaction-only", callback: (tok) => done(tok), "error-callback": () => done(null), "timeout-callback": () => done(null) });
  });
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
    const cf = j.ts ? await turnstileToken(j.ts) : undefined;   // chỉ khi server bật Turnstile
    if (j.ts && !cf) return null;
    const r = await fetch("/api/roleplay/session", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ challenge: j.challenge, nonce, cf }) });
    if (!r.ok) return null;
    const t = await r.json();
    tok = t.sid;
    exp = Date.now() + (t.ttl || 0) - 30000;   // trừ 30 s dự phòng đồng hồ lệch
    try {
      localStorage.setItem(KEY, JSON.stringify({ tok, exp }));
    } catch (e) {}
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

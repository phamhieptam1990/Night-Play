/* Cloudflare Worker: gom toàn bộ /api/* vào lõi API dùng chung (server/app.js), giống netlify/functions/api.js.
   File tĩnh do "assets" của Cloudflare phục vụ (xem wrangler.jsonc); chỉ /api/* mới vào Worker này. */
let core = null, loadErr = null;
/* Không nhớ lỗi nạp: nếu thiếu cấu hình thì mỗi request thử lại, nên nhập biến xong là chạy (không phải chờ instance mới). */
async function load() {
  if (core) return;
  loadErr = null;
  try { const m = await import("../server/app.js"); core = m.default || m; }
  catch (e) { loadErr = e; console.error("API load error:", e && e.message); }
}
const WANT = ["DATABASE_URL", "TOKEN_SECRET", "SEPAY_API_KEY", "BANK_BIN", "BANK_ACCOUNT", "BANK_ACCOUNT_NAME", "BANK_NAME", "ADMIN_KEY", "ORDER_TTL_MIN"];
const JSON_H = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "Referrer-Policy": "no-referrer", "X-Content-Type-Options": "nosniff" };

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    /* Link chơi hộ ngắn /h/<mã>#<khoá>: trả đúng trang help.html (trang tự đọc mã từ đường dẫn) */
    if (/^\/h\/[A-Za-z0-9_-]{8,22}\/?$/.test(url.pathname) && env.ASSETS) {
      let r = await env.ASSETS.fetch(new Request(url.origin + "/help.html", { redirect: "manual" }));
      for (let i = 0; i < 2 && r.status >= 300 && r.status < 400 && r.headers.get("location"); i++) r = await env.ASSETS.fetch(new Request(new URL(r.headers.get("location"), url.origin).href, { redirect: "manual" }));
      return new Response(r.body, { status: r.status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache", "Referrer-Policy": "no-referrer" } });
    }
    if (!url.pathname.startsWith("/api")) return env.ASSETS ? env.ASSETS.fetch(request) : new Response("Not found", { status: 404 });
    await load();
    /* Thông báo chỉ nêu TÊN biến bị thiếu/sai, không chứa giá trị (app.js tự ném lỗi như vậy). */
    if (loadErr) {
      /* chỉ nêu TÊN biến Worker đang thấy (không có giá trị) để biết biến nào đã vào, biến nào chưa */
      const seen = WANT.filter(k => env && env[k] !== undefined && env[k] !== "");
      return new Response(JSON.stringify({ error: "config", detail: String(loadErr.message || loadErr).slice(0, 200), seen }), { status: 500, headers: JSON_H });
    }
    const headers = {}; request.headers.forEach((v, k) => { headers[k.toLowerCase()] = v; });
    const bodyText = request.method === "GET" || request.method === "HEAD" ? "" : await request.text();
    const ip = request.headers.get("cf-connecting-ip") || String(headers["x-forwarded-for"] || "").split(",")[0].trim() || "unknown";
    globalThis.__cfCtx = ctx;   // để db.js đóng kết nối sau khi trả lời
    const r = await core.handle({ method: request.method, pathname: url.pathname, query: url.searchParams, headers, bodyText, ip });
    if (r.stream) {   // SSE thật: ghi từng đoạn khi route sinh ra (roleplay/turn); route khác không có r.stream nên giữ nguyên
      const it = r.stream[Symbol.asyncIterator](), enc = new TextEncoder();
      const body = new ReadableStream({
        async pull(c) {
          try { const n = await it.next(); if (n.done) c.close(); else c.enqueue(typeof n.value === "string" ? enc.encode(n.value) : n.value); }   // chuỗi (SSE) hoặc byte (âm thanh roleplay/tts)
          catch (e) { try { if (/audio/.test(r.type || "")) c.close(); else { c.enqueue(enc.encode("event: error\ndata: {\"fallback\":true,\"error\":\"ai_failed\"}\n\n")); c.close(); } } catch (x) {} }
        },
        cancel() {   // khách ngắt: huỷ ngay fetch Anthropic (it.return() có thể xếp hàng chờ nếu generator đang await)
          try { if (r.cancel) r.cancel(); } catch (e) {}
          try { it.return(); } catch (e) {}
        },
      });
      return new Response(body, { status: r.status, headers: { ...JSON_H, "Content-Type": r.type || "text/event-stream", "Cache-Control": "no-cache, no-store, no-transform", "X-Accel-Buffering": "no" } });
    }
    if (r.body instanceof Uint8Array) return new Response(r.body, { status: r.status, headers: { ...JSON_H, "Content-Type": r.type || "application/octet-stream" } });   // âm thanh (roleplay/tts)
    return new Response(r.type ? String(r.body) : JSON.stringify(r.body), { status: r.status, headers: { ...JSON_H, "Content-Type": r.type || JSON_H["Content-Type"] } });
  }
};

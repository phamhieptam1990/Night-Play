/* Lớp chắn API chống đọc/cào tự động. Dùng chung cho Cloudflare Worker, Netlify và server Node (gọi đầu handle()).
   Chặn: không có User-Agent, công cụ cào/HTTP thô (curl, python-requests, scrapy, headless...), trình duyệt gọi từ site khác (Sec-Fetch-Site: cross-site / Origin lạ).
   Bỏ qua: webhook ngân hàng (máy gọi máy, đã có khoá Apikey), localhost (để dev/kiểm thử). Đây là rào cản, không thay thế xác thực từng route. */
"use strict";
const BOT = /\b(curl|wget|python|requests|aiohttp|httpx|urllib|scrapy|go-http|java\/|okhttp|libwww|perl|ruby|php|node-fetch|undici|axios|got\b|postman|insomnia|httpie|headless|phantom|selenium|puppeteer|playwright|crawler|spider|scraper|bot\b|gpt|claude-web|ccbot|bytespider|petalbot|ahrefs|semrush|mj12)/i;
const SKIP = /^\/api\/webhook\//;
const deny = (why) => ({ status: 403, body: { error: "forbidden" }, type: undefined, why });
function check({ method, pathname, headers = {} }) {
  if (SKIP.test(pathname)) return null;
  const host = String(headers["host"] || headers["x-forwarded-host"] || "").toLowerCase();
  if (/^(localhost|127\.|\[::1\]|192\.168\.|10\.)/.test(host)) return null;
  const ua = String(headers["user-agent"] || "");
  if (ua.length < 8 || BOT.test(ua)) return deny("ua");
  const site = String(headers["sec-fetch-site"] || "").toLowerCase();
  if (site === "cross-site") return deny("cross");
  const origin = String(headers["origin"] || "");
  if (origin && method !== "GET" && method !== "HEAD") {
    try { if (host && new URL(origin).host.toLowerCase() !== host) return deny("origin"); } catch (e) { return deny("origin"); }
  }
  return null;
}
module.exports = { check };

"use strict";
/* Phần THUẦN (không I/O) của nhắc học Ngoại Ngữ: múi giờ, chuẩn hoá cài đặt, chọn ai cần nhắc, token huỷ đăng ký. Test: scripts/ngoaingu/test-ng-remind.js */
const DEF_TZ = "Asia/Ho_Chi_Minh", WINDOW_H = 4, LAPSE_DAYS = 14;

const okTz = (tz) => { try { new Intl.DateTimeFormat("en-CA", { timeZone: tz }); return true; } catch (e) { return false; } };
const cleanTz = (tz) => (typeof tz === "string" && tz.length <= 64 && okTz(tz) ? tz : DEF_TZ);
/* { day:'YYYY-MM-DD', hour:0-23 } của thời điểm ms theo múi giờ tz */
function localParts(ms, tz) {
  const p = {};
  for (const x of new Intl.DateTimeFormat("en-CA", { timeZone: cleanTz(tz), year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" }).formatToParts(new Date(ms))) p[x.type] = x.value;
  return { day: `${p.year}-${p.month}-${p.day}`, hour: +p.hour % 24 };
}
const prevDay = (day) => new Date(Date.parse(day + "T00:00:00Z") - 86400000).toISOString().slice(0, 10);
const int = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(Number(v) || 0)));

/* body client → cài đặt đã ép đúng hình; chỉ trả trường có mặt */
function cleanSettings(b) {
  const o = {};
  if (!b || typeof b !== "object") return o;
  if ("enabled" in b) o.enabled = b.enabled === true;
  if ("hour" in b) o.hour = int(b.hour, 0, 23);
  if ("tz" in b) o.tz = cleanTz(b.tz);
  if ("lang" in b) o.lang = b.lang === "en" ? "en" : "vi";
  if ("adult" in b) o.adult = b.adult === true;
  if ("due" in b) o.due = int(b.due, 0, 99999);
  if ("streak" in b) o.streak = int(b.streak, 0, 99999);
  return o;
}

/* hàng ng_remind (+ email) → null nếu KHÔNG nhắc lúc này, hoặc { kind:'streak'|'due'|'memory'|'plain', day }.
   Điều kiện: bật + đủ tuổi + có email; đúng khung giờ nhắc (giờ chọn → +WINDOW_H); chưa gửi hôm nay; chưa học hôm nay; chưa bỏ học quá LAPSE_DAYS ngày. */
function pick(row, now = Date.now()) {
  if (!row || !row.enabled || !row.adult || !row.email) return null;
  const tz = cleanTz(row.tz), here = localParts(now, tz);
  if (row.last_sent_day === here.day) return null;
  if (here.hour < row.hour || here.hour >= row.hour + WINDOW_H) return null;
  const last = row.last_study ? new Date(row.last_study).getTime() : 0;
  if (last && now - last > LAPSE_DAYS * 86400000) return null;
  const studied = last ? localParts(last, tz).day : "";
  if (studied === here.day) return null;
  if (row.streak > 0 && studied === prevDay(here.day)) return { kind: "streak", day: here.day };   // học hôm qua, hôm nay chưa: chuỗi sắp mất
  if (row.due > 0) return { kind: "due", day: here.day };
  return { kind: row.hasMemory ? "memory" : "plain", day: here.day };
}

/* token huỷ một chạm: "<userId>.<hmac>" (hmac do app.js, khoá bí mật của server) */
const unsubToken = (hmac, uid) => uid + "." + hmac("ng-remind-unsub:" + uid);
function readUnsub(hmac, safeEq, tok) {
  const s = String(tok || ""), i = s.lastIndexOf(".");
  if (i < 1) return "";
  const uid = s.slice(0, i);
  return /^[0-9a-f-]{36}$/i.test(uid) && safeEq(s, unsubToken(hmac, uid)) ? uid : "";
}
module.exports = { cleanTz, localParts, cleanSettings, pick, unsubToken, readUnsub, DEF_TZ, WINDOW_H, LAPSE_DAYS };

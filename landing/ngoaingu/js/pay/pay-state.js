/* Trạng thái + tiện ích chung của trang mua gói AI: ngôn ngữ, chu kỳ, bậc, phương thức; hàm gọi API. */
import { makeT } from "./pay-i18n.js";
export const $ = (id) => document.getElementById(id);
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
export const METHODS = [
  { id: "momo", name: "MoMo", c: "#A50064", tag: "M" },
  { id: "zalo", name: "ZaloPay", c: "#0068FF", tag: "Z" },
  { id: "vnpay", name: "VNPay QR", c: "#1B4DB1", tag: "VN" },
  { id: "bank", name: "VietQR / Bank", c: "#17734C", tag: "QR" },
];
export const st = { lang: "vi", cycle: "month", tier: 60, method: "bank", plans: [], on: false, why: "" };   // why: "" | "off" (máy chủ chưa bật gói) | "net" (không tải được bảng giá)
export const T = (k, v) => makeT(st.lang)(k, v);
export const vnd = (n) => Number(n).toLocaleString(st.lang === "vi" ? "vi-VN" : "en-US") + "đ";
export const fmtDate = (d) => new Date(d).toLocaleDateString(st.lang === "vi" ? "vi-VN" : "en-GB");
export const planId = () => "ngai" + st.tier + "_" + st.cycle;
export const plan = () => st.plans.find((p) => p.id === planId());
export const tiers = () => [...new Set(st.plans.map((p) => p.min))].sort((a, b) => a - b);
export const validEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
export async function api(path, opt = {}) {
  const r = await fetch("/api" + path, { ...opt, headers: { "Content-Type": "application/json", ...(opt.headers || {}) } });
  let d = {};
  try {
    d = await r.json();
  } catch (e) {}
  if (!r.ok) throw Object.assign(new Error(d.error || "http"), { status: r.status });
  return d;
}

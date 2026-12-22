// Đường bay máy quay màn mở màn: thấp sát mặt biển cạnh mũi tàu, lướt dọc thân, rồi kéo lên và lùi để lộ cả con tàu (điểm cuối = góc "side" của chế độ xem tự do).
// Bezier bậc 2 cho vị trí và điểm nhìn; thời gian do đồng hồ màn mở màn lái nên bỏ qua/vào giữa chừng đều đúng.
export const DUR = 11.5;
export const sm = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const bez = (a, m, c, u) => a.map((v, i) => (1 - u) * (1 - u) * v + 2 * (1 - u) * u * m[i] + u * u * c[i]);
const A = { p: [212, 3.4, 64], l: [126, 12, 0] }, M = { p: [78, 6.5, 112], l: [14, 22, 0] };
// kết thúc = góc side hiện tại của scene (đã go('side', true) trước khi gọi)
export function finalPose(scene) {
  const { st, target } = scene, cp = Math.cos(st.pitch);
  return { p: [target.x + Math.cos(st.yaw) * cp * st.dist, Math.max(3, target.y + Math.sin(st.pitch) * st.dist), target.z + Math.sin(st.yaw) * cp * st.dist], l: [target.x, target.y, target.z] };
}
// ngang (portrait: ít dải ngang hơn) giữ nguyên đường bay; chỉ dịch A ra xa hơn một chút cho mũi tàu lọt khung
export function poseAt(F, t, portrait) {
  const k = Math.min(1, Math.max(0, t / DUR)), u = k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k);
  const a = portrait ? { p: [A.p[0] + 30, A.p[1], A.p[2] + 18], l: A.l } : A;
  const p = bez(a.p, M.p, F.p, u), l = bez(a.l, M.l, F.l, u);
  const sway = (1 - u) * 0.28;
  p[1] += Math.sin(t * 0.9) * sway; l[1] += Math.sin(t * 0.7 + 1) * sway * 0.6; p[2] += Math.sin(t * 0.5) * sway * 2;
  return { p, l };
}
// giảm chuyển động: hai khung tĩnh (thấp sát mũi / toàn thân) cross-fade qua đen
export const stillPose = (F, i, portrait) => (i === 0 ? (portrait ? { p: [A.p[0] + 30, 4, A.p[2] + 18], l: A.l } : { p: [170, 4, 80], l: [110, 14, 0] }) : F);

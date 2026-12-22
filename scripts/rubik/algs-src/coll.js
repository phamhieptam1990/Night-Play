/* COLL tiêu biểu: [id, tên, thuật toán, độ khó]. Điều kiện: cạnh lớp cuối đã vàng; một alg xoay + hoán đủ 4 góc.
 * Họ COLL chuẩn = ca OLL góc (H, Pi, U, T, L, Antisune) kết hợp một hoán vị góc; dùng nhóm Niklas "L' U R U' L" quen thuộc.
 * Mỗi alg tìm được rồi kiểm tự động (check-algs.js) nên đúng ca; số ca COLL đầy đủ (42) không có ở đây. */
module.exports = [
  ['coll-anti-1', 'Antisune - hoán 3 góc (Niklas)', "R U R' U R U L' U R' U' L", 3],
  ['coll-anti-2', 'Antisune - hoán 3 góc (Niklas, dạng L)', "L' U R U' L U' R' U' R U' R'", 3],
  ['coll-anti-3', 'Antisune - hoán góc kèm Sune', "R U' L' U R' U' L R U R' U R U2 R'", 4],
  ['coll-pi-1', 'Pi - hoán 3 góc (Niklas)', "R' U2 R2 U R2 U R2 U L' U R' U' L", 4],
  ['coll-pi-2', 'Pi - hoán 3 góc (dạng L)', "L' U R U' L U' R2 U' R2 U' R2 U2 R", 4],
  ['coll-u-1', 'U (đèn pha) - hoán 3 góc (Niklas)', "R2 D R' U2 R D' R' U L' U R' U' L", 4],
  ['coll-u-2', 'U (đèn pha) - hoán 3 góc (dạng L)', "L' U R U' L U' R D R' U2 R D' R2", 4],
  ['coll-t', 'T - hoán 3 góc (Niklas)', "r U R' U' r' F R F' R U' L' U R' U' L", 4],
  ['coll-l', 'L - hoán 3 góc (Niklas)', "F' r U R' U' r' F R2 U' L' U R' U' L", 4],
  ['coll-h', 'H - hoán 3 góc (Niklas)', "R U2 R' U' R U R' U' R U2 L' U R' U' L", 4]
];

/* Bịt mắt (Old Pochmann + 3-style): [id, tên chuẩn, Việt, en, thuật toán, [alt], [rec vi, en], độ khó, kiểu kiểm]. check pll: dùng đúng như PLL. */
module.exports = [
  ['bld-t', 'T-perm (OP cạnh)', 'T-perm: hoán đổi cạnh (Old Pochmann)', 'T-perm: edge swap (Old Pochmann)', "R U R' U' R' F R2 U' R' U' R U R' F'", [],
    ['Bộ đệm cạnh UR đổi với UL (kèm hai góc phải); gọi mỗi cạnh trong trí nhớ rồi chạy T.', 'Swaps buffer edge UR with UL (plus two corners); run once per remembered edge.'], 2, 'pll'],
  ['bld-y', 'Y-perm (OP góc)', 'Y-perm: hoán đổi góc (Old Pochmann)', 'Y-perm: corner swap (Old Pochmann)', "F R U' R' U' R U R' F' R U R' U' R' F R F'", [],
    ['Bộ đệm góc UFR đổi với góc chéo UBL; mỗi góc trong trí nhớ chạy một lần.', 'Swaps buffer corner UFR with diagonal UBL; once per remembered corner.'], 3, 'pll'],
  ['bld-ja', 'J-a perm (OP cạnh)', 'J-a perm: đổi cạnh kề', 'J-a perm: adjacent edge swap', "R' U L' U2 R U' R' U2 R L", [],
    ['Biến thể cho cạnh khi đích nằm cạnh bộ đệm; không đụng lớp dưới.', 'Alternative edge swap when target sits beside the buffer.'], 2, 'pll'],
  ['bld-jb', 'J-b perm (OP cạnh)', 'J-b perm: đổi cạnh kề (gương)', 'J-b perm: adjacent edge swap (mirror)', "R U R' F' R U R' U' R' F R2 U' R'", [],
    ['Bản gương của J-a; dùng khi cạnh đích ở phía phải bộ đệm.', 'The mirror of J-a for targets on the right of the buffer.'], 2, 'pll'],
  ['bld-ra', 'R-a perm (parity)', 'R-a perm: sửa parity', 'R-a perm: parity fix', "R U' R' U' R U R D R' U' R D' R' U2 R'", [],
    ['Khi số cạnh và số góc đã đọc là số lẻ thì phải chạy một R-a để chỉnh parity.', 'When the edge and corner counts are odd, run Ra to fix parity.'], 3, 'pll'],
  ['bld-3edge', 'M2 edge 3-cycle', 'Xoay vòng 3 cạnh M2 (3-style)', 'M2 edge 3-cycle (3-style)', "M2 U M U2 M' U M2", [],
    ['Hoán vị 3 cạnh trên đường M, công thức cơ bản của bịt mắt kiểu 3-style.', 'Cycles three edges on the M slice, the core of 3-style blindsolving.'], 2, 'pll'],
  ['bld-3corner', 'Corner 3-cycle', 'Xoay vòng 3 góc (3-style)', 'Corner 3-cycle (3-style)', "R' F R' B2 R F' R' B2 R2", [], ['Hoán vị 3 góc lớp trên, đủ để nhớ tương tự A-perm.',
    'Cycles three corners in the top layer, similar to an A-perm.'], 3, 'pll']
];

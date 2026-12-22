/* PLL 21 ca: [tên chuẩn, thuật toán chính, [thay thế]]. Hướng chuẩn: mặt U = mặt lớp cuối. */
module.exports = [
  ['Aa', "R' F R' B2 R F' R' B2 R2", ["x R' U R' D2 R U' R' D2 R2 x'"]],
  ['Ab', "R2 B2 R F R' B2 R F' R", ["x R2 D2 R U R' D2 R U' R x'"]],
  ['E', "R B' R' F R B R' F' R B R' F R B' R' F'", ["x' R U' R' D R U R' D' R U R' D R U' R' D' x"]],
  ['F', "R' U' F' R U R' U' R' F R2 U' R' U' R U R' U R", []],
  ['Ga', "R2 U R' U R' U' R U' R2 U' D R' U R D'", []],
  ['Gb', "R' U' R U D' R2 U R' U R U' R U' R2 D", []],
  ['Gc', "R2 U' R U' R U R' U R2 U D' R U' R' D", []],
  ['Gd', "R U R' U' D R2 U' R U' R' U R' U R2 D'", []],
  ['H', "M2 U M2 U2 M2 U M2", ["R2 U2 R U2 R2 U2 R2 U2 R U2 R2"]],
  ['Ja', "R' U L' U2 R U' R' U2 R L", ["x R2 F R F' R U2 r' U r U2 x'"]],
  ['Jb', "R U R' F' R U R' U' R' F R2 U' R'", []],
  ['Na', "R U R' U R U R' F' R U R' U' R' F R2 U' R' U2 R U' R'", []],
  ['Nb', "R' U R U' R' F' U' F R U R' F R' F' R U' R", []],
  ['Ra', "R U' R' U' R U R D R' U' R D' R' U2 R'", []],
  ['Rb', "R' U2 R U2 R' F R U R' U' R' F' R2", []],
  ['T', "R U R' U' R' F R2 U' R' U' R U R' F'", []],
  ['Ua', "R U' R U R U R U' R' U' R2", ["M2 U M U2 M' U M2"]],
  ['Ub', "R2 U R U R' U' R' U' R' U R'", ["M2 U' M U2 M' U' M2"]],
  ['V', "R' U R' U' y R' F' R2 U' R' U R' F R F", []],
  ['Y', "F R U' R' U' R U R' F' R U R' U' R' F R F'", []],
  ['Z', "M' U M2 U M2 U M' U2 M2", ["M2 U M2 U M' U2 M2 U2 M' U2"]]
];

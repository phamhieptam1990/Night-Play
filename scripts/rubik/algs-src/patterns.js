/* Mẫu đẹp: [id, tên chuẩn, Việt, en, thuật toán, [rec vi, en], độ khó, kiểu kiểm]. Kiểm: checker/dots/superflip có vị từ đúng; order = bậc hữu hạn. */
module.exports = [
  ['checker', 'Checkerboard', 'Bàn cờ', 'Checkerboard', "M2 E2 S2", ['Mỗi mặt thành bàn cờ hai màu đối diện; chạy lần nữa là khối về lại như cũ (bậc 2).',
    'Each face becomes a two-colour checkerboard of opposite colours.'], 1, 'checker'],
  ['four-spots', 'Four spots (U/D solid)', 'Bốn chấm (trên-dưới đồng màu)', 'Four spots (U/D solid)', "F2 B2 U D' R2 L2 U D'",
    ['Mặt trên và dưới đồng màu; bốn mặt bên mỗi mặt có 1 ô giữa khác 8 ô còn lại (màu đối diện).', 'Top and bottom solid; each side face has a lone centre among eight opposite-colour stickers.'], 2, 'fourspots'],
  ['six-dots', 'Six spots', 'Sáu chấm', 'Six spots', "U D' R L' F B' U D'", ['Mỗi mặt chỉ còn 1 ô giữa khác màu với 8 ô quanh (màu đối diện).',
    'Each face has a centre of its own colour surrounded by the opposite colour.'], 1, 'dots'],
  ['superflip', 'Superflip', 'Siêu lật (superflip)', 'Superflip', "U R2 F B R B2 R U2 L B2 R U' D' R2 F R' L B2 U2 F2",
    ['Mọi cạnh bị lật, góc đúng chỗ; ca xa nhất cần 20 nước (số của Chúa).', 'Every edge flipped with corners solved: the famous 20-move position.'], 3, 'superflip'],
  ['cube-in-cube', 'Cube in a cube', 'Khối trong khối', 'Cube in a cube', "F L F U' R U F2 L2 U' L' B D' B' L2 U",
    ['Thấy một khối 2x2x2 nhỏ cùng màu nằm trong góc, bọc bởi lớp 3x3 lớn.', 'A 2x2x2 block appears inside a corner, wrapped by a larger 3x3 shell.'], 3, 'order'],
  ['cube-in-cube-in-cube', 'Cube in a cube in a cube', 'Khối trong khối trong khối', 'Cube in a cube in a cube', "U' L' U' F' R2 B' R F U B2 U B' L U' F U R F'",
    ['Phiên bản lồng thêm một lớp nữa của khối trong khối.', 'A further nested layer of the cube-in-a-cube pattern.'], 3, 'order'],
  ['anaconda', 'Anaconda', 'Trăn đất (Anaconda)', 'Anaconda', "L U B' U' R L' B R' F B' D R D' F'", ['Mẫu dải màu uốn quanh khối.', 'A snake-like banded pattern around the cube.'],
    3, 'order'],
  ['python', 'Python', 'Trăn (Python)', 'Python', "F2 R' B' U R' L F' L F' B D' R B L2", ['Mẫu các dải màu song song.', 'Parallel colour bands like python scales.'], 3, 'order'],
  ['twister', 'Twister', 'Cơn lốc (Twister)', 'Twister', "F R' U L F' L' F U' R U L' U' L F'", ['Mẫu các mảng màu xoáy quanh khối.', 'Colour patches swirling around the cube.'], 3, 'order'],
  ['tetris', 'Tetris', 'Xếp hình (Tetris)', 'Tetris', "L R F B U' D' L' R'", ['Mẫu các mảng màu gợi hình gạch Tetris.', 'L- and T-shaped patches like Tetris pieces.'], 2, 'order'],
  ['plus-minus', 'Plus-minus', 'Dấu cộng dấu trừ', 'Plus and minus', "U F B' L2 U2 L2 F' B U2 L2 U", ['Mẫu đối xứng với các dải màu dạng dấu cộng và dấu trừ.',
    'A symmetric pattern with plus- and minus-shaped colour bands.'], 2, 'order']
];

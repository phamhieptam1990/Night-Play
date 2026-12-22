/* Nhóm trigger: cụm động tác ngắn, lặp lại trong mọi công thức. id, tên chuẩn, Việt, en, thuật toán, [alt], [rec vi, en], độ khó. */
module.exports = [
  ['sexy', 'Sexy move', 'Cụm "sexy" (R U R\' U\')', 'Sexy move', "R U R' U'", [], ['Cụm 4 nước thuận tay phải; lặp 6 lần thì khối về lại như cũ.',
    'Four-move right-hand trigger; repeat 6 times to return.'], 1],
  ['sexy-rev', 'Reverse sexy', 'Sexy ngược (U R U\' R\')', 'Reverse sexy', "U R U' R'", [], ['Đảo ngược của sexy move: dùng ghép cặp góc-cạnh rồi đưa vào khe.',
    'The inverse of the sexy move; used to insert pairs.'], 1],
  ['sexy-left', 'Left sexy', 'Sexy tay trái (L\' U\' L U)', 'Left sexy', "L' U' L U", [], ['Bản gương của sexy move cho tay trái.', 'Mirror of the sexy move for the left hand.'], 1],
  ['sledge', 'Sledgehammer', 'Búa tạ (R\' F R F\')', 'Sledgehammer', "R' F R F'", [], ['Cụm 4 nước dùng lật góc/cạnh; hay dùng trong OLL và F2L.',
    'Four-move trigger used for flips in OLL and F2L.'], 1],
  ['hedge', 'Hedgeslammer', 'Búa nhím (F R\' F\' R)', 'Hedgeslammer', "F R' F' R", [], ['Đảo ngược của sledgehammer, bắt đầu bằng F.',
    'The inverse of the sledgehammer, starting with F.'], 1],
  ['niklas', 'Niklas', 'Niklas (R U\' L\' U R\' U\' L)', 'Niklas', "R U' L' U R' U' L", ["L' U R U' L U R'"],
    ['Hoán 3 góc lớp trên, dùng cả hai tay; gốc của nhiều thuật toán COLL.', 'Cycles three top corners; basis of many COLL algs.'], 3],
  ['sune', 'Sune', 'Sune (R U R\' U R U2 R\')', 'Sune', "R U R' U R U2 R'", [], ['Cụm 7 nước xoay 3 góc vàng; "nhóm Sune" có mặt khắp OLL.',
    'Seven-move corner twister; the Sune family is everywhere in OLL.'], 2],
  ['antisune', 'Antisune', 'Antisune (R U2 R\' U\' R U\' R\')', 'Antisune', "R U2 R' U' R U' R'", [], ['Đảo ngược của Sune: xoay 3 góc theo chiều ngược lại.',
    'The inverse of Sune: twists three corners the other way.'], 2],
  ['mid-right', 'Edge insert right', 'Đưa cạnh giữa sang phải', 'Middle edge to the right', "U R U' R' U' F' U F", [],
    ['Bước 2 phương pháp cơ bản: cạnh ở lớp trên cần chui xuống khe giữa bên phải.', 'Beginner step 2: insert a top edge into the right middle slot.'], 1],
  ['mid-left', 'Edge insert left', 'Đưa cạnh giữa sang trái', 'Middle edge to the left', "U' L' U L U F U' F'", [], ['Bản gương của bước đưa cạnh giữa: chui xuống khe bên trái.',
    'Mirror of the middle-edge insert, into the left slot.'], 1],
  ['yellow-cross', 'F (R U R\' U\') F\'', 'Chữ thập vàng (F R U R\' U\' F\')', 'Yellow cross alg', "F R U R' U' F'", [],
    ['Từ đường thẳng vàng thành chữ thập; lặp với chữ L / chấm.', 'Turns a yellow line into a cross; repeat from L / dot.'], 1]
];

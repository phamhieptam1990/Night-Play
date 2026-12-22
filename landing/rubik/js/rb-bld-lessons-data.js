/* rb-bld-lessons-data.js - nội dung 8 bài bịt mắt (vi/en). Mỗi bài = các bước ngắn: { t:[vi,en], v:{letters:''|'E'|'C'|'EC', focus:[[kind,letter]..]}, st: trạng thái khối,
 * demo:{ label:[vi,en], seq: chuỗi nước (có ngoặc) }, chips:'w1'|'w2'|'pairs' }. Hàm nhận ctx = { S, N, B, M } để lấy dữ liệu thật từ RB.bld (không hardcode alg).
 * Bài 3 (dò chu trình) sinh bước động từ B.trace + B.ideal. Khối mẫu SC có 13 chữ cạnh (lẻ -> có parity). */
export const SC = "R U2 F' D L2 B R' U F2 D'";
const shot = (c, k, l) => { const m = c.B.shotMoves(k, l), su = m.setup;
  return (su ? '(' + su + ') ' : '') + '(' + m.alg + ')' + (su ? ' (' + c.N.format(c.N.parse(c.N.invert(su))) + ')' : ''); };
const BUF = [['E', 'B'], ['C', 'A']];

function walk(c) {   // dò chu trình cạnh trên khối mẫu: mỗi bước = một chữ, khối đổi chỗ lý tưởng
  const t = c.B.trace(c.S.applySeq(c.S.SOLVED, SC)), out = []; let s = c.S.applySeq(c.S.SOLVED, SC), seq = '';
  t.edges.slice(0, 6).forEach((l, i) => {
    seq += l;
    out.push({ st: s, v: { letters: 'E', focus: [['E', 'B'], ['E', l]] }, t: [
      'Mảnh đang ở buffer (UR) thuộc về chỗ chữ ' + l + '. Ghi nhớ ' + l + '. Chuỗi: ' + seq + '.',
      'The piece in the buffer (UR) belongs at letter ' + l + '. Remember ' + l + '. Sequence: ' + seq + '.'] });
    s = c.B.ideal(s, 'E', l);
  });
  out.push({ st: s, v: { letters: 'E', focus: [['E', 'B']] }, t: [
    'Cứ thế đến khi mảnh buffer về lại chỗ buffer: chu trình khép kín. Khối này có ' + t.edges.length + ' chữ cạnh: ' + t.edges.join('') + '.',
    'Keep going until the buffer piece returns to the buffer: the cycle closes. This cube has ' + t.edges.length + ' edge letters: ' + t.edges.join('') + '.'] });
  return out;
}

export const LESSONS = [
  { id: 0, name: ['Bịt mắt là gì?', 'What is blindfolded solving?'], short: ['Nhìn một lần, giải không nhìn', 'Look once, solve without looking'], icon: 'eye',
    steps: () => [
      { v: {}, t: ['Giải bịt mắt: nhìn khối một lần, nhớ hết, rồi bịt mắt giải. Bạn không nhớ màu, bạn nhớ đường đi của từng mảnh.',
        'Blindfolded solving: look at the cube once, memorise it, then solve with your eyes covered. You do not memorise colours, you memorise where pieces go.'] },
      { v: { letters: 'EC' }, t: ['Để gọi tên từng ô ta đánh chữ Speffz: mỗi mặt có 4 chữ liên tiếp, từ A đến X. Cạnh và góc đều dùng bảng này.',
        'To name each sticker we use Speffz letters: four per face, A to X. Edges and corners both use this table.'] },
      { v: { letters: 'EC' }, t: ['Mặt trên là A-D, trái E-H, trước I-L, phải M-P, sau Q-T, dưới U-X. Xoay khối để xem; nút "Chữ" đổi cạnh / góc.',
        'Top is A-D, left E-H, front I-L, right M-P, back Q-T, bottom U-X. Turn the cube to look; the "Letters" button switches edges / corners.'] }] },
  { id: 1, name: ['Buffer và đích', 'Buffer and target'], short: ['Mảnh "đang cầm" và chỗ cần đến', 'The piece in hand and where it goes'], icon: 'target',
    steps: () => [
      { v: { letters: 'EC', focus: BUF }, t: ['Buffer là chỗ "đang cầm". Cạnh: buffer UR (chữ B, M). Góc: buffer UBL (chữ A, E, R). Hai mảnh sáng là hai buffer.',
        'The buffer is the slot you "hold". Edges: UR (letters B, M). Corners: UBL (letters A, E, R). The two lit pieces are the buffers.'] },
      { v: { letters: 'EC', focus: BUF }, t: ['Nhìn mảnh đang ở buffer: nó thuộc về chỗ nào? Chỗ đó là "đích". Ghi nhớ chữ của đích, rồi đưa mảnh về đó.',
        'Look at the piece in the buffer: where does it belong? That place is the "target". Remember its letter, then send the piece there.'] },
      { v: { letters: 'EC', focus: BUF }, t: ['Buffer không được ghi vào chuỗi. Nếu mảnh buffer đã đúng chỗ, chuyển sang một mảnh sai bất kỳ để mở chu trình mới.',
        'The buffer letter never goes in the sequence. If the buffer piece is already home, jump to any unsolved piece to start a new cycle.'] }] },
  { id: 2, name: ['Dò chu trình cạnh', 'Tracing the edge cycle'], short: ['Từng chữ một, có tô sáng mảnh', 'One letter at a time, pieces lit'], icon: 'loop',
    steps: (c) => [{ v: { letters: 'E', focus: [['E', 'B']] }, st: c.S.applySeq(c.S.SOLVED, SC),
      t: ['Đây là khối đã xáo (mẫu cố định). Ta dò cạnh: lặp lại "buffer thuộc về đâu?" rồi hoán đổi lý tưởng.',
      'Here is a scrambled cube (a fixed sample). We trace edges: repeat "where does the buffer piece belong?" and swap ideally.'] }].concat(walk(c)) },
  { id: 3, name: ['Bắn một chữ cạnh', 'Shooting an edge letter'], short: ['Setup, T-perm, hoàn tác', 'Setup, T-perm, undo'], icon: 'bolt',
    steps: (c) => [
      { v: { letters: 'E', focus: [['E', 'B'], ['E', 'D']] }, st: c.S.SOLVED, demo: { label: ['Chạy T-perm', 'Play T-perm'], seq: '(' + c.B.ALG.E + ')' },
        t: ['"Bắn" một chữ = hoán đổi mảnh buffer với mảnh ở đích. Cạnh dùng T-perm: đổi UR với UL (chữ D).',
          'To "shoot" a letter is to swap the buffer piece with the piece at the target. Edges use the T-perm: it swaps UR and UL (letter D).'] },
      { v: { letters: 'E', focus: [['E', 'B'], ['E', 'F']] }, st: c.S.SOLVED, demo: { label: ['Bắn chữ F', 'Shoot F'], seq: shot(c, 'E', 'F') },
        t: ['Mảnh cần bắn chưa ở UL? Setup đưa nó tới UL, bắn T-perm, rồi hoàn tác setup. Chữ F: [[U\' F U]].',
          'Target not at UL yet? A setup brings it to UL, shoot the T-perm, then undo the setup. Letter F: U\' F U.'] },
      { v: { letters: 'E' }, st: c.S.SOLVED, demo: { label: ['Bắn chữ J', 'Shoot J'], seq: shot(c, 'E', 'J') },
        t: ['Luôn là: setup + T-perm + hoàn tác setup. Chữ D không cần setup. Bảng setup từng chữ có sẵn khi luyện bắn chữ.',
          'Always: setup + T-perm + undo setup. Letter D needs no setup. Every letter\'s setup is shown in the shooting drill.'] }] },
  { id: 4, name: ['Góc với Y-perm', 'Corners with the Y-perm'], short: ['Cùng cách làm, alg khác', 'Same idea, different alg'], icon: 'corner',
    steps: (c) => [
      { v: { letters: 'C', focus: [['C', 'A'], ['C', 'P']] }, st: c.S.SOLVED, demo: { label: ['Chạy Y-perm', 'Play Y-perm'], seq: '(' + c.B.ALG.C + ')' },
        t: ['Góc dùng Y-perm biến thể: đổi buffer UBL (A) với góc ở đích P (RDF). Cách làm giống cạnh.',
          'Corners use a Y-perm variant: it swaps the UBL buffer (A) with the corner at target P (RDF). Same idea as edges.'] },
      { v: { letters: 'C', focus: [['C', 'A'], ['C', 'G']] }, st: c.S.SOLVED, demo: { label: ['Bắn chữ G', 'Shoot G'], seq: shot(c, 'C', 'G') },
        t: ['Chữ G: setup đưa ô G tới P, bắn Y-perm, hoàn tác. Setup góc thường ngắn (1-2 nước).',
          'Letter G: the setup brings sticker G to P, shoot the Y-perm, undo. Corner setups are short (1-2 moves).'] },
      { v: { letters: 'C' }, st: c.S.SOLVED, t: ['Góc có 3 ô mỗi mảnh. Góc đúng chỗ nhưng xoay sai thì bắn vào một ô của nó như một mảnh sai.',
        'Each corner has 3 stickers. A corner in place but twisted is shot like any unsolved piece, using one of its stickers.'] }] },
  { id: 5, name: ['Parity', 'Parity'], short: ['Khi số chữ cạnh là số lẻ', 'When the edge count is odd'], icon: 'swap',
    steps: (c) => [
      { v: { letters: 'EC', focus: [['C', 'B'], ['C', 'C'], ['E', 'A'], ['E', 'D']] }, st: c.S.SOLVED, demo: { label: ['Chạy Ra-perm', 'Play Ra-perm'], seq: '(' + c.B.PARITY + ')' },
        t: ['Mỗi bắn đổi chỗ 2 mảnh. Nếu số chữ cạnh lẻ thì thừa một hoán đổi: gọi là parity. Ra-perm đổi 2 góc UFR/UBR và 2 cạnh UB/UL.',
          'Each shot swaps two pieces. With an odd number of edge letters one swap is left over: parity. The Ra-perm swaps corners UFR/UBR and edges UB/UL.'] },
      { v: { letters: 'EC' }, st: c.S.applySeq(c.S.SOLVED, SC), t: ['Trình tự chuẩn: cạnh, rồi parity nếu số chữ cạnh lẻ, rồi góc. Khối mẫu có ' + c.B.trace(c.S.applySeq(c.S.SOLVED,
        SC)).edges.length +
        ' chữ cạnh nên cần parity.', 'Standard order: edges, then parity if the edge count is odd, then corners. The sample cube has ' +
        c.B.trace(c.S.applySeq(c.S.SOLVED, SC)).edges.length + ' edge letters, so it needs parity.'] }] },
  { id: 6, name: ['Cách nhớ', 'Memorising'], short: ['Ghép 2 chữ thành một từ', 'Pair two letters into a word'], icon: 'brain',
    steps: (c) => { const t = c.B.trace(c.S.applySeq(c.S.SOLVED, SC)), pr = c.M.pairs(t.edges).slice(0, 4);
      return [
        { v: { letters: 'EC' }, chips: 'w1',
          t: ['Mỗi chữ là một vật: A-Áo, B-Bò, C-Cá... Chạm chữ để đọc to trong đầu.', 'Each letter is an object: A-Áo, B-Bò, C-Cá... Say them in your head.'] },
        { v: { letters: 'EC' }, chips: 'w2', t: ['Phần còn lại của bảng. Chữ lạ thì tự đổi vật khác, miễn bạn nhớ.',
          'The rest of the table. Swap in any object you prefer, as long as you remember it.'] },
        { v: { letters: 'E' }, st: c.S.applySeq(c.S.SOLVED, SC), t: ['Ghép cặp: khối mẫu ' + t.edges.join('') + ' thành ' + pr.map((p) => p.pair + '=' + p.word).join(', ') + '...',
          'Pairs: the sample ' + t.edges.join('') + ' becomes ' + pr.map((p) => p.pair + '=' + p.word).join(', ') + '...'] }]; } },
  { id: 7, name: ['M2 và R2 (giới thiệu)', 'M2 and R2 (intro)'], short: ['Nửa vòng cho người đi tiếp', 'Half turns for what comes next'], icon: 'half',
    steps: (c) => [
      { v: { letters: 'E', focus: [['E', 'C'], ['E', 'A'], ['E', 'W'], ['E', 'U']] }, st: c.S.SOLVED, demo: { label: ['Chạy M2', 'Play M2'], seq: '(M2)' },
        t: ['M2 xoay nửa vòng lát giữa: hoán đổi UF với DB và UB với DF cùng lúc. Phương pháp M2 dùng nó thay T-perm: một nước, nhanh hơn rất nhiều.',
          'M2 half-turns the middle slice: it swaps UF with DB and UB with DF at once. The M2 method uses it instead of the T-perm: one move, much faster.'] },
      { v: { letters: 'E' }, st: c.S.SOLVED, demo: { label: ['Chạy R2 U\' R2', 'Play R2 U\' R2'], seq: "(R2 U' R2)" },
        t: ['R2 xoay nửa vòng mặt phải, rất hay dùng trong setup: [[R2 U\' R2]] là setup của chữ A. Nửa vòng đưa mảnh sang phía đối diện chỉ trong 1 nước.',
          'R2 half-turns the right face and is common in setups: R2 U\' R2 is the setup for letter A. A half turn sends a piece to the opposite side in one move.'] },
      { v: {}, t: ['Bước tiếp theo là 3-style: chu trình 3 mảnh, nhanh hơn Old Pochmann nhiều. Hãy luyện bắn chữ và ghi nhớ trước.',
        'Next comes 3-style: 3-piece cycles, far faster than Old Pochmann. Practise shooting and memorising first.'] }] }
];

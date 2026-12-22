/* rb-bld-mem.js - hỗ trợ ghi nhớ bịt mắt: ghép cặp chữ -> từ/cụm tiếng Việt dễ nhớ (cặp quen thuộc trước, còn lại ghép 2 vật).
 * API: RB.bldMem = { WORD:{chữ->vật}, pair(a,b)->'Bò Cá', pairs(letters)->[{pair:'AB', word:'..', letters:'A B'}] (chữ lẻ cuối đứng riêng), CURATED }. UMD. */
(function (root, api) {
  if (typeof module === 'object' && module.exports) module.exports = api;
  else { root.RB = root.RB || {}; root.RB.bldMem = api; }
})(typeof self !== 'undefined' ? self : this, (function () {
  // mỗi chữ cái = 1 vật ngắn, âm đầu giống tên chữ
  var WORD = { A: 'Áo', B: 'Bò', C: 'Cá', D: 'Dê', E: 'Ếch', F: 'Phở', G: 'Gà', H: 'Hổ', I: 'Ỉn', J: 'Giày', K: 'Kẹo', L: 'Lừa',
    M: 'Mèo', N: 'Nho', O: 'Ốc', P: 'Pin', Q: 'Quạ', R: 'Rùa', S: 'Sói', T: 'Thỏ', U: 'Ủng', V: 'Vịt', W: 'Wifi', X: 'Xe' };
  // cặp 2 chữ có nghĩa sẵn (phụ âm + nguyên âm A E I O U và vài cặp khác), ngắn, không phản cảm
  var CURATED = {
    BA: 'Ba', BE: 'Bé', BI: 'Bi', BO: 'Bò', BU: 'Búp bê', CA: 'Cá', CO: 'Cò', CU: 'Củ', DA: 'Da', DE: 'Dê', DI: 'Dì', DO: 'Đồ chơi',
    GA: 'Ga tàu', GO: 'Gỗ', GI: 'Gì', HA: 'Ha ha', HE: 'Hè', HO: 'Ho', HU: 'Hú', KA: 'Ka', KE: 'Kẹ', KI: 'Kì lân', KO: 'Kô',
    LA: 'Lá', LE: 'Lê', LI: 'Ly', LO: 'Lọ', LU: 'Lu', MA: 'Ma', ME: 'Mẹ', MI: 'Mì', MO: 'Mỏ', MU: 'Mũ', NA: 'Na', NE: 'Né',
    NI: 'Ni', NO: 'No', NU: 'Nụ', PA: 'Pa', PI: 'Pi', PO: 'Pô', QA: 'Quà', RA: 'Ra', RE: 'Rễ', RI: 'Ri', RO: 'Rô', RU: 'Ru',
    SA: 'Sa', SE: 'Sẻ', SI: 'Si', SO: 'Sò', SU: 'Su su', TA: 'Ta', TE: 'Tê tê', TI: 'Ti vi', TO: 'To', TU: 'Tu hú',
    VA: 'Va li', VE: 'Ve', VI: 'Vi', VO: 'Vỏ', VU: 'Vũ', XA: 'Xa', XE: 'Xe', XI: 'Xi', XO: 'Xô', XU: 'Xu',
    AB: 'Áo Bò', AC: 'Áo Cá', AM: 'Ấm', AN: 'An', AP: 'Áp', AT: 'Át', EM: 'Em', EN: 'En', ET: 'Ét', IN: 'In', OM: 'Ôm', ON: 'Ôn',
    TH: 'Thỏ Hổ', MH: 'Mèo Hổ', CH: 'Chó', NH: 'Nhà', GH: 'Ghế', KH: 'Khỉ', PH: 'Phở', QU: 'Quạ Ủng', SH: 'Sói Hổ', RV: 'Rùa Vịt'
  };
  function pair(a, b) {
    a = String(a).toUpperCase(); b = String(b).toUpperCase();
    return CURATED[a + b] || (WORD[a] + ' ' + WORD[b]);
  }
  function pairs(letters) {
    var arr = Array.isArray(letters) ? letters.slice() : String(letters).replace(/[^A-Za-z]/g, '').toUpperCase().split(''), out = [];
    for (var i = 0; i < arr.length; i += 2) {
      if (i + 1 < arr.length) out.push({ pair: arr[i] + arr[i + 1], word: pair(arr[i], arr[i + 1]), letters: arr[i] + ' ' + arr[i + 1] });
      else out.push({ pair: arr[i], word: WORD[arr[i]], letters: arr[i] });
    }
    return out;
  }
  return { WORD: WORD, CURATED: CURATED, pair: pair, pairs: pairs };
})());

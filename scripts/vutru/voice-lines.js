// Dựng kịch bản lời kể từ data/bodies.json + countries-*.json (không bịa): -> data/narration-vi|en.json (id -> mảng câu hiển thị)
// và scripts/vutru/voice-tts.json (cùng cấu trúc, đã chuẩn hoá cho máy đọc). Chạy: node scripts/vutru/voice-lines.js
const fs = require('fs'), path = require('path');
const { sentences, forSpeech } = require('./voice-norm.js');
const D = path.join(__dirname, '..', '..', 'landing', 'vu-tru', 'data');
const rd = (f) => JSON.parse(fs.readFileSync(path.join(D, f), 'utf8'));
const bodies = rd('bodies.json').bodies, cvi = rd('countries-vi.json').text, cen = rd('countries-en.json').text, ctr = rd('countries.json').countries;

// câu dẫn + câu chào đặt chân (viết tay, đúng sự thật; số viết bằng chữ cho máy đọc)
const FIXED = {
  'x-intro': {
    vi: ['Chúng ta bắt đầu từ nhà: một thế giới xanh nhỏ bé quay quanh một ngôi sao.', 'Hệ Mặt Trời hình thành cách đây khoảng bốn tỷ sáu trăm triệu năm.', 'Hãy cùng khám phá nó, từng thế giới một.'],
    en: ['We begin at home: one small blue world circling a star.', 'The Solar System formed about four point six billion years ago.', 'Let us explore it, one world at a time.']
  },
  'x-walk-halong': {
    vi: ['Bạn đang đứng ở vịnh Hạ Long, tỉnh Quảng Ninh.', 'Hàng nghìn hòn đảo đá vôi nhô lên từ mặt biển, và vịnh được UNESCO công nhận là Di sản thế giới từ năm một nghìn chín trăm chín mươi bốn.'],
    en: ['You are standing in Ha Long Bay, in northern Vietnam.', 'Thousands of limestone islands rise from the sea, and the bay has been a UNESCO World Heritage Site since 1994.']
  },
  'x-walk-mat-trang': {
    vi: ['Bạn đang đứng trên Mặt Trăng, gần nơi Apollo 11 hạ cánh năm một nghìn chín trăm sáu mươi chín.', 'Ở đây không có không khí để truyền âm thanh, và trọng lực chỉ bằng khoảng một phần sáu Trái Đất.'],
    en: ['You are standing on the Moon, near where Apollo 11 landed in 1969.', 'There is no air to carry sound here, and gravity is only about one sixth of Earth\'s.']
  },
  'x-walk-sao-hoa': {
    vi: ['Bạn đang đứng trong miệng hố Jezero trên Sao Hỏa, nơi tàu Perseverance hạ cánh năm hai nghìn không trăm hai mươi mốt.', 'Trọng lực ở đây chỉ bằng khoảng ba mươi tám phần trăm Trái Đất, và bầu trời có màu hổ phách.'],
    en: ['You are standing in Jezero crater on Mars, where the Perseverance rover landed in 2021.', 'Gravity here is only about thirty-eight percent of Earth\'s, and the sky glows a dusty amber.']
  }
};
const out = { vi: {}, en: {} };
for (const [id, v] of Object.entries(FIXED)) { out.vi[id] = v.vi; out.en[id] = v.en; }

for (const b of bodies) for (const l of ['vi', 'en']) {
  const nm = b.name[l]; const s = sentences(b.summary[l]).slice(0, 2); const f = (b.facts[l] || []).slice(0, 5 - 1 - s.length);
  out[l]['b-' + b.id] = [nm + '.', ...s, ...f];
}
function pick(text) { // 2–3 câu đầu của tóm tắt Wikipedia, tổng ≤ ~380 ký tự (câu đầu luôn giữ)
  const ss = sentences(text), r = [];
  for (const s of ss) { if (r.length >= 3 || (r.length && r.join(' ').length + s.length > 380)) break; r.push(s); }
  return r;
}
for (const c of ctr) {
  const v = cvi[c.id] && cvi[c.id].summary, e = cen[c.id] && cen[c.id].summary;
  if (v) out.vi['c-' + c.id] = pick(v);
  if (e) out.en['c-' + c.id] = pick(e);
}
const tts = { vi: {}, en: {} };
for (const l of ['vi', 'en']) {
  for (const [id, a] of Object.entries(out[l])) tts[l][id] = a.map((x) => forSpeech(x, l));
  fs.writeFileSync(path.join(D, 'narration-' + l + '.json'), JSON.stringify(out[l], null, 1));
}
fs.writeFileSync(path.join(__dirname, 'voice-tts.json'), JSON.stringify(tts));
const n = (l) => Object.keys(out[l]).length, ch = (l) => Object.values(out[l]).flat().join('').length;
console.log(`vi ${n('vi')} lời / ${ch('vi')} ký tự · en ${n('en')} lời / ${ch('en')} ký tự`);

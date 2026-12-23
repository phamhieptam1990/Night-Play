// Ảnh đơn cùng phong cách chữ với video: bìa 1080x1350 + 1200x630 và carousel 5 ảnh 1080x1350 (mỗi ảnh một điểm hay). Khung lấy từ chuỗi quay 4:5; bìa ngang quay riêng.
const fs = require('fs'), path = require('path');
const CAR = [   // id cảnh, khung (chỉ số), nhãn, tiêu đề, phụ
  { id: 'eclipse', f: 60, k: 'Nhật thực toàn phần · 02.08.2027', t: ['Đứng dưới bóng', 'Mặt Trăng'], s: 'Ngày thật, tính theo thiên văn' },
  { id: 'land', f: 118, k: 'Sao Hỏa · hạ cánh mô phỏng', t: ['Nhìn ra Sao Hỏa', 'qua mũ phi hành gia'], s: 'Ảnh 360° từ tàu Curiosity (NASA)' },
  { id: 'halong', f: 60, k: 'Vịnh Hạ Long · dựng 3D', t: ['Đi bộ giữa', 'biển đá vôi'], s: 'Cảnh dựng bằng 3D, đi bộ tại chỗ' },
  { id: 'vn360', f: 55, k: 'Đồng bằng sông Cửu Long · 360°', t: ['154 nơi có', 'ảnh 360°'], s: '207 quốc gia & vùng lãnh thổ' },
  { id: 'saturn', f: 52, k: '28 thiên thể', t: ['Sao Thổ', 'cận cảnh'], s: 'Bay tới từng nơi, mở là chạy' }];
const block = (w, k, t, s, bottom, extra = '') => `<div class=blk style="bottom:${bottom}px;${extra}"><div class=k style="opacity:1;letter-spacing:.34em">${k}</div><div class=r style="width:${w * 0.34}px"></div><div class=m>${t.map((x) => x.split(' ').map((y) => `<span>${y}</span>`).join('')).join('<br>')}</div><div class=s style="opacity:1">${s}</div></div>`;
const page = (w, h, img, body, up = 0, shift = 0) => cards_.doc(w, h, `<div style="position:absolute;left:${w * shift}px;right:${-w * shift}px;top:${-h * up}px;height:${h}px;background:url(${img}) center/cover"></div><div style="position:absolute;left:0;right:0;bottom:0;height:${h * 0.58}px;background:linear-gradient(180deg,rgba(2,4,14,0),rgba(2,4,14,.75) 55%,rgba(2,4,14,.92))"></div>${body}`, '.m span{opacity:1!important}html,body{background:#000}');
let cards_;
const jpg = async (br, html, w, h, out) => cards_.png(br, html, w, h, out, true);
async function run(br, { TMP, OUT, shoot, scenes, cards }) {
  cards_ = cards; const d = path.join(OUT, 'stills'); fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true });
  const fr = (id, f) => cards.uri(path.join(TMP, '4x5', id, 'f' + String(f).padStart(4, '0') + '.jpg'), 'image/jpeg');
  const cover = (w, h, img) => { const wide = w > h; return page(w, h, img, `<div class=blk style="bottom:${wide ? h * 0.08 : h * 0.07}px;${wide ? `right:${w * 0.42}px` : ''}"><div class=k style="opacity:1;font-size:${wide ? h * 0.03 : w * 0.026}px;letter-spacing:.22em">Miễn phí · Chạy ngay trên trình duyệt</div><div class=r style="width:${w * 0.3}px"></div>
    <div class=m style="font-size:${wide ? h * 0.13 : w * 0.105}px"><span>Khám</span><span>Phá</span><br><span>Vũ</span><span>Trụ</span><span>3D</span></div><div class=s style="opacity:1;font-size:${wide ? h * 0.05 : w * 0.036}px">Nhật thực · hạ cánh Sao Hỏa · Vịnh Hạ Long · ảnh 360°</div>
    <div style="display:inline-block;margin-top:${w * 0.03}px;padding:${w * 0.014}px ${w * 0.04}px;border-radius:99px;background:rgba(255,255,255,.14);border:2px solid rgba(255,255,255,.4);font-weight:700;font-size:${wide ? h * 0.05 : w * 0.044}px">nightplay.vn/vu-tru</div></div>`, wide ? 0.0 : 0.2, wide ? 0.3 : 0); };
  const base = scenes.find((x) => x.id === 'eclipse'), cs = { ...base, dpr: 2, fn: base.fn.replace('(4.4-1.6*u)', '2.0') };   // bìa: đĩa nhật thực nhỏ hơn để chữ nằm hẳn dưới đĩa
  for (const [w, h, name] of [[1080, 1350, 'bia-1080x1350'], [1200, 630, 'bia-1200x630']]) {
    const wd = path.join(TMP, 'cover-' + w); fs.rmSync(wd, { recursive: true, force: true }); await shoot(br, cs, { w, h, dpr: 2, dir: wd, pick: [80] });
    await jpg(br, cover(w, h, cards.uri(path.join(wd, 'f0080.jpg'), 'image/jpeg')), w, h, path.join(d, name + '.jpg'));
  }
  for (let i = 0; i < CAR.length; i++) { const c = CAR[i]; await jpg(br, page(1080, 1350, await fr(c.id, c.f), block(1080, c.k, c.t, c.s, 1350 * 0.12) + `<div class=k style="position:absolute;right:${1080 * 0.075}px;bottom:${1350 * 0.05}px;font-size:${1080 * 0.022}px;letter-spacing:.2em;opacity:.8">${i + 1}/5 · nightplay.vn/vu-tru</div>`), 1080, 1350, path.join(d, `carousel-${i + 1}-${c.id}.jpg`)); }
  console.log('ảnh đơn xong', d);
}
module.exports = { run };

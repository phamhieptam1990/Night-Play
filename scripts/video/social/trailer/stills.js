// Ảnh đơn dùng chung (bìa 1080x1350 + 1200x630, carousel 5 ảnh 1080x1350) cùng phong cách chữ với video.
// spec.band (0..1, tuỳ chọn): khung nguồn có dải chữ tối phía trên cao band*h -> chữ nằm trong dải, bỏ lớp phủ tối phía dưới.
// spec = { CAR:[{id,f,k,t:[dòng],s}], url:'nightplay.vn/..', coverScene:(scenes)=>cảnh quay bìa, coverFrame, cover:{kicker,words:[[từ..],[từ..]],sub,url,size} , coverUp(wide), coverShift(wide) }
const fs = require('fs'), path = require('path');
const block = (w, k, t, s, bottom, extra = '') => `<div class=blk style="bottom:${bottom}px;${extra}"><div class=k style="opacity:1;letter-spacing:.34em">${k}</div><div class=r style="width:${w * 0.34}px"></div><div class=m>${t.map((x) => x.split(' ').map((y) => `<span>${y}</span>`).join('')).join('<br>')}</div><div class=s style="opacity:1">${s}</div></div>`;
async function run(br, ctx, spec) {
  const { TMP, OUT, shoot, scenes, cards } = ctx, d = path.join(OUT, 'stills'); fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true });
  const page = (w, h, img, body, up = 0, shift = 0) => cards.doc(w, h, `<div style="position:absolute;left:${w * shift}px;right:${-w * shift}px;top:${-h * up}px;height:${h}px;background:url(${img}) center/cover"></div>${spec.band && w <= h ? '' : `<div style="position:absolute;left:0;right:0;bottom:0;height:${h * 0.58}px;background:linear-gradient(180deg,rgba(2,4,14,0),rgba(2,4,14,.75) 55%,rgba(2,4,14,.92))"></div>`}${body}`, '.m span{opacity:1!important}html,body{background:#000}');
  const jpg = (html, w, h, out) => cards.png(br, html, w, h, out, true), fr = (id, f) => cards.uri(path.join(TMP, '4x5', id, 'f' + String(f).padStart(4, '0') + '.jpg'), 'image/jpeg'), C = spec.cover;
  const cover = (w, h, img) => { const wide = w > h, tb = spec.band && !wide; return page(w, h, img, `<div class=blk style="${tb ? `top:${h * 0.045}px` : `bottom:${wide ? h * 0.08 : h * 0.07}px`};${wide ? `right:${w * (spec.wideRight ?? 0.42)}px` : ''}"><div class=k style="opacity:1;font-size:${wide ? h * 0.03 : w * 0.026}px;letter-spacing:.22em">${C.kicker}</div><div class=r style="width:${w * 0.3}px"></div>
    <div class=m style="font-size:${wide ? h * 0.13 : w * 0.105}px">${C.words.map((l) => l.map((x) => `<span>${x}</span>`).join('')).join('<br>')}</div><div class=s style="opacity:1;font-size:${wide ? h * 0.05 : w * 0.036}px">${C.sub}</div>
    <div style="display:inline-block;margin-top:${w * 0.03}px;padding:${w * 0.014}px ${w * 0.04}px;border-radius:99px;background:rgba(255,255,255,.14);border:2px solid rgba(255,255,255,.4);font-weight:700;font-size:${wide ? h * 0.05 : w * 0.044}px">${spec.url}</div></div>`, wide ? 0.0 : (spec.coverUp ?? 0.2), wide ? (spec.wideShift ?? 0.3) : 0); };
  const cs = spec.coverScene(scenes);
  for (const [w, h, name] of [[1080, 1350, 'bia-1080x1350'], [1200, 630, 'bia-1200x630']]) {
    const wd = path.join(TMP, 'cover-' + w); fs.rmSync(wd, { recursive: true, force: true }); await shoot(br, cs, { w, h, dpr: 2, dir: wd, pick: [spec.coverFrame] });
    await jpg(cover(w, h, cards.uri(path.join(wd, 'f' + String(spec.coverFrame).padStart(4, '0') + '.jpg'), 'image/jpeg')), w, h, path.join(d, name + '.jpg'));
  }
  for (let i = 0; i < spec.CAR.length; i++) { const c = spec.CAR[i]; await jpg(page(1080, 1350, await fr(c.id, c.f), block(1080, c.k, c.t, c.s, spec.band ? 1350 * (1 - spec.band + 0.015) : 1350 * 0.12, spec.band ? 'transform:scale(.84);transform-origin:left bottom;' : '') + `<div class=k style="position:absolute;right:${1080 * 0.075}px;${spec.band ? `top:${1350 * spec.band * 0.9}px` : `bottom:${1350 * 0.05}px`};font-size:${1080 * 0.022}px;letter-spacing:.2em;opacity:.8">${i + 1}/${spec.CAR.length} · ${spec.url}</div>`), 1080, 1350, path.join(d, `carousel-${i + 1}-${c.id}.jpg`)); }
  console.log('ảnh đơn xong', d);
}
module.exports = { run };

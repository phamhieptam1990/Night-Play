/* rb-scan.js - quét khối bằng camera (tab Giải): toàn màn hình trên điện thoại, hộp vừa tầm trên máy tính.
 * Thứ tự quét: Xanh lá (trước) -> Đỏ -> Xanh dương -> Cam (xoay khối quanh trục đứng, mặt trắng luôn ở trên), rồi Trắng (nghiêng mặt trên về phía mình) và Vàng (lật nửa vòng).
 * Tự chụp khi 9 ô ổn định ~0.5 giây (rung + tiếng tách) hoặc bấm nút chụp; sau 6 mặt phân loại màu (rb-scan-color.js) và đổ vào lưới tab Giải để sửa tay.
 * API: RB.scan = { open(), close(), supported() }. Không gửi ảnh đi đâu; camera dừng khi đóng/rời tab/ẩn trang. */
import { openCamera, stopStream, listCameras, sampleFrame, Stable, diff } from './rb-scan-cam.js';
import { click, unlock } from './rb-audio.js';
import { tick } from './rb-haptic.js';
import { COLORS as BASE } from './rb-materials.js';

const RB = window.RB = window.RB || {};
const tr = (vi, en) => (RB.i18n && RB.i18n.lang === 'en' ? en : vi);
const VI = { U: 'trắng', D: 'vàng', F: 'xanh lá', B: 'xanh dương', R: 'đỏ', L: 'cam' }, EN = { U: 'white', D: 'yellow', F: 'green', B: 'blue', R: 'red', L: 'orange' };
const nm = (f) => tr(VI[f], EN[f]);
const col = (f) => ((RB.themes && RB.themes.colors && RB.themes.colors()) || BASE)[f];
const ORDER = 'FRBLUD', POS = { U: [0, 1], L: [1, 0], F: [1, 1], R: [1, 2], B: [1, 3], D: [2, 1] };
const svg = (p) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>';
let el = null, video, cv, st = null, timer = 0, idx = 0, faces = {}, armed = true, lastCap = null, last = null, stable = new Stable(), opener = null, cams = [], camI = 0, mirror = false,
  busy = false, n = 3, preview = {};

let hooks = null;   // bên gọi khác tab Giải (rb-real.js): { onResult(letters), onManual() }
const supported = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
const $ = (s) => el.querySelector(s);
const SC = () => window.RB.scanColor, SX = () => window.RB.scanNxn;

function build() {
  let net = '';
  for (const f of 'URFDLB') net += '<i data-f="' + f + '" style="grid-row:' + (POS[f][0] + 1) + ';grid-column:' + (POS[f][1] + 1) + ';--c:' + col(f) + '"></i>';
  el = document.createElement('div'); el.id = 'rbsc'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.dataset.n = n; el.style.setProperty('--n', n);
    el.setAttribute('aria-label', tr('Quét khối bằng camera', 'Scan the cube with the camera'));
  el.innerHTML =
    '<div class="rbsc-box">' +
    '<div class="rbsc-cam" id="rbsc-cam"><video id="rbsc-video" playsinline muted autoplay></video>' +
    '<div class="rbsc-frame" id="rbsc-frame" aria-hidden="true">' + '<b></b>'.repeat(n * n) + '</div>' +
    '<p class="rbsc-status" id="rbsc-status" role="status" aria-live="polite"></p></div>' +
    '<div class="rbsc-guide"><div class="rbsc-net" id="rbsc-net" aria-hidden="true">' + net + '</div>' +
    '<div class="rbsc-txt"><p class="rbsc-step" id="rbsc-step"></p><p class="rbsc-how" id="rbsc-how"></p></div></div>' +
    '<div class="rbsc-bar">' +
    '<button type="button" class="rbsc-b" id="rbsc-x" aria-label="' + tr('Đóng, quay về nhập tay', 'Close and go back to manual entry') + '">' + svg('<path d="M6 6l12 12M18 6L6 18"/>')
      + '<span>' + tr('Nhập tay', 'Manual') + '</span></button>' +
    '<button type="button" class="rbsc-b" id="rbsc-back" aria-label="' + tr('Quét lại mặt trước', 'Rescan the previous face') + '">' + svg('<path d="M9 14L4 9l5-5M4 9h10.5a5.5 5.5 0 ' +
      '010 11H11"/>') + '<span>' + tr('Mặt trước', 'Previous') + '</span></button>' +
    '<button type="button" class="rbsc-shot" id="rbsc-shot" aria-label="' + tr('Chụp mặt này ngay', 'Capture this face now') + '"><i></i></button>' +
    '<button type="button" class="rbsc-b" id="rbsc-sw" aria-label="' + tr('Đổi camera', 'Switch camera') + '" hidden>' + svg('<path d="M4 8h3l1.5-2h7L17 8h3v11H4zM9 13.5a3 3 0 006 0M15 ' +
      '11.5v2h-2"/>') + '<span>' + tr('Đổi camera', 'Switch') + '</span></button>' +
    '</div></div>';
  document.body.appendChild(el);
  video = $('#rbsc-video'); cv = document.createElement('canvas');
  $('#rbsc-x').addEventListener('click', () => { const h = hooks; close(); if (h && h.onManual) h.onManual(); });
  $('#rbsc-back').addEventListener('click', () => { if (idx > 0) { idx--; delete faces[ORDER[idx]]; armed = true; stable.reset(); ui(); } });
  $('#rbsc-shot').addEventListener('click', () => { if (last) capture(last.cells); });
  $('#rbsc-sw').addEventListener('click', () => { camI = (camI + 1) % cams.length; start(cams[camI].deviceId); });
  el.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
}
const status = (t, k) => { const s = $('#rbsc-status'); s.textContent = t; s.dataset.k = k || ''; };

function ui() {
  const f = ORDER[idx] || 'D', top = SC().TOPS[f];
  $('#rbsc-step').textContent = tr('Mặt ', 'Face ') + Math.min(idx + 1, 6) + '/6 · ' + nm(f);
  $('#rbsc-how').innerHTML = (n % 2 ? tr('Ô tâm <b>' + nm(f) + '</b> hướng vào camera, ô tâm <b>' + nm(top) + '</b> ở phía trên.',
    'Centre <b>' + nm(f) + '</b> facing the camera, centre <b>' + nm(top) + '</b> on top.')
    : tr('Mặt <b>' + nm(f) + '</b> hướng vào camera, mặt <b>' + nm(top) + '</b> ở phía trên.', 'Face <b>' + nm(f) + '</b> towards the camera, face <b>' + nm(top) + '</b> on top.'))
    + '<em>' + hint(f) + '</em>';
  el.querySelectorAll('#rbsc-net i').forEach((i) => {
    const d = faces[i.dataset.f]; i.className = i.dataset.f === f ? 'now' : i.dataset.f === top ? 'top' : d ? 'done' : '';
    if (n !== 3 && d) { i.classList.add('mini'); if (!i.firstChild) i.innerHTML = d.map((p) => '<u style="background:rgb(' + p.join(',') + ')"></u>').join(''); } else if (i.firstChild) i.innerHTML = '';
  });
  $('#rbsc-back').disabled = idx === 0;
  status(tr('Đưa khối vào khung, giữ yên', 'Fit the cube in the frame and hold still'));
}
function hint(f) {
  if (f === 'F' && n % 2 === 0) return tr('Đặt mảnh góc trắng-xanh lá-đỏ ở góc trên bên phải, hướng về phía bạn (mặt trắng lên trên).',
    'Put the white-green-red corner piece at the top right, facing you (white face up).');
  if (f === 'F') return tr('Cầm khối sao cho mặt trắng ở trên.', 'Hold the cube with the white face on top.');
  if (f === 'U') return tr('Nghiêng mặt trắng về phía bạn (từ mặt cam).', 'Tilt the white face towards you (from the orange face).');
  if (f === 'D') return tr('Lật nửa vòng quanh trục ngang (từ mặt trắng).', 'Flip the cube half a turn sideways (from the white face).');
  return tr('Xoay cả khối một phần tư vòng, mặt trắng vẫn ở trên.', 'Turn the whole cube a quarter turn, white stays on top.');
}

function rectOf() {   // khung ngắm (màn hình) -> vuông trong toạ độ điểm ảnh video
  const vw = video.videoWidth, vh = video.videoHeight, cr = $('#rbsc-cam').getBoundingClientRect(), fr = $('#rbsc-frame').getBoundingClientRect();
  const sc = Math.max(cr.width / vw, cr.height / vh), dx = (fr.left + fr.width / 2) - (cr.left + cr.width / 2), dy = (fr.top + fr.height / 2) - (cr.top + cr.height / 2);
  const s = fr.width / sc;
  return { x: Math.max(0, vw / 2 + (mirror ? -dx : dx) / sc - s / 2), y: Math.max(0, vh / 2 + dy / sc - s / 2), s: Math.min(s, vw, vh) };
}
function loop() {
  if (!video.videoWidth || busy || document.hidden) return;
  const s = sampleFrame(video, rectOf(), cv, n); last = s;
  const bs = el.querySelectorAll('.rbsc-frame b'); s.cells.forEach((p, k) => { bs[k].style.setProperty('--p', 'rgb(' + p.join(',') + ')'); });
  if (!armed && lastCap && diff(lastCap, s.cells) > 45) armed = true;
  const r = stable.push(s, performance.now()), fr = $('#rbsc-frame');
  fr.classList.toggle('lock', r === 2 && armed);
  if (!armed) status(tr('Đã chụp. Xoay sang mặt kế tiếp', 'Captured. Turn to the next face'), 'ok');
  else if (r === 2) { capture(s.cells); }
  else if (r === 1) status(tr('Chưa thấy khối rõ. Đưa khối lại gần hơn hoặc bấm nút chụp', 'Cube not clear yet. Move closer or press the shutter'));
  else status(tr('Giữ yên khối để tự chụp', 'Hold still to auto-capture'));
}
function capture(cells) {
  const f = ORDER[idx]; if (!f) return;
  faces[f] = cells.map((p) => p.slice()); lastCap = cells.map((p) => p.slice()); armed = false; stable.reset();
  try { click(1.5); tick(35); } catch (e) { /* bỏ qua */ }
  const fl = $('#rbsc-frame'); fl.classList.remove('flash'); void fl.offsetWidth; fl.classList.add('flash');
  idx++; if (idx >= 6) { finish(); return; }
  ui(); status(tr('Đã chụp. Xoay sang mặt kế tiếp', 'Captured. Turn to the next face'), 'ok');
}
function finishN() {   // khối N×N: gom mẫu 6 mặt, phân 6 cụm cân bằng, đổ vào lưới tab Giải; hợp lệ thì tự bấm Giải, sai thì ở lại nhập tay để sửa
  const NN = n * n, rgb = new Array(6 * NN);
  for (const f of ORDER) { const m = SX().cellMap(n, f); faces[f].forEach((p, i) => { rgb[m[i]] = p; }); }
  const r = SX().classify(rgb, n), si = RB.solveInput; close();
  if (!si) return;
  si.set(r.letters);
  let w = 0, wi = 0; r.margin.forEach((m, i) => { if (i % NN !== (NN - 1) / 2 || n % 2 === 0) if (w === 0 || m < w) { w = m; wi = i; } });
  si.focus('URFDLB'[Math.floor(wi / NN)]);
  const cnt = {}; for (const c of r.letters) cnt[c] = (cnt[c] || 0) + 1;
  if ([...'URFDLB'].every((f) => cnt[f] === NN)) { si.say(tr('Quét xong, đang giải…', 'Scan done, solving…'), 'busy'); const go = document.getElementById('rbs-go'); if (go) go.click(); }
  else si.say(tr('Quét xong nhưng số ô mỗi màu chưa đủ. Chạm ô sai để sửa rồi bấm Giải.', 'Scan done but colour counts are off. Tap wrong cells to fix, then press Solve.'), 'err');
}
function finish() {
  if (n !== 3) { finishN(); return; }
  const SC = RB.scanColor, rgb = new Array(54);
  for (const f of ORDER) { const m = SC.cellIndexMap(f); faces[f].forEach((p, i) => { rgb[m[i]] = p; }); }
  const h = hooks, r = SC.classify(rgb), si = RB.solveInput; close();
  if (h && h.onResult) { h.onResult(r.letters); return; }
  if (!si) return;
  si.set(r.letters);
  let w = 0, wi = 0; r.margin.forEach((m, i) => { if (i % 9 !== 4 && (w === 0 || m < w)) { w = m; wi = i; } });
  si.focus('URFDLB'[Math.floor(wi / 9)]);
  const v = RB.validate ? RB.validate(r.letters) : { ok: true };
  si.say(v.ok ? tr('Đã quét xong. Xem lại từng mặt, chạm ô sai để sửa rồi bấm Giải.', 'Scan done. Check each face, tap any wrong cell to fix it, then press Solve.')
    : tr('Quét xong nhưng có ô sai màu: ', 'Scan done but some colours look wrong: ') + v.message, v.ok ? 'ok' : 'err');
}

function fail(e) {
  const code = e && (e.code || e.name), msg = code === 'NotAllowedError' || code === 'SecurityError'
    ? tr('Bạn chưa cho phép dùng camera. Mở cài đặt trình duyệt, cho phép camera cho trang này rồi thử lại, hoặc nhập màu bằng tay.', 'Camera permission was denied. Allow the camera ' +
      'for this site in your browser settings and try again, or enter the colours by hand.')
    : code === 'NotFoundError' || code === 'OverconstrainedError' ? tr('Không tìm thấy camera trên thiết bị này. Bạn có thể nhập màu bằng tay.',
      'No camera was found on this device. You can enter the colours by hand.')
      : code === 'unsupported' ? tr('Trình duyệt này chưa hỗ trợ camera (hoặc trang chưa chạy qua https). Hãy nhập màu bằng tay.', 'This browser has no camera support (or the page is ' +
        'not on https). Please enter the colours by hand.')
        : tr('Không mở được camera (có thể ứng dụng khác đang dùng). Thử lại hoặc nhập màu bằng tay.', 'Could not open the camera (another app may be using it). Try again or enter the ' +
          'colours by hand.');
  el.classList.add('err'); status(msg, 'err'); $('#rbsc-x').focus();
}
async function start(deviceId) {
  clearInterval(timer); stopStream(st); st = null; busy = true; el.classList.remove('err');
  try {
    const r = await openCamera(video, deviceId); if (!el) { stopStream(r.stream); return; }
    st = r.stream; mirror = r.mirror; video.style.transform = mirror ? 'scaleX(-1)' : '';
    cams = await listCameras(); camI = Math.max(0, cams.findIndex((c) => c.deviceId === r.deviceId)); $('#rbsc-sw').hidden = cams.length < 2;
    busy = false; stable.reset(); ui(); timer = setInterval(loop, 100);
  } catch (e) { busy = false; fail(e); }
}
export function open(opts) {
  if (el) return;
  hooks = opts && (opts.onResult || opts.onManual) ? opts : null;
  opener = document.activeElement; n = RB.dim ? RB.dim.get() : 3; idx = 0; faces = {}; armed = true; lastCap = null; last = null; stable.reset();
  build(); ui(); try { unlock(); } catch (e) { /* bỏ qua */ }
  document.body.classList.add('rb-scanning'); $('#rbsc-x').focus();
  if (!supported()) { fail({ code: 'unsupported' }); return; }
  start();   // gọi ngay trong thao tác bấm: iOS Safari cần
}
export function close() {
  clearInterval(timer); stopStream(st); st = null;
  if (el) { video.srcObject = null; el.remove(); el = null; }
  hooks = null; document.body.classList.remove('rb-scanning'); if (opener && opener.focus) opener.focus(); opener = null;
}
document.addEventListener('visibilitychange', () => { if (document.hidden && el) close(); });
new MutationObserver(() => { if (el && document.body.dataset.tab !== 'giai') close(); }).observe(document.body, { attributes: true, attributeFilter: ['data-tab'] });
addEventListener('pagehide', () => close());
RB.scan = { open, close, supported, debug: () => ({ idx, armed, gap: last && last.gap, lum: last && last.lum, cap: lastCap && lastCap[0] }) };

// Mũ bảo hộ phi hành gia: viền kính cong, phản chiếu, hơi nước, HUD (độ cao/tốc độ/nhiệt độ/trọng lực), dòng thông báo, dù, dấu giày. Chỉ là DOM/SVG, tắt hẳn khi không dùng.
import { createGround } from './vt-cine-ground.js';
const NS = 'http://www.w3.org/2000/svg';
export function createHelmet(host, T) {
  const root = document.createElement('div'); root.className = 'vt-helm'; root.setAttribute('aria-hidden', 'true');
  root.innerHTML = '<div class="vt-helm-glass"></div><div class="vt-helm-fog"></div><div class="vt-helm-rim"></div>';
  const chute = document.createElementNS(NS, 'svg'); chute.setAttribute('viewBox', '0 0 400 260'); chute.setAttribute('class', 'vt-helm-chute');
  chute.innerHTML = '<path d="M20 150 C30 40 150 4 200 4 C250 4 370 40 380 150 C340 120 300 132 270 150 C240 128 160 128 130 150 C100 132 60 120 20 150Z" fill="#f4efe6" fill-opacity=".9" stroke="#c9552b" stroke-width="3"/>' +
    '<path d="M110 20 L130 150 M200 4 L200 150 M290 20 L270 150" stroke="#c9552b" stroke-width="3" fill="none"/>' +
    '<g stroke="#e8e8f0" stroke-width="1.6"><path d="M20 150 L200 258 M130 150 L200 258 M200 150 L200 258 M270 150 L200 258 M380 150 L200 258"/></g>';
  const msg = document.createElement('div'); msg.className = 'vt-helm-msg';
  const hud = document.createElement('div'); hud.className = 'vt-helm-hud';
  const cell = (k) => { const d = document.createElement('div'); const s = document.createElement('small'); const b = document.createElement('b'); d.append(s, b); hud.append(d); return { d, s, b, k }; };
  const cells = ['alt', 'spd', 'temp', 'g'].map(cell);
  root.append(chute, msg, hud); host.append(root);
  const foot = document.createElementNS(NS, 'svg'); foot.setAttribute('viewBox', '0 0 320 150'); foot.setAttribute('class', 'vt-foot'); foot.setAttribute('aria-hidden', 'true');
  const boot = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})" fill="#000" fill-opacity=".5"><path d="M-22 -58 C-30 -58 -34 -34 -30 -10 C-28 6 -34 28 -26 52 C-18 66 18 66 26 52 C32 28 24 8 28 -12 C32 -36 26 -58 18 -58Z"/>` +
    `<g fill="#fff" fill-opacity=".18"><path d="M-22 22 h42 M-23 32 h44 M-22 42 h42 M-21 52 h40" stroke="#fff" stroke-opacity=".2" stroke-width="3" fill="none"/></g></g>`;
  foot.innerHTML = boot(100, 78, -4) + boot(222, 70, 5); host.append(foot);
  const ground = createGround(host); let tmr = 0;
  const unit = (k) => T.t('hud.' + k);
  const api = {
    show(mode) { root.classList.remove('vt-slim', 'vt-cold'); if (mode === 'cold') root.classList.add('vt-cold'); root.classList.add('vt-on'); cells.forEach((c) => { c.s.textContent = T.t('hud.' + c.k); }); },
    slim(on) { root.classList.toggle('vt-slim', !!on); },
    hide() { root.classList.remove('vt-on'); chute.classList.remove('vt-on'); foot.classList.remove('vt-on'); ground.hide(); msg.classList.remove('vt-on'); },
    chute(on) { chute.classList.toggle('vt-on', !!on); },
    ground(id) { if (id) ground.show(id); else ground.hide(); },
    footprints(on) { foot.classList.toggle('vt-on', !!on); },
    say(key, ms = 1400) { msg.textContent = T.t('msg.' + key); msg.classList.add('vt-on'); clearTimeout(tmr); tmr = setTimeout(() => msg.classList.remove('vt-on'), ms); },
    // v: {alt km, spd km/s, temp °C, g}; g = quá tải (G-load, đơn vị g); surf:true -> g là trọng lực bề mặt (m/s²); hot: ô nhiệt độ cảnh báo
    hud(v, hot) {
      const f = (n, d = 0) => (isFinite(n) ? n.toLocaleString(T.lang === 'vi' ? 'de-DE' : 'en-US', { maximumFractionDigits: d, minimumFractionDigits: d }) : '–');
      cells[0].b.textContent = v.alt < 1 ? f(v.alt * 1000) + ' m' : f(v.alt, v.alt < 10 ? 1 : 0) + ' ' + unit('km'); cells[1].b.textContent = v.spd < 1 ? f(v.spd * 1000) + ' ' + unit('ms') : f(v.spd, 1) + ' ' + unit('kms');
      cells[2].b.textContent = f(v.temp) + ' ' + unit('c'); if (v.surf) { cells[3].s.textContent = T.t('hud.grav'); cells[3].b.textContent = f(v.g, 1) + ' ' + unit('ms2'); } else { cells[3].s.textContent = T.t('hud.g'); cells[3].b.textContent = f(v.g, 1) + ' g'; } cells[2].d.classList.toggle('vt-hot', !!hot);
    },
    quake() { document.body.classList.remove('vt-quake'); void document.body.offsetWidth; document.body.classList.add('vt-quake'); setTimeout(() => document.body.classList.remove('vt-quake'), 600); },
  };
  return api;
}

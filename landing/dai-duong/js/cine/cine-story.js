// Lời giới thiệu: phụ đề theo lời kể (chia câu theo độ dài), dữ kiện lần lượt từ species.json (không thêm gì ngoài dữ liệu), nhớ bật/tắt tiếng.
import { S, t, tr } from '../../../kham-pha/engine/js/kp-state.js';
import { meters } from '../dd-title.js';
import { sizeText, text, iucnCode, depthRange } from '../../../kham-pha/engine/fauna/kp-species.js';

const KEY = 'dd-cine-mute';
export const muted = () => { try { return localStorage.getItem(KEY) === '1' || S.sound === false; } catch (e) { return false; } };
export const setMuted = (v) => { try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) { /* riêng tư */ } };

// trong phim ghi mét ("6.196 – 8.175 m"), không đổi ra km như thẻ
const depthLine = (sp) => { const d = depthRange(sp); return (d.max > d.min ? `${meters(d.min)} – ` : '') + meters(d.max > d.min ? d.max : d.min) + ' m'; };
const sentences = (s) => (String(s).match(/[^.!?…]+[.!?…]*/g) || []).map((x) => x.trim()).filter(Boolean);
export function createStory(narr) {
  let sp = null, subs = [], facts = [], clock = 0, spoke = false;
  const id = () => 'sp-' + sp.id;
  const build = () => {
    const f = (sp.facts && (sp.facts[S.lang] || sp.facts.vi)) || [];
    subs = narr.has(id()) ? sentences(narr.text(id())) : f;
    const size = sizeText(sp, tr, S.lang), diet = text(sp.diet, tr), code = iucnCode(sp);
    facts = [
      size && [t('card.size'), size], [t('card.depth'), depthLine(sp)], diet && [t('card.diet'), diet], [t('dd.cine.iucn'), `${t('iucn.' + code)} (${code})`],
      ...(narr.has(id()) ? f.map((x) => [t('card.facts'), x]) : [])
    ].filter(Boolean);
  };
  return {
    has: () => !!sp && narr.has(id()),
    set(species) { sp = species; clock = 0; spoke = false; build(); },
    rebuild() { if (sp) build(); },
    playing: () => !!sp && narr.playing(id()),
    // gọi NGAY trong cử chỉ bấm (iOS); trả về Promise<boolean> phát được hay không
    play() { if (!this.has()) return Promise.resolve(false); clock = 0; spoke = true; return narr.play(id()); },
    stop() { narr.stopIf('sp-'); },
    tick(dt) { clock += dt; },
    // phụ đề hiện tại: theo tiến độ lời kể; không có tiếng thì đọc chậm lần lượt rồi quay vòng
    subtitle() {
      if (!subs.length) return '';
      const p = this.playing() ? narr.progress() : null;
      if (p && p.d > 0) {
        const total = subs.reduce((n, s) => n + s.length, 0); let acc = 0;
        for (const s of subs) { acc += s.length; if (p.t / p.d <= acc / total) return s; }
        return subs[subs.length - 1];
      }
      return subs[Math.floor(clock / 7) % subs.length];
    },
    // dữ kiện thứ i (đổi theo cú máy)
    fact: (i) => (facts.length ? facts[i % facts.length] : null),
    get spoke() { return spoke; }
  };
}

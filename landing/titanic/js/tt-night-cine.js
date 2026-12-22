// Thẻ tiêu đề điện ảnh cho Đêm định mệnh: thẻ mở đầu chế độ, thẻ cho từng mốc (data/timeline.json), thẻ kết 02:20 dịu (soft). Chỉ hiện khi tua/chạy tốc độ thường hoặc 8x, không hiện khi tua
// nhanh 60x.
import { clock, onMarker, onState } from './tt-night-clock.js';
import { showTitle, hideTitle } from './tt-cine-title.js';

const L = { vi: { open: 'Đêm định mệnh', openK: '14 – 15 THÁNG 4 NĂM 1912', openS: 'Khoảng 2 giờ 40 phút, từ lúc thấy tảng băng đến khi con tàu chìm.', month: 'THÁNG 4 NĂM 1912',
  endT: '02:20 · 15/4/1912', endS: 'Con tàu chìm hoàn toàn. Hơn 1.500 người đã mất; chúng ta nhớ họ.' },
  en: { open: 'The Fateful Night', openK: '14 – 15 APRIL 1912', openS: 'About 2 hours 40 minutes, from sighting the iceberg to the sinking.', month: 'APRIL 1912', endT: '02:20 · 15 April 1912',
    endS: 'The ship has sunk. More than 1,500 people were lost; we remember them.' } };
const lang = () => document.documentElement.lang === 'en' ? 'en' : 'vi';
const first = (s) => { const t = (s || '').trim(), i = t.search(/[.;] /); return (i > 20 ? t.slice(0, i + 1) : t).slice(0, 140); };
let bound = false;
export function bindNightCine() {
  if (!bound) {
    bound = true;
    onMarker((i, ev) => {
      if (!clock.on || !ev || clock.speed > 8 && clock.playing) return;
      const l = L[lang()], en = lang() === 'en', day = ev.day || 14, k = en ? `${day} ${l.month} · ${ev.time}` : `${day} ${l.month} · ${ev.time}`;
      if (ev.soft) showTitle({ kicker: l.month, title: l.endT, sub: l.endS, mood: 'soft', dur: 6500 });
      else showTitle({ kicker: k, title: ev.title, sub: first(typeof ev.desc === 'string' ? ev.desc : ev.desc?.[lang()] || ev.desc?.vi), time: ev.time, cert: ev.certainty,
        mood: /va chạm|tảng băng|collision|iceberg/i.test(JSON.stringify(ev.title)) ? 'tense' : 'calm' });
    });
    onState(() => { if (!clock.on) hideTitle(); });
  }
  const l = L[lang()]; showTitle({ kicker: l.openK, title: l.open, sub: l.openS, dur: 4200 });
}

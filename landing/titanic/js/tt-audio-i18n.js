// Chuỗi giao diện phần Âm thanh + Tường thuật (Vi/En), tách riêng khỏi tt-i18n.js. ta(khoá) theo S.lang.
import { S } from './tt-state.js';
const D = {
  vi: {
    title: 'Âm thanh', on: 'Bật âm thanh', onNote: 'Sóng, gió, nhạc thính phòng, máy tàu và bước chân. Tắt là im lặng hoàn toàn.',
    music: 'Nhạc', sfx: 'Hiệu ứng', narr: 'Tường thuật', musicNote: 'Nhạc thính phòng tự sáng tác, không phải nhạc phim.',
    sub2: 'Phụ đề hai ngôn ngữ', narrOn: 'Tự đọc tường thuật', narrOnNote: 'Đọc giới thiệu khi vào mỗi khu và mốc, kèm phụ đề. Tắt thì không đọc, không phụ đề.',
    skip: 'Bỏ qua phần đang đọc', caption: 'Phụ đề tường thuật', pct: '%',
  },
  en: {
    title: 'Sound', on: 'Sound on', onNote: 'Waves, wind, chamber music, ship engines and footsteps. Off means complete silence.',
    music: 'Music', sfx: 'Effects', narr: 'Narration', musicNote: 'Original chamber music composed for this site, not film music.',
    sub2: 'Subtitles in two languages', narrOn: 'Auto narration', narrOnNote: 'Reads a short introduction when you enter each area or moment, with captions. Off means no voice and no captions.',
    skip: 'Skip current narration', caption: 'Narration caption', pct: '%',
  },
};
export const ta = (k) => D[S.lang]?.[k] ?? D.vi[k] ?? k;
export const AUDIO_I18N = D;

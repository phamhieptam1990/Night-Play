// Chuỗi Vi/En cho tour theo vai và hướng dẫn lần đầu. rt(khoá, n?) theo S.lang; {n} thay bằng số.
import { S } from './tt-state.js';
export const D = {
  vi: {
    title: 'Lên tàu', pickT: 'Chọn một hành khách', pickS: 'Mỗi người là nhân vật tổng hợp, dựng từ số liệu và lời khai có thật, không phải một người có thật.',
    tag: 'Nhân vật tổng hợp', step: 'Điểm {n}', fact: 'Sự thật', src: 'Nguồn', go: 'Đến nơi', goA: 'Bay tới', again: 'Chọn vai khác', quit: 'Dừng vai này',
    locked: 'Hoàn thành vai trước để mở', done: 'Đã hoàn thành', stops: '{n} điểm', cont: 'Tiếp tục', contS: 'Đang đi: {a} · {n}',
    chip: 'Vai {a}, đã qua {n}. Mở điểm tiếp theo', chipEnd: 'Kết thúc', endT: 'Kết thúc hành trình', endLead: 'Con số thật của nhóm này',
    endNote: 'Đây là số liệu của cả nhóm. Nhân vật tổng hợp không phải một người có thật, và ta không kể số phận riêng của họ.',
    unlocked: 'Đã mở khoá vai: {a}', next: 'Đi vai tiếp theo', fin: 'Xong', saved: 'được cứu', of: 'trong', range: 'Dải theo nguồn',
    nightT: 'Qua mắt một hành khách', nightS: 'Đến nơi nhân vật đứng lúc 23:40, theo lộ trình của vai.', nightGo: 'Xem lúc 23:40',
    rowT: 'Lên tàu: chọn một vai', rowS: 'Đi theo hành trình của một hành khách hoặc thuỷ thủ, từ lúc lên tàu đến đêm 14/4.', loading: 'Đang tải…',
    obT: 'Chào mừng lên tàu', obN: 'Bước {a}/{b}', next2: 'Tiếp', skip: 'Bỏ qua', start: 'Bắt đầu',
    ob1t: 'Chạm menu để khám phá', ob1: 'Nút menu ở góc trên phải mở danh sách khu, Đêm định mệnh, xác tàu và bản đồ.',
    ob2t: 'Vào trong con tàu', ob2: 'Chọn một khu rồi đi bộ: kéo cần bên trái để đi, vuốt bên phải để nhìn.',
    ob3t: 'Lên tàu cùng một người', ob3: 'Chọn một vai để đi theo hành trình của họ qua các khu, có lời kể và nguồn.', restart: 'Xem lại hướng dẫn'
  },
  en: {
    title: 'Board the ship', pickT: 'Choose a passenger', pickS: 'Each is a composite character built from real figures and testimony, not a real person.',
    tag: 'Composite character', step: 'Stop {n}', fact: 'The facts', src: 'Sources', go: 'Go there', goA: 'Fly to', again: 'Choose another role', quit: 'Stop this role',
    locked: 'Finish the previous role to unlock', done: 'Completed', stops: '{n} stops', cont: 'Continue', contS: 'In progress: {a} · {n}',
    chip: 'Role {a}, {n} visited. Open the next stop', chipEnd: 'Finish', endT: 'End of the journey', endLead: 'The real figures for this group',
    endNote: 'These are figures for the whole group. The composite character is not a real person, and we do not tell their individual fate.',
    unlocked: 'Role unlocked: {a}', next: 'Take the next role', fin: 'Done', saved: 'saved', of: 'of', range: 'Range by source',
    nightT: 'Through one passenger\'s eyes', nightS: 'Go where the character stands at 23:40, following the role\'s route.', nightGo: 'See at 23:40',
    rowT: 'Board the ship: choose a role', rowS: 'Follow the journey of a passenger or crew member, from boarding to the night of 14 April.', loading: 'Loading…',
    obT: 'Welcome aboard', obN: 'Step {a}/{b}', next2: 'Next', skip: 'Skip', start: 'Start',
    ob1t: 'Tap the menu to explore', ob1: 'The menu button at top right opens the list of areas, the Fateful Night, the wreck and the map.',
    ob2t: 'Step inside the ship', ob2: 'Pick an area then walk: drag the left stick to move, swipe on the right to look.',
    ob3t: 'Board with someone', ob3: 'Choose a role to follow their journey through the areas, with narration and sources.', restart: 'Replay the guide'
  }
};
export const rt = (k, n) => String(D[S.lang]?.[k] ?? D.vi[k] ?? k).replace('{n}', n ?? '');

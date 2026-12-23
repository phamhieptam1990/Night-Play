// Câu đố 5 câu: chọn đáp án, thấy giải thích đúng sự thật (kèm nguồn), không có điểm thua. Đọc data/quiz.json (default hoặc roles[id] khi tour theo vai gọi với arg = id vai).
import { h } from './tt-dom.js';
import { ta, bi } from './tt-act-i18n.js';
import { jsonOf, tell } from './tt-act-ui.js';
import { stamp, setQuiz } from './tt-log-store.js';

export default async function build(ctx) {
  const d = await jsonOf('data/quiz.json'), list = d?.roles?.[ctx.arg] || d?.default || [], root = h('div', { class: 'ta-quiz' }); let i = 0, ok = 0;
  const show = () => {
    if (i >= list.length) { stamp('quiz', ctx.arg || 'default'); setQuiz(ctx.arg || 'default', ok);
      root.replaceChildren(h('p', { class: 'ta-big ta-ok' }, ta('q.score') + ' ' + ok + ' ' + ta('q.of') + ' ' + list.length), h('button', { class: 'ta-btn', type: 'button', onclick: () => { i = 0; ok = 0; show(); } }, ta('q.again')));
      return; }
    const q = list[i], why = h('div', { class: 'ta-why', hidden: true }), next = h('button', { class: 'ta-btn', type: 'button', hidden: true, onclick: () => { i++; show(); } }, i + 1 >= list.length ? ta('q.end') : ta('q.next'));
    const opts = q.a.map((a, k) => h('button', { class: 'ta-opt', type: 'button', onclick: () => { opts.forEach((b, j) => { b.disabled = true; if (j === q.ok) b.dataset.r = 'ok'; else if (j === k) b.dataset.r = 'no'; }); if (k === q.ok) ok++;
      why.hidden = false;
        why.replaceChildren(h('b', null, k === q.ok ? ta('q.right') : ta('q.other')), h('p', null, bi(q.why)), h('small', null, ta('src') + ': ' + (q.sources || []).join(', ')));
        tell(why.textContent); next.hidden = false; next.focus({ preventScroll: true }); } }, bi(a)));
    root.replaceChildren(h('p', { class: 'ta-hint' }, (i + 1) + '/' + list.length), h('h3', { class: 'ta-q' }, bi(q.q)), ...opts, why, next);
  };
  show(); return { title: () => ta('q.t'), el: root };
}

/* Vỏ màn bài: ghép các màn (nghe → làm bài → kết quả; chép chính tả) + thanh nút ở đáy (vùng ngón cái). openLesson(L, {ui,t,list,index,onClose,toList}) → phần tử. */
import { el } from "./l-ui.js";
import { listenView } from "./l-lesson.js";
import { quizView } from "./l-quiz.js";
import { dictView } from "./l-dict.js";
import * as A from "./l-audio.js";
import * as Store from "./l-store.js";
export function lessonEl(L, o) {
  A.prepare();
  const root = el("div", "lp-les"), body = el("div", "lp-body"), act = el("div", "lp-act");
  root.append(body, act);
  const c = { L, t: o.t, ui: o.ui, speed: 1, hasNext: !!o.next, nextLesson: o.next, toList: o.toList,
    save: (p) => { const old = Store.get(L.id) || {}; if (p.score != null) p.score = Math.max(old.score || 0, p.score); if (p.dict != null) p.dict = Math.max(old.dict || 0, p.dict);
      Store.put(L.id, p); o.onSave && o.onSave(); },
    setActs: (a) => act.replaceChildren(...a),
    go: (v) => {
      A.stop();
      const r = (v === "quiz" ? quizView : v === "dict" ? dictView : listenView)(c);
      body.replaceChildren(r.node); act.replaceChildren(...r.acts);
      root.dataset.view = v; root.scrollTop = 0; window.scrollTo(0, 0);
      const p = root.closest(".m-fs-body"); if (p) p.scrollTop = 0;
    } };
  c.go("listen");
  return root;
}

/* Vòng lặp một phiên: pick-situation -> show-prompt -> answer -> analyze -> feedback -> retry | next.  Mỗi trạng thái là một hàm; không đụng DOM. */
import * as Lessons from "./lessons.js";
import * as Progress from "./progress.js";
import { score } from "./scoring.js";
export function createEngine() {
  const S = { lang: null, data: null, sit: null, idx: 0, phase: "pick-situation", said: "", mode: "type", result: null, tries: 0 };
  const subs = [];
  const emit = () => subs.forEach((f) => f(S));
  const item = () => (S.data && S.sit ? S.data.situations.find((s) => s.id === S.sit).items[S.idx] : null);
  const E = {
    state: S,
    item,
    on(f) {
      subs.push(f);
    },
    async setLang(l) {
      S.lang = l;
      S.data = null;
      S.sit = null;
      S.phase = "pick-situation";
      Progress.setLastLang(l);
      emit();
      S.data = await Lessons.load(l);
      emit();
    },
    pickSituation(id, from) {
      S.sit = id;
      S.idx = Math.max(0, Math.min(from || 0, 2));
      E.showPrompt();
    },
    showPrompt() {
      S.phase = "show-prompt";
      S.said = "";
      S.result = null;
      S.tries = 0;
      E.toAnswer();
    },
    toAnswer() {
      S.phase = "answer";
      emit();
    },
    answer(text, mode) {
      S.log = S.log || [];
      S.phase = "analyze";
      S.said = text;
      S.mode = mode;
      S.tries++;
      S.result = score(text, item(), S.lang, mode);
      S.gain = Progress.mark(S.lang, S.sit, S.idx, S.result.best || 0).gain;
      S.phase = "feedback";
      emit();
    },
    retry() {
      S.said = "";
      S.result = null;
      E.toAnswer();
    },
    next() {
      const n = S.data.situations.find((s) => s.id === S.sit).items.length;
      if (S.idx + 1 < n) {
        S.idx++;
        E.showPrompt();
      } else {
        S.phase = "done";
        emit();
      }
    },
    backToPick() {
      S.sit = null;
      S.phase = "pick-situation";
      emit();
    },
  };
  return E;
}

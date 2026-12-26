/* Cảnh 7: tờ rơi của em. Đổi màu, câu mời rồi xuất ảnh dọc 9:16 hoặc PNG để gửi bạn. */
import { art } from "../core/draw-ui.js";
import { flyer, THEMES } from "../core/draw-flyer.js";
import { sharePhoto, savePNG } from "./share.js";

export const SAYS = ["Mang sách tới!", "Vào đổi sách!", "Hẹn gặp nhé!"];
export const posterAct = ({ openBook }) => ({
  title: "Tờ rơi của em",
  reset(S) { S.theme = 0; S.say = 0; },
  render(api) {
    const S = api.S, theme = THEMES[S.theme], doc = () => flyer({ theme, say: SAYS[S.say] });
    api.world.append(art(doc(), "Tờ rơi của em, nền " + theme.name + ", câu mời: " + SAYS[S.say], "good"));
    api.say("Tờ rơi xong rồi. Gửi cả lớp!");
    api.bar(null, [
      { k: "theme", label: "Màu: " + theme.name, dot: theme.bg, fn: () => { S.theme = (S.theme + 1) % THEMES.length; api.render(); } },
      { k: "words", label: "Câu mời khác", fn: () => { S.say = (S.say + 1) % SAYS.length; api.render(); } },
      { k: "photo", label: "Ảnh 9:16", tone: "main", fn: () => sharePhoto(doc()) },
      { k: "png", label: "Tải PNG", fn: () => savePNG(doc()) },
      { k: "so", label: "Sổ tay", fn: openBook },
    ]);
    api.finish();
  },
});

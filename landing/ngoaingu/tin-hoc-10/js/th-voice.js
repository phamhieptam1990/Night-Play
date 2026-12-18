/* Nút nghe giải thích: dùng nút loa CHUNG của Ngoại Ngữ (js/ui/speak-btn.js; giọng thật nếu có, không thì giọng máy). TH10.makeSpeak(getText) → nút. */
import { speakBtn } from "/ngoaingu/js/ui/speak-btn.js";
window.TH10.makeSpeak = (getText) => speakBtn(getText, "vi", { size: "md", label: "Nghe giải thích", cls: "th-spk" });

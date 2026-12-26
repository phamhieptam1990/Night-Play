/* Cảnh 1: đi vắng, chạm thử đồ trong nhà. Cảnh 2: cắm mạng, đặt luật "về tới cửa thì bật quạt" (IoT). */
import { AT, ROOM_BOX } from "../core/home-room.js";

const THINGS = {
  speaker: { name: "Loa", talk: "Loa trả lời: “Nhà vẫn ổn!”", smart: true },
  camera: { name: "Camera", talk: "Camera gửi hình: cửa đang đóng.", smart: true },
  calendar: { name: "Lịch", talk: "Lịch im re: chỉ để xem.", smart: false },
  scale: { name: "Cân", talk: "Cân im: chỉ đo, không nối mạng.", smart: false },
};
export const touchAct = ({ home, room }) => {
  let last = "";
  return {
    title: "Đi vắng, chạm thử đồ",
    reset(S) { S.tried = []; last = ""; },
    render(api) {
      const S = api.S;
      home.show("room", ROOM_BOX);
      room.home(false);
      ["camera", "speaker", "fan", "lamp"].forEach((id) => room.wire(id, false));
      room.lamp(false); room.fan(false); room.night(false);
      room.speak(last === "speaker");
      room.look(last === "camera");
      const all = S.tried.length === 4;
      home.pins(Object.entries(THINGS).map(([id, t]) => {
        const got = S.tried.includes(id);
        return { k: "p-" + id, at: AT[id], state: got ? (t.smart ? "on" : "off") : "ask",
          text: got ? `${t.name} ${t.smart ? "✓" : "✕"}` : t.name,
          aria: got ? `${t.name}: ${t.smart ? "trả lời" : "im"}` : "Thử " + t.name,
          tap: () => { last = id; if (!S.tried.includes(id)) S.tried.push(id); t.smart ? api.good() : api.bad(); api.render(); } };
      }));
      api.say(last ? (THINGS[last].smart ? "✓ " : "✕ ") + THINGS[last].talk : "Cái cân nhà bạn có khôn không?");
      api.bar(all ? "Thông minh: nối mạng và tự làm được một số việc." : `Em đi vắng, chạm thử từ điện thoại: ${S.tried.length}/4.`,
        all ? [{ k: "back", label: "Thử lại", tone: "back", fn: api.rewind }] : []);
      if (all) api.finish();
    },
  };
};

const PLUG = { camera: "Camera", speaker: "Loa", fan: "Quạt", lamp: "Đèn" };
export const netAct = ({ home, room }) => {
  let note = "";
  return {
    title: "Cắm mạng, đặt luật",
    reset(S) { S.wired = []; S.rule = false; S.back = false; S.miss = false; note = ""; },
    render(api) {
      const S = api.S, wired = S.wired;
      home.show("room", ROOM_BOX);
      room.night(false); room.speak(false); room.look(wired.includes("camera") && S.back); room.lamp(false);
      Object.keys(PLUG).forEach((id) => room.wire(id, wired.includes(id)));
      const runs = S.back && S.rule && wired.includes("fan");
      room.home(S.back);
      room.fan(runs);
      home.pins([
        ...Object.entries(PLUG).map(([id, name]) => ({ k: "p-" + id, at: AT[id], state: wired.includes(id) ? "on" : "ask",
          text: name + (wired.includes(id) ? " ✓ mạng" : ""), aria: (wired.includes(id) ? "Rút dây " : "Cắm mạng cho ") + name,
          tap: () => {
            const i = wired.indexOf(id);
            i >= 0 ? wired.splice(i, 1) : wired.push(id);
            note = i >= 0 ? "Đã rút dây " + name.toLowerCase() + "." : name + " đã vào mạng.";
            S.back = false;
            api.render();
          } })),
        { k: "p-scale", at: AT.scale, state: "off", text: "Cân ✕", aria: "Cân không có cổng mạng",
          tap: () => { note = "✕ Cân chỉ đo, không có cổng mạng."; api.bad(); api.render(); } },
      ]);
      api.say(note || (S.back ? (runs ? "✓ Vừa tới cửa, quạt tự quay!" : !S.rule ? "✕ Chưa có luật, quạt đứng im." : "✕ Quạt chưa vào mạng, không nghe lệnh.")
        : "Chạm từng món để cắm dây mạng."));
      api.bar(S.back && runs ? "Nhiều thiết bị nối Internet, trao đổi dữ liệu: IoT." : "Nối mạng rồi đặt luật cho nhà.", [
        { k: "rule", label: "Nếu về tới cửa thì bật quạt", on: S.rule, wide: true, fn: () => { S.rule = !S.rule; S.back = false; note = ""; api.render(); } },
        { k: "go", label: S.back ? "Em đi ra" : "Em về nhà", tone: "main", fn: () => {
          S.back = !S.back;
          note = "";
          if (S.back) S.rule && wired.includes("fan") ? api.good() : api.bad();
          else note = "Em đi ra, quạt tắt.";
          api.render();
        } },
      ]);
      if (runs) api.finish();
    },
  };
};

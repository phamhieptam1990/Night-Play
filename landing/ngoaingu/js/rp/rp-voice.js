/* Giọng cho hội thoại AI nhập vai: (1) hàng đợi đọc theo câu khi chữ đang stream, không đọc chồng; (2) "chế độ gọi": micro tự mở sau khi AI đọc xong,
   tự gửi khi người học im lặng, tạm tắt khi AI đang đọc. Logic tách câu/hàng đợi là hàm thuần (test: scripts/ngoaingu/test-rp-voice.js). */
import * as Speech from "../learn/speech.js";
import { segments } from "./rp-lang-seg.js";
import { strip, voiceSegs } from "./rp-tags.js";
import { isTeen } from "./rp-age.js";
import { silenceMs, isOn as autoOn } from "./rp-autosend.js";
import * as TTS from "./rp-tts-play.js";   // giọng máy chủ (Kokoro/VieNeu) có dự phòng giọng máy

const END = /[.!?…]+(?:["')\]”’]|\{\/(?:vi|en)\})*(?=\s)|[。！？]+["')\]”’」』]*|\n+|:(?=\s+["“])/g;   // + dấu hai chấm trước ngoặc kép: tách "Bạn thử nói nhé:" (giọng Việt) khỏi câu Anh trong ngoặc (giọng Anh)
/* XẢ SỚM: câu đầu của lượt chưa tới dấu chấm mà đã có một vế (≥ 14 ký tự) kết thúc bằng dấu phẩy/chấm phẩy/hai chấm/gạch dài rồi tới chữ kế → đọc ngay vế đó (tiếng đầu ra sớm hơn cả một câu) */
const EARLY = /^([^\n]{14,}?[,;:—，、：])\s+(?=\S)/;
const ABBR = /\b(?:mr|mrs|ms|dr|prof|st|sr|jr|vs|etc|no|e\.g|i\.e)\.$/i;
const LONG = 140,
  WAIT_SRV = 9000;

/* Cắt phần đã đủ câu khỏi bộ đệm. final=true: phần còn lại cũng thành câu. Trả { sents, rest }. Câu quá ngắn (<4 ký tự) gộp với câu sau. */
export function splitSentences(buf, final) {
  const sents = [];
  let from = 0,
    m;
  END.lastIndex = 0;
  while ((m = END.exec(buf))) {
    const cut = m.index + m[0].length,
      piece = buf.slice(from, cut);
    if (ABBR.test(piece.trim()) || piece.trim().length < 4) continue;
    sents.push(piece.trim());
    from = cut;
  }
  let rest = buf.slice(from);
  while (rest.length > LONG) {   // không có dấu câu mà dài: ngắt ở dấu phẩy/khoảng trắng gần cuối
    const k = Math.max(rest.lastIndexOf(", ", LONG), rest.lastIndexOf("; ", LONG)),
      c = k > 40 ? k + 1 : rest.lastIndexOf(" ", LONG);
    if (c < 40) break;
    sents.push(rest.slice(0, c).trim());
    rest = rest.slice(c);
  }
  if (final && rest.trim()) {
    sents.push(rest.trim());
    rest = "";
  }
  return { sents, rest };
}

/* Hàng đợi đọc. say(text, rate, onend) -> false nếu không đọc được (không có giọng). Mỗi câu đọc xong mới tới câu sau.
   feed(delta) khi stream; finish(full, replace) khi có bản cuối; stop() xoá hàng, huỷ lệnh đang đọc; on.state(bool đang đọc); on.idle() khi đọc hết.
   Phụ đề karaoke (rp-sub.js): on.sent(text, rate) -> hooks {start, boundary, end(real), skip} cho từng câu (say nhận hooks làm tham số 4); on.stop() khi dừng. */
export function createSpeaker(say, on, timers) {
  const T = timers || { set: (f, ms) => setTimeout(f, ms), clear: (id) => clearTimeout(id) };   // bọc lại: gọi setTimeout với this khác window sẽ lỗi "Illegal invocation"
  let q = [],
    buf = "",
    fed = "",
    playing = false,
    closed = true,
    first = true,
    gen = 0,
    wd = 0,
    slow = false;
  const rate = () => (slow ? 0.7 : 1);
  const state = (v) => on.state && on.state(v);
  function maybeIdle() {
    if (playing || q.length || !closed) return;
    state(false);
    const g = gen;
    T.set(() => g === gen && on.idle && on.idle(), 0);
  }
  function pump() {
    if (playing) return;
    if (!q.length) return maybeIdle();
    const text = q.shift(),
      g = gen;
    playing = true;
    let over = false;
    const h = (on.sent && on.sent(text, rate())) || {};
    const done = (src) => {
      if (over || g !== gen) return;
      over = true;
      T.clear(wd);
      playing = false;
      if (h.end) h.end(src !== "wd");
      pump();
    };
    state(true);
    const arm = (ms) => { T.clear(wd); wd = T.set(() => done("wd"), ms); };   // máy không báo onend (lỗi Chrome/Safari): tự sang câu kế
    const h2 = { ...h, start() { arm(Math.max(3000, (text.length * 130) / rate()) + 1500); return h.start && h.start.apply(h, arguments); } };   // có tiếng rồi: hạn tính lại từ lúc đó
    const ok = say(text, rate(), done, h2);
    if (!ok) return (h.skip && h.skip(), done());
    arm(WAIT_SRV);   // trước khi có tiếng: giọng máy chủ có thể mất tới ~4,5 s mới phát (rồi mới lùi giọng máy)
  }
  const push = (s) => {
    q.push(s);
    on.queued && on.queued(s);
    pump();
  };
  return {
    open() {
      closed = false;
      first = true;
      buf = fed = "";
    },
    /* whole = true: mỗi mảnh d là MỘT CÂU hoàn chỉnh (server lọc theo câu cho trẻ < 13, đã bỏ khoảng trắng cuối) → thêm khoảng trắng ảo để câu được nói NGAY khi tới,
       không đợi tới khi câu sau đến mới thấy "dấu chấm + khoảng trắng" (đo: trễ thêm đúng bằng thời gian AI sinh câu kế). fed vẫn là chữ thật, không có khoảng ảo. */
    feed(d, whole) {
      closed = false;
      fed += d;
      buf += d + (whole && /[.!?…]["')\]”’]*$|\{\/(?:vi|en)\}$/.test(String(d).trimEnd()) ? " " : "");
      const r = splitSentences(buf, false);
      buf = r.rest;
      r.sents.forEach(push);
      if (r.sents.length) first = false;
      else if (first) {
        const m = EARLY.exec(buf);
        if (m) { push(m[1].trim()); buf = buf.slice(m[0].length); first = false; }
      }
    },
    /* bản cuối từ server: nếu khác phần đã đọc (replace / chuẩn hoá) thì dừng và đọc lại bản an toàn, ngược lại đọc nốt phần còn lại */
    finish(full, replace) {
      full = String(full || "");
      if (replace || !full.startsWith(fed)) {
        this.stop();
        closed = false;
        splitSentences(full, true).sents.forEach(push);
      } else {
        buf += full.slice(fed.length);
        splitSentences(buf, true).sents.forEach(push);
      }
      buf = "";
      fed = full;
      closed = true;
      pump();
    },
    /* đọc một đoạn có sẵn (nút nghe lại / không stream) */
    say(text) {
      this.stop();
      this.finish(text, true);
    },
    stop() {
      gen++;
      first = true;
      T.clear(wd);
      q = [];
      buf = "";
      playing = false;
      closed = true;
      try {
        if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
      } catch (e) {}
      if (on.stop) on.stop();
      state(false);
    },
    setSlow(v) {
      slow = !!v;
    },
    get slow() {
      return slow;
    },
    get busy() {
      return playing || q.length > 0;
    },
  };
}

/* chế độ gọi: có Web Speech API thì hiện mic, không thì ẩn (gõ chữ + đọc to), kể cả iOS */
export const canCall = () => Speech.canListen();
const LOW = 0.6,
  MAX_TRY = 3,
  MAX_QUIET = 20,   // im lặng: cứ nghe lại, tới ngần này lần liền mới thôi
  MAX_NET = 2;   // lỗi mạng của Web Speech: thử lại tối đa ngần này lần. Thời gian im lặng để tự gửi: rp-autosend.js

/* opts: { lang, canOpen(): composer sẵn sàng, onSubmit(text), onReview(text): độ tin cậy thấp -> cho sửa, onNotice(key), onMascot(state), onCall(bool),
   onInterim(text, finLen): chữ nhận dạng trực tiếp, sub: phụ đề karaoke (rp-sub.js create) } */
export function createVoice(o) {
  let stopMic = null,
    inCall = false,
    tries = 0,
    quiet = 0,
    netTry = 0,
    wasCall = false,
    paused = false,
    speaking = false,
    gone = false,
    retried = false,
    warned = false,
    pending = false,
    unlocked = false,
    sess = 0,
    voiced = false,
    sentTap = false,
    heard = "";
  const blocked = () => !unlocked && typeof navigator !== "undefined" && !!navigator.userActivation && !navigator.userActivation.hasBeenActive;
  const mascot = () => o.onMascot && o.onMascot(stopMic ? "listen" : speaking ? "speak" : "think");
  let chain = 0;   // số lượt đọc: câu cũ bị dừng/thay thì các đoạn còn lại của nó không được tự đọc tiếp
  /* một câu có thể trộn Việt + Anh ("Itinerary là lịch trình."): đọc lần lượt từng đoạn bằng đúng giọng; phụ đề nhận charIndex đã cộng vị trí đoạn */
  let tagSt = { stack: [], seen: false },   // trạng thái thẻ {vi} mang qua các câu của MỘT lượt trả lời
    ptag = { stack: [], seen: false };   // bản riêng cho việc tải sẵn (đi trước tagSt theo hàng đợi)
  function speakSegs(text, rate, onend, h) {
    const tone = (o.tone && o.tone()) || {},   // giọng biểu cảm theo mood: { rate, pitch } nhân vào (rp-chat.js toneOf)
      // đoạn có thẻ → theo thẻ; đoạn KHÔNG thẻ (AI quên {vi}) → đoán theo chữ cái (rp-tags.js voiceSegs)
      segs = voiceSegs(text, tagSt, o.lang, segments),
      my = ++chain;
    if (!segs.length) return (setTimeout(onend, 0), true);   // câu chỉ có thẻ/khoảng trắng: coi như đọc xong
    const play = (i) => {
      const s = segs[i],
        last = i === segs.length - 1;
      return TTS.speak(s.text, s.lang, {
        rate: rate * (tone.rate || 1),
        pitch: tone.pitch,
        onstart: h ? (i === 0 ? h.start : h.seg ? () => h.seg(s.at) : undefined) : undefined,   // đoạn sau của câu trộn: báo vị trí chữ cho phụ đề (h.seg nếu có)
        onboundary: h && h.boundary ? (ev) => h.boundary({ name: ev && ev.name, charIndex: ((ev && ev.charIndex) | 0) + s.at }) : undefined,
        onend: () => my === chain && (last ? onend() : play(i + 1) || onend()),   // đoạn sau không có giọng: bỏ qua, coi như xong câu
      });
    };
    return play(0);
  }
  const speaker = createSpeaker(
    (text, rate, onend, h) => {
      const mute = o.muted && o.muted(),
        stuck = !mute && blocked();   // chưa có cử chỉ người dùng: Chrome chặn tự phát tiếng
      if (mute || stuck) {   // không đọc: chữ + phụ đề ảo chạy theo nhịp đọc rồi sang câu kế
        if (stuck) {
          pending = true;
          if (!warned) ((warned = true), o.onBlocked && o.onBlocked());
        }
        h && h.skip && h.skip();
        setTimeout(onend, Math.max(500, (text.length * 75) / rate));
        return true;
      }
      return speakSegs(text, rate, onend, h);
    },
    {
      queued: (text) => !(o.muted && o.muted()) && voiceSegs(text, ptag, o.lang, segments).forEach((s) => TTS.prefetch(s.text, s.lang)),   // tải sẵn clip ngay khi câu vào hàng đợi
      sent: (text, r) => o.sub && o.sub.startSpeak(strip(text), { rate: r * ((((o.tone && o.tone()) || {}).rate) || 1), lang: o.lang }),   // tốc độ giọng thực: r × nhịp mood (rp-sub tự hiệu chỉnh phần còn lại)
      stop: () => (chain++, TTS.stop(), o.sub && o.sub.halt()),
      state: (v) => {
        speaking = v;
        if (v) closeMic();
        if (!v) o.onMascot && o.onMascot(stopMic ? "listen" : "idle");
        else mascot();
      },
      idle: () => (o.sub && o.sub.finish(), o.onIdle && o.onIdle(), tryOpen()),   // onIdle: AI ĐỌC XONG (không phải lúc nhận xong dữ liệu) → bắt đầu đếm im lặng
    },
  );
  const feed0 = speaker.feed;   // trẻ < 13: server gửi từng câu hoàn chỉnh; 13+: mảnh chữ thô (đọc theo quy tắc cũ)
  speaker.feed = function (d) { return feed0.call(this, d, !isTeen()); };
  /* mỗi lượt trả lời mở lại trạng thái thẻ {vi}; dừng/đọc lại từ đầu cũng vậy */
  for (const k of ["open", "stop"]) {
    const f = speaker[k];
    speaker[k] = function () { tagSt = { stack: [], seen: false }; ptag = { stack: [], seen: false }; return f.apply(this, arguments); };
  }
  function closeMic() {
    const s = stopMic;
    sess++;   // bỏ kết quả của lần nghe cũ: đóng micro chủ động thì không tự gửi chữ dở dang
    stopMic = null;
    if (s) (s.cancel || s)();   // đóng chủ động: huỷ, không gửi
  }
  function setCall(v) {
    inCall = v;
    o.onCall && o.onCall(v);
  }
  function tryOpen() {
    if (gone || !inCall || paused || stopMic || speaker.busy || !o.canOpen()) return;
    heard = "";
    voiced = false;
    sentTap = false;
    const auto = autoOn(),
      my = ++sess,
      live = () => my === sess;
    const mine = (stopMic = Speech.listen((o.recLang && o.recLang()) || o.lang, {
      silenceMs: silenceMs(),   // bật tự gửi: im ~0,8 s sau chữ cuối là gửi; tắt: giữ chữ tới khi bé bấm
      hold: !auto,
      waitModel: true,   // khung chat đã đợi mô hình ở màn chào: không lùi sang Web Speech giữa chừng
      onVoice: () => live() && (voiced = true),   // VAD thấy tiếng nói: bấm micro lúc này là GỬI (chữ có thể chưa chép xong)
      onStart: () => o.onMascot && o.onMascot("listen"),
      onInterim: (x, fl) => live() && ((heard = x.trim()), o.onInterim && o.onInterim(x, fl)),
      onText: (x, conf) => {
        if (!live()) return;
        tries = quiet = netTry = 0;
        stopMic = null;
        if (conf > 0 && conf < LOW) {   // nghe không chắc: hiện cho người học sửa, tạm dừng vòng nghe tới lượt AI kế
          paused = true;
          o.onReview(x);
        } else {
          if (!sentTap && o.onSend) o.onSend();   // tự gửi (không bấm): cũng mờ thẻ mic + nói câu đệm tức thì như khi bấm gửi
          o.onSubmit(x);
        }
      },
      onError: (c, raw) => {
        if (!live()) return;
        stopMic = null;
        if (c === "quota") { o.onNotice("sttQuota"); return retry("quota"); }   // hết phút nghe đa ngôn ngữ: báo, rồi nghe tiếp bằng Web Speech
        if (c === "network" && ++netTry <= MAX_NET) return retry("net");   // mạng chập chờn: thử lại trước khi báo
        const KEY = { denied: "micDenied", unsupported: "noMic", service: "micService", network: "micNetwork", nomic: "micNone" };
        if (KEY[c]) {   // lỗi không tự hết: nói rõ lý do (kèm mã gốc để chẩn đoán) rồi thoát chế độ gọi, KHÔNG thử lại vòng lặp
          o.onNotice(KEY[c], raw || c);
          exit();
        } else retry(c);
      },
      onEnd: (got) => {
        if (!live()) return;
        if (stopMic === mine) stopMic = null;
        if (!got && inCall && !paused && !speaker.busy && !retried) retry("nospeech");
        retried = false;
        if (!stopMic) o.onMascot && o.onMascot(speaking ? "speak" : "idle");
      },
    }));
  }
  function retry(code) {
    retried = true;
    if (code === "nospeech") {   // im lặng không phải lỗi: không thoát gọi sớm, chỉ báo lần đầu
      if (++quiet > MAX_QUIET) { o.onNotice("rp.callNoSpeech"); return exit(); }
      if (quiet === 1) o.onNotice("nospeech");
    } else if (code !== "net" && ++tries > MAX_TRY) {
      o.onNotice("rp.callFail");
      return exit();
    }
    setTimeout(tryOpen, 350);
  }
  function exit() {
    closeMic();
    tries = quiet = netTry = 0;
    paused = false;
    setCall(false);
    o.onMascot && o.onMascot(speaking ? "speak" : "idle");
  }
  const hide = () => {
    if (document.hidden) { wasCall = wasCall || inCall; speaker.stop(); exit(); }   // nền: tắt mic + giọng, nhớ đang gọi
    else if (wasCall && !gone) { wasCall = false; setCall(true); tryOpen(); }   // quay lại: bật lại vòng nghe
  };
  document.addEventListener("visibilitychange", hide);
  return {
    speaker,
    get inCall() {
      return inCall;
    },
    /* bấm micro/thẻ người học: đang nghe và đã có chữ -> gửi ngay; đang nghe chưa có chữ -> thoát gọi; chưa nghe -> bắt đầu nghe */
    tap() {
      if (stopMic && (heard || voiced)) return ((sentTap = true), o.onSend && o.onSend(), stopMic());   // bấm để GỬI: báo cho giao diện mờ micro ngay
      this.toggleCall();
    },
    toggleCall() {
      if (inCall) return (wasCall = false, exit());
      tries = quiet = netTry = 0;
      wasCall = false;
      paused = false;
      setCall(true);
      tryOpen();
    },
    resume() {   // AI trả lời xong / người học vừa gửi: cho vòng nghe chạy tiếp ở lượt sau
      paused = false;
      if (!speaker.busy) tryOpen();
    },
    pause() {
      closeMic();
    },
    /* cử chỉ đầu tiên của người dùng (chạm bất kỳ đâu): mở khoá giọng; trả true nếu trước đó có câu bị chặn (cần đọc lại câu AI đang chờ) */
    unlock() {
      const was = pending;
      unlocked = true;
      pending = false;
      return was;
    },
    get blocked() {
      return blocked();
    },
    userActive() {   // người học gõ/nói: AI im ngay
      speaker.stop();
    },
    exit() { wasCall = false; exit(); },   // người dùng chủ động thoát: không tự bật lại
    destroy() {
      gone = true;
      document.removeEventListener("visibilitychange", hide);
      speaker.stop();
      exit();
    },
  };
}

/* Quay màn hình app Học Vui THẬT bằng Chrome (CDP screencast) kèm bàn tay chạm và phụ đề chèn ngay trong trang → clip mp4 720×1480 + mốc thời gian chạm (cho tiếng "tạch"). */
const fs = require("fs"), os = require("os"), path = require("path"), { spawnSync } = require("child_process"), puppeteer = require("puppeteer-core");
const { serve } = require("./host"), FFMPEG = process.env.FFMPEG || "ffmpeg";
/* bàn tay: ảnh 108×132, đầu ngón trỏ ở (48,5); hiển thị rộng 58px → đầu ngón ở (25.8,2.7) */
const HAND = "data:image/svg+xml;base64," + fs.readFileSync(path.join(__dirname, "../assets/hand.svg")).toString("base64");
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const OV_CSS = `#ovh{position:fixed;left:0;top:0;z-index:2147483647;width:58px;pointer-events:none;transition:transform .38s cubic-bezier(.3,.7,.3,1),opacity .2s;opacity:0;filter:drop-shadow(0 4px 5px rgba(0,0,0,.5))}
#ovh img{display:block;width:58px;transform-origin:26px 3px}#ovh img.press{animation:ovp .3s ease-out}
@keyframes ovp{0%{transform:scale(1)}40%{transform:scale(.9)}100%{transform:scale(1)}}
#ovr{position:fixed;z-index:2147483646;width:56px;height:56px;margin:-28px 0 0 -28px;border-radius:50%;border:4px solid #fff;pointer-events:none;opacity:0}
#ovr.go{animation:ovr .5s ease-out}@keyframes ovr{0%{opacity:.95;transform:scale(.3)}100%{opacity:0;transform:scale(1.7)}}
#ovc{position:fixed;left:14px;right:14px;top:58px;z-index:2147483645;text-align:center;font:800 21px/1.25 Inter,system-ui,sans-serif;color:#fff;padding:12px 16px;border-radius:18px;background:rgba(10,12,28,.8);border:1.5px solid rgba(255,255,255,.22);pointer-events:none;opacity:0;transform:translateY(-14px);transition:opacity .25s,transform .25s}
#ovc.on{opacity:1;transform:none}#ovc b{color:#7CF0C0}`;
class Rec {
  /* opt (có mặc định như cũ): vw,vh = khung nhìn CSS; ow,oh = kích thước mp4 xuất ra; dsf = tỉ lệ điểm ảnh */
  constructor(lang, seed, opt) { this.lang = lang; this.seed = seed || null; this.o = Object.assign({ vw: 390, vh: 802, ow: 720, oh: 1480, dsf: 2 }, opt || {}); this.frames = []; this.taps = []; }
  async open() {
    this.b = await puppeteer.launch({ executablePath: CHROME, headless: "new", args: ["--mute-audio", "--autoplay-policy=no-user-gesture-required"] });
    this.p = await this.b.newPage(); await this.p.setViewport({ width: this.o.vw, height: this.o.vh, deviceScaleFactor: this.o.dsf, isMobile: true, hasTouch: true });
    await serve(this.p); this.p.on("pageerror", (e) => console.log("  lỗi trang:", e.message.slice(0, 100)));
    await this.p.evaluateOnNewDocument((lang) => { try { localStorage.setItem("lang", lang); } catch (e) {} }, this.lang);
    if (this.seed) await this.p.evaluateOnNewDocument((m) => { try { for (const k in m) localStorage.setItem(k, m[k]); localStorage.setItem("learn:subj", "toan"); sessionStorage.setItem("learn:pg", String(Date.now())); } catch (e) {} }, this.seed);
    this.cdp = await this.p.createCDPSession();
    this.cdp.on("Page.screencastFrame", async (f) => { this.frames.push({ data: f.data, ts: f.metadata.timestamp }); try { await this.cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }); } catch (e) {} });
    return this;
  }
  async go(url) {
    await this.p.goto("http://localhost" + url, { waitUntil: "load" });
    await this.p.evaluate((css, hand) => { const s = document.createElement("style"); s.textContent = css;
      document.head.appendChild(s); document.body.insertAdjacentHTML("beforeend", `<div id="ovh"><img src="${hand}"></div><div id="ovr"></div><div id="ovc"></div>`); }, OV_CSS, HAND);
    await this.w(800);
  }
  w(ms) { return new Promise((r) => setTimeout(r, ms)); }
  async start() { this.frames = []; this.taps = []; await this.cdp.send("Page.startScreencast", { format: "jpeg", quality: 88, maxWidth: Math.round(this.o.vw * this.o.dsf), maxHeight: Math.round(this.o.vh * this.o.dsf), everyNthFrame: 1 }); await this.w(300); this.clock = Date.now(); }
  async stop() { await this.cdp.send("Page.stopScreencast"); }
  now() { return (Date.now() - this.clock) / 1000; }
  async cap(html) { await this.p.evaluate((h) => { const c = document.getElementById("ovc"); if (!h) return c.classList.remove("on"); c.innerHTML = h; c.classList.add("on"); }, html || ""); }
  /* chạm vào phần tử (selector hoặc ElementHandle): tay bay tới, nhấn, rồi tap thật */
  async tap(sel, onHit) {
    const h = typeof sel === "string" ? await this.p.$(sel) : sel; if (!h) { console.log("  không thấy", sel); return false; }
    await h.evaluate((e) => e.scrollIntoView({ block: "nearest" })); const bb = await h.boundingBox(); const x = bb.x + bb.width / 2, y = bb.y + bb.height / 2;
    await this.p.evaluate((x, y) => { const f = document.getElementById("ovh"); f.style.opacity = 1; f.style.transform = `translate(${x - 25.8}px,${y - 2.7}px)`; }, x, y);
    await this.w(430);
    await this.p.evaluate((x, y) => { const h = document.querySelector("#ovh img"); h.classList.remove("press"); void h.offsetWidth; h.classList.add("press");
      const r = document.getElementById("ovr"); r.style.left = x + "px"; r.style.top = y + "px"; r.classList.remove("go"); void r.offsetWidth; r.classList.add("go"); }, x, y);
    this.taps.push(this.now()); await this.p.touchscreen.tap(x, y); if (onHit) await onHit(); await this.w(260);
    await this.p.evaluate(() => { document.getElementById("ovh").style.opacity = 0; }); return true;
  }
  /* ghi clip: ghép khung (thời gian thật) thành mp4 720×1480 30fps; thư mục tạm của hệ điều hành tự dọn */
  save(out) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rec-")), fr = this.frames; let list = "";
    fr.forEach((f, i) => { fs.writeFileSync(path.join(dir, i + ".jpg"), Buffer.from(f.data, "base64")); const d = i < fr.length - 1 ? fr[i + 1].ts - f.ts : .1; list += `file '${i}.jpg'\nduration ${Math.max(.001, d).toFixed(4)}\n`; });
    list += `file '${fr.length - 1}.jpg'\n`; fs.writeFileSync(path.join(dir, "l.txt"), list);
    const r = spawnSync(FFMPEG, ["-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", path.join(dir, "l.txt"), "-vf", "fps=30,scale=" + this.o.ow + ":" + this.o.oh + ":flags=lanczos", "-c:v", "libx264", "-crf", "20", "-pix_fmt", "yuv420p", out]);
    if (r.status) console.log(String(r.stderr));
    return { dur: fr[fr.length - 1].ts - fr[0].ts, taps: this.taps.slice() };
  }
  /* cuộn mượt: cuộn phần tử cuộn được lớn nhất (hoặc cả trang) tới y trong ms */
  async scroll(y, ms) {
    await this.p.evaluate((y, ms) => new Promise((done) => {
      let el = document.scrollingElement, best = el.scrollHeight - innerHeight;
      document.querySelectorAll("*").forEach((e) => { const o = getComputedStyle(e).overflowY; if ((o === "auto" || o === "scroll") && e.scrollHeight - e.clientHeight > best + 20) { el = e; best = e.scrollHeight - e.clientHeight; } });
      const y0 = el.scrollTop, t0 = performance.now(), step = (t) => { const k = Math.min(1, (t - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; el.scrollTop = y0 + (y - y0) * e; k < 1 ? requestAnimationFrame(step) : done(); };
      requestAnimationFrame(step);
    }), y, ms);
  }
  async close() { await this.b.close(); }
}
module.exports = { Rec };

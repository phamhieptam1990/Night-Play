# Bộ dùng chung bài "lướt" (landing/tinhoc/luot/core/). Dựng bài mới chỉ cần đọc tệp này.

## Khung tối thiểu một bài `luot/bNN/`
- `index.html` (chép từ bài gần giống: b03 = 3D, b09 = chuyện, b20 = mã + vườn), `bNN.css` (nền, màu), `main.js`, các cảnh, `sotay.js` (PRINT), `so/index.js`.
- HTML bắt buộc: css `../core/luot.css sheet.css sotay.css` + css riêng + `../core/so/so.css so/so.css`; `<canvas id="gl">`, `<div id="swipe">`,
  `<p id="cap" class="cap">`, `<div id="hots">`, `<div id="bar" class="bar" hidden>`, `<button id="snd">`, `<nav id="nav">`, `<p id="live" class="sr" aria-live="polite">`, `<div id="modal">`.
- Sổ tay (`core/so/so.js`, cách khai báo cảnh: TINHOC-SO-TAY-MOI.md). Robot: `scripts/ngoaingu/luot/walk-bNN.js`, `extra-bNN.js`, `sotay.js bNN w h fs tag`.

```js
const stage = createStage($("#gl")), mat = nightMaterial();               // core/stage.js, core/mat.js
const pager = createPager({ count: N, start, titles, onChange: show, onDrag: (dy) => stage.setDrag(dy),
  onEnd: () => book.open(0), onSide: () => book.open(PAGE[cur]) });        // core/pager.js; pager.call(true) = xong cảnh
function show(i, quiet) { say(intro); stage.focus(ô); stage.frame(BOX, quiet, 0, 1, { yaw, pitch, lift }); document.documentElement.dataset.floor = i + 1; }
stage.onTick((dt, t) => { /* chuyển động; đặt nút hot theo stage.project/unit */ }); stage.run(!document.hidden);
window.__luot = { stats: stage.stats, pager, book, save, get floor() { return cur; }, ready: true };   // robot đọc
```
- `core/ui.js`: `$`, `el(tag, attrs, kids)`, `say(lời)`, `announce`, `hot({label, at, size, tap, drag, drop, key})`. `core/sound.js`: `sfx.tick/clack/win/off/swoosh`, `buzz`.
- `core/share.js`: `openShare("photo"|"clip"|"dare", info)`; `core/sheet.js`: `openSheet(tên, build)`. Lưu: `localStorage["th-luot-bNN"]`. Mọi nút có `data-k`, chạm ≥ 44px.
- Nhập three: `"/vu-tru/lib/three.module.min.js"`.

## Khối mã và chip: `core/code.js` + `code.css` (nạp trước css bài)
HTML: `#code > #lines + #vars + #runrow`. `createCode({cur, change, fns, lines?, vars?})` -> `{render, show(src), highlight(i), vars(html)}`.
```js
const lv = { code: (p) => ["for i in range({n}):", "    toi(i)"], ctl: { n: { min: 0, max: 9 } } };  // hoặc { options: [...] }; indent/move: tên tham số
const code = createCode({ fns: ["toi"], cur: () => ({ lv, p }), change: (name, v) => { p[name] = v; chayLai(); } });
code.render(); code.highlight(dòng);
```

## Chạy Python: `core/py.js` (chi tiết: STATE-TINHOC-PY.md)
`run(mã, {host, inputs, maxSteps})` -> `{trace:[{line, vars, act}], error, vars, output}`; `createProgram(mã).next(dữ liệu)` chạy từng bước.
```js
const res = run("x = doam()\nprint(x)", { host: { doam: () => 20 } });
for (const s of res.trace) { code.highlight(s.line); if (s.act.name === "print") out += s.act.text + s.act.end; }
```

## Khung chuyện, máy giả, tua lại: `core/story.js` + `story.css` + `story-audio.js`
`createStory({scenes, draw, ping, solved, intro, extras, final})` -> `{set(i), enter(), picture(vig, state, nhãn, art), trim(), rewind(), swipe(), cancel(), feed, replies}`.
HTML: chép `<main id="stage">` của b09 (`#cap, #play > #side(#view, #tag) + #phonewrap > #phone(#who, #appn, #feed, #replies)`).
```js
const scenes = [{ title, app, who, vig: "phish", intro, msgs: [{ from: "them", text }],   // from: them|me|sys|files|app|wifi|profile
  choices: [{ label, k: "bad", cap, add: [], tag }] }];   // k: good|bad|more; next: [lựa chọn], stay: true; cảnh cuối { final: true }
const story = createStory({ scenes, draw: (vig, state) => s3.show(vig, state), solved: (i) => pager.call(true), final: (sc) => {} });
story.swipe({ up, down, sideways }); story.set(0); document.fonts?.ready.then(story.trim);
export const { initAudio, cue, ping, stopCue, audioState } = createAudio({ "phish-bad"(k) { k.tone(440, 0, 0.3); } });
```

## Kit nhà máy 3D: `core/kit-nha-may.js`
`setReduce(stage.reduce)` một lần, `tickTweens(dt)` trong onTick (bắt buộc). Có: `tween(ms, fn, ease)`, `wait`, `ease`, `fly(o, [x,y,z])`, `squash`,
`panel(w, h, draw)` (.redraw), `round`, `fit`, `icon`, `blob`, `built(mat, b => …)`, `crate`, `textCrate(mat, chữ)`, `machine`, `puffs(group, màu)`.
```js
const m = machine(mat, { color: "#ff9f43", ico: "plus", w: 1.85, h: 1.5 });  // ico: plus|aa|bulb|photo|bell|face hoặc hàm (g,x,y,s,màu)
const c = textCrate(mat, "2"); group.add(m.group, c);
await fly(c, [0, 2, 0]); m.shake(); m.print("2 + 2 = 4");   // m.clear(), m.shake(true) = sai
```

## Vườn và robot: `core/garden.js` (`garden-robot.js`, `garden-cells.js`)
12 ô (`CELLS`, `CELL_OK`), loại ô `bud|soil|grass|pond|cactus|tree`. Xuất `makeGarden, cellAt, sideX, BOX, CW, CD, FLOWER`.
```js
const g = makeGarden(stage.scene, mat, stage.reduce);       // tham số thứ 4 = số cột cố định (sổ tay)
g.set(Array(12).fill("bud")); g.robot.go(...cellAt(5)); g.water(5, 1); g.plant(5); g.pick(3, 3); g.color(1); g.reset();
stage.onTick((dt, t) => g.tick(dt, t)); g.layout(innerHeight > 700 ? 3 : 4); stage.frame(BOX);
```

## Lưu đồ chạm được: `core/flow.js` (kiểu trong sotay.css)
Hình cố định: hỏi -> thân -> quay lại / ra. `flowFig(data, {reset, step}, say)` -> `{el, auto(alive)}`.
```js
const f = flowFig({ ask: "Còn số?", body: "tưới ô i", out: "Xong", label: "Lưu đồ for",
  steps: [["ask", "Còn: i = 0."], ["body", "Tưới ô 0.", 0], ["ask", "Hết số!"], ["out", "Ra vòng."]] },
  { reset: () => g.reset(), step: (i) => g.water(i, 1) }, say);
box.append(f.el); f.auto(() => true);
```

## Cổng kiểm
- `node scripts/ngoaingu/luot/check-py.js`; walk, extra, sotay của bài: `"fail":[]`, `"errs":[]`. Cỡ tối thiểu 375x553 và 1024x768, thêm chữ fs4.
- Server: `python3 scripts/ngoaingu/serve-tinhoc.py 8124`. Mỗi lúc một Chrome. Sửa core thì chạy lại mọi bài đang dùng nó.
- Tệp JS/CSS dưới 400 dòng.

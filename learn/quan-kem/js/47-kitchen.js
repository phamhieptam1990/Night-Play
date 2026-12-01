/* GIAN BẾP (Quán Kem): kho + bé TỰ LÀM từng công đoạn khi hết một món. Kho: QK.stock(id) (mặc định 8; phục vụ trừ 1/viên). Hết món nào → hộp ở quầy mờ + chấm đỏ nút Gian bếp.
   6 bước (nói Tiếng Anh, tranh vẽ ở 46-kitchen-art.js): rót SỮA vào chảo → thêm ĐƯỜNG → ĐUN trên bếp (bấm Dừng đúng vùng cam) → thêm NGUYÊN LIỆU vào máy xay → XAY (chạm 6 lần) → ĐÔNG LẠNH / NƯỚNG (bấm Dừng đúng vùng).
   Xong: +món vào kho (6–10), sao 1–3 (theo số lần sai), xu. CSS: css/47-kitchen.css. */
(function () {
  "use strict";
  const $ = QK.$, D = QK.data, S = QK.save, A = QK.KART, START = 8;
  WorldKit.IC.kitchen = '<path d="M4 10h16v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z" fill="currentColor"/><rect x="2" y="9" width="20" height="2.600" rx="1.300" fill="currentColor"/><path d="M9 6.500c0-2 2-2 3-3.500 1 1.500 3 1.500 3 3.500" stroke="currentColor" stroke-width="1.800" fill="none" stroke-linecap="round"/>';
  QK.stock = id => { const m = S.stock || {}; return m[id] == null ? START : m[id]; };
  QK.useStock = (id, n) => { S.stock = S.stock || {}; S.stock[id] = Math.max(0, QK.stock(id) - (n || 1)); QK.persist(); };
  QK.addStock = (id, n) => { S.stock = S.stock || {}; S.stock[id] = QK.stock(id) + n; QK.persist(); };
  QK.lowStock = () => D.flavors.some(f => QK.owned(f) && QK.stock(f.id) <= 0);
  const COLS = ["#FF8FB1", "#FFC84A", "#9AAEFF", "#8FEAC8", "#FFB27A", "#C9A0F0"], FC = { orange: "#FFB347", strawberry: "#FF8FB1", apple: "#F6C5A8", banana: "#FFE27A", watermelon: "#FF7D8E", lemon: "#FFF07A", vanilla: "#FFF0C2", chocolate: "#9A6A4A", mint: "#8FEAC8", mango: "#FFC84A", blueberry: "#9AAEFF", cocoa: "#8A5A3A", coffee: "#9A6A4A", tea: "#E3B778", lemonade: "#FFF07A", milk: "#FFFFFF", cupcake: "#FFB6C9", donut: "#F5B27A", cookie: "#D9A066", cake: "#FFD9A0", pie: "#E9A24F", bread: "#E9C27A", cheese: "#FFD24D", ham: "#FF9AA2", mushroom: "#D9C2A8", pepper: "#8FD05B", pineapple: "#FFD84A", tomato: "#FF6B5B" }, colOf = f => FC[f.id] || f.col || COLS[(f.id.length * 7 + f.id.charCodeAt(0)) % COLS.length];
  const NAME = { milk: "milk", sugar: "sugar", ice: "ice", flour: "flour", egg: "eggs", water: "water" }, BAKE = () => QK.grade() === 2 || QK.grade() === 4;
  let K = null, tm = 0, selected = null;
  const STOP = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="3" fill="currentColor"/></svg>';   /* nút = HÌNH, không chữ */
  const inner = id => A[id] || QK.img("box-" + id, "kt-jar"), art = id => '<span class="kt-ic">' + inner(id) + "</span>", label = id => NAME[id] || QK.flavor(id).en;
  const chef = c => { const e = $("ktChef"); if (!e) return; e.className = ""; void e.offsetWidth; e.className = c; clearTimeout(e._t); e._t = setTimeout(() => { e.className = ""; }, 1300); };   /* linh vật chủ quán: nói (nhún) · sai (lắc) · xong bước (nhảy) */
  const sayIt = t => { $("ktSay").textContent = t; chef("talk"); QK.speak(t); };
  /* CÔNG THỨC THEO LOẠI QUÁN (QK.grade() = loại quán 1..5): kem · bánh · nước ép · pizza · cà phê. on = đồ nghề; v/c = mức + màu chất lỏng; xfer = đổ từ chảo sang máy xay. */
  const W = (id, ic, say, on, v, c) => ({ id, ic, say, on, v, c }), HEAT = (say, xfer) => ({ t: "heat", ic: A.stove, say, on: "stove", T: 3, xfer }), BLEND = say => ({ t: "blend", ic: A.blender, say, on: "blender" }),
    FIN = () => ({ t: BAKE() ? "bake" : "freeze", ic: BAKE() ? A.oven : A.fridge, say: BAKE() ? "Bake it! Stop in the orange zone." : "Freeze it! Stop in the blue zone.", on: "final", T: 3.4 });
  const RECIPE = {
    1: f => [W("milk", A.milk, "Pour the milk into the pan.", "stove", .6, "#FFFFFF"), W("sugar", A.sugar, "Add the sugar.", "stove", .7, "#FFF3D6"), HEAT("Heat it! Stop in the orange zone.", 1), W(f.id, inner(f.id), "Add the " + f.en + ".", "blender", .72, colOf(f)), BLEND("Blend! Tap the blender six times."), FIN()],
    2: f => [W("flour", A.flour, "Add the flour.", "blender", .4, "#FFF4DD"), W("egg", A.egg, "Add the eggs.", "blender", .55, "#FFE9A8"), W("sugar", A.sugar, "Add the sugar.", "blender", .68, "#FFF3D6"), BLEND("Mix it! Tap the mixer six times."), FIN()],
    3: f => [W(f.id, inner(f.id), "Add the " + f.en + ".", "blender", .5, colOf(f)), W("ice", A.ice, "Add the ice.", "blender", .68, colOf(f)), W("sugar", A.sugar, "Add the sugar.", "blender", .76, colOf(f)), BLEND("Blend! Tap the blender six times.")],
    4: f => [W("flour", A.flour, "Add the flour for the dough.", "blender", .5, "#FFF4DD"), BLEND("Make the dough! Tap six times."), W(f.id, inner(f.id), "Add the " + f.en + " on top.", "blender", .72, colOf(f)), FIN()],
    5: f => [W("water", A.water, "Pour the water into the pot.", "stove", .6, "#DDF1FF"), HEAT("Heat it! Stop in the orange zone."), W(f.id, inner(f.id), "Add the " + f.en + ".", "stove", .7, colOf(f)), W("sugar", A.sugar, "Add the sugar.", "stove", .76, colOf(f))]
  };
  const steps = f => RECIPE[QK.grade()] ? RECIPE[QK.grade()](f) : RECIPE[1](f);
  const flav = () => { const b = $("ktFlav"); b.innerHTML = QK.img("item-" + selected, "kt-fi") + "<b>" + QK.stock(selected) + "</b>"; b.classList.toggle("out", QK.stock(selected) <= 0); b.setAttribute("aria-label", QK.flavor(selected).en); };
  const dots = () => { $("ktSteps").innerHTML = K.st.map((s, i) => '<i class="' + (i < K.i ? "done" : i === K.i ? "now" : "") + '"><span class="kt-ic">' + (i < K.i ? QK.ic("serve") : s.ic) + "</span></i>").join(""); };
  const lv = (panel, v, c) => { const e = $("kt" + panel).querySelector(".lv"); if (e) { e.style.setProperty("--v", v); if (c) e.style.setProperty("--c", c); } };
  const panel = on => { ["Stove", "Blender", "Final"].forEach(p => $("kt" + p).classList.toggle("on", p.toLowerCase() === on)); };
  const setGo = (m, fn) => { const g = $("ktGo"); g.className = m; g.disabled = m === "off"; g.innerHTML = m === "stop" ? STOP : m === "tap" ? QK.ic("undo") : QK.ic("serve"); g.onclick = fn || null; g.setAttribute("aria-label", m); };   /* nút xanh chính: off · start (tick) · stop (ô vuông) · tap (mũi tên xoay) */
  function begin() {
    const f = QK.flavor(selected); K = { f, st: steps(f), i: 0, miss: 0, taps: 0, busy: false, fin: false };
    $("ktRes").hidden = true; $("ktRes").innerHTML = ""; $("ktCook").hidden = true; ["Stove", "Blender", "Final"].forEach(p => $("kt" + p).classList.remove("hot", "run", "blend"));
    lv("Stove", 0, "#fff"); lv("Blender", 0, "#fff"); flav();
    const need = K.st.filter(x => x.id).map(x => x.id).filter((v, k, a) => a.indexOf(v) === k), extra = D.flavors.filter(x => !need.includes(x.id) && QK.owned(x)).slice(0, 2).map(x => x.id), more = ["ice", "sugar", "milk"].filter(x => !need.includes(x)).slice(0, Math.max(0, 6 - need.length - extra.length));
    $("ktShelf").innerHTML = need.concat(extra, more).sort().map(id => '<button type="button" class="crate kt-ing" data-id="' + id + '"><span class="cb">' + inner(id) + '</span><span class="cl">' + label(id) + "</span></button>").join("");
    $("ktShelf").querySelectorAll(".kt-ing").forEach(b => { b.onclick = () => pick(b); }); $("ktShelf").scrollLeft = 0;
    dots(); show();
  }
  function show() {
    const s = K.st[K.i]; panel(s.on); sayIt(s.say); $("ktSpk").classList.add("hint"); const timed = s.t === "heat" || s.t === "freeze" || s.t === "bake";
    $("ktCook").hidden = !timed; $("ktShelf").classList.toggle("dim", !!s.t);
    if (timed) cookUi(s); else if (s.t === "blend") setGo("tap", tapBlend); else setGo("off");
  }
  const wrong = t => { K.miss++; chef("oops"); QK.sfx.oops(); const e = $("ktStage"); e.classList.remove("shk"); void e.offsetWidth; e.classList.add("shk"); QK.say(t); QK.speak(t, .95); };
  const next = () => { chef("yay"); K.i++; K.busy = false; if (K.i >= K.st.length) { K.fin = true; K.busy = true; setTimeout(done, 500); return; } dots(); show(); };
  function tapBlend() {
    if (!K || K.busy || K.fin) return; const s = K.st[K.i]; if (s.t !== "blend") return; K.taps++; QK.sfx.step(); const b = $("ktBlender");
    b.style.setProperty("--wr", K.taps * 160 + "deg"); b.classList.add("blend"); setTimeout(() => b.classList.remove("blend"), 450); $("ktSay").textContent = "Blend! " + K.taps + " / 6";
    if (K.taps >= 6) { K.busy = true; lv("Blender", .72, colOf(K.f)); QK.speak("Smooth!"); setTimeout(next, 600); }
  }
  function pick(b) {
    if (!K || K.busy || K.fin) return; const s = K.st[K.i], id = b.dataset.id;
    if (s.t) return wrong("Not now. " + s.say); if (id !== s.id) return wrong("Oops! Not the " + label(id) + ". " + s.say);
    K.busy = true; QK.sfx.pick(); $("ktSpk").classList.remove("hint");
    const fr = $("kt").getBoundingClientRect(), a = b.getBoundingClientRect(), o = $("kt" + (s.on === "stove" ? "Stove" : "Blender")).getBoundingClientRect(), g = document.createElement("span"); g.className = "kt-fly"; g.innerHTML = art(id); $("kt").appendChild(g);
    const x0 = a.left - fr.left + a.width / 2 - 26, y0 = a.top - fr.top - 6, x1 = o.left - fr.left + o.width / 2 - 26, y1 = o.top - fr.top + o.height * .08;
    g.animate([{ transform: "translate(" + x0 + "px," + y0 + "px)" }, { transform: "translate(" + x1 + "px," + y1 + "px) rotate(-35deg)", offset: .5 }, { transform: "translate(" + x1 + "px," + y1 + "px) rotate(-35deg)", offset: .82 }, { transform: "translate(" + x0 + "px," + y0 + "px)", opacity: .2 }], { duration: 1150, easing: "ease-in-out" }).onfinish = () => g.remove();
    setTimeout(() => { QK.sfx.pour(); const st = $("ktStream"); st.style.setProperty("--sc", s.c || "#fff");   /* màu dòng chảy = màu chất lỏng của bước */ st.className = "on " + s.on; }, 480);
    setTimeout(() => { $("ktStream").className = ""; lv(s.on === "stove" ? "Stove" : "Blender", s.v, s.c); next(); }, 1100);
  }
  function cookUi(s) {
    const bar = $("ktCook"), T = s.T || 3, hot = s.t === "heat";
    bar.innerHTML = '<div class="kt-bar ' + (s.t === "freeze" ? "cold" : "warm") + '"><i class="zn"></i><i class="fl"></i></div>';
    const p = $("kt" + (hot ? "Stove" : "Final")); let on = false, t0 = 0;
    const stop = t => { clearInterval(tm); p.classList.remove("hot", "run"); const f = t / T;
      if (f >= .6 && f <= .9) { setGo("off"); QK.speak("Perfect!"); QK.say("Perfect!"); K.busy = true;
        if (hot) setTimeout(() => { if (s.xfer) { lv("Stove", 0); lv("Blender", .5, "#FBFBFF"); } next(); }, 600); else setTimeout(next, 700); }
      else { wrong(f < .6 ? "Too early! Try again." : "Too late! Try again."); on = false; bar.style.setProperty("--p", "0%"); setGo("start", toggle); } };
    const toggle = () => { if (!on) { on = true; t0 = Date.now(); setGo("stop", toggle); p.classList.add(hot ? "hot" : "run"); QK.sfx.step();
      tm = setInterval(() => { const t = (Date.now() - t0) / 1000; bar.style.setProperty("--p", Math.min(100, t / T * 100) + "%"); if (t > T + .4) stop(t); }, 60); } else stop((Date.now() - t0) / 1000); };
    setGo("start", toggle);
  }
  function done() {
    const f = K.f, stars = K.miss === 0 ? 3 : K.miss <= 3 ? 2 : 1, n = 4 + stars * 2; QK.addStock(f.id, n); QK.addCoins(2 + stars); QK.sfx.win(); K.i = K.st.length; dots(); $("ktCook").hidden = true; setGo("off");
    const r = $("ktRes"); r.hidden = false; r.innerHTML = '<div class="kt-tubs">' + Array.from({ length: n }, (_, i) => '<span style="--i:' + i + '">' + QK.img("item-" + f.id, "kt-jar") + "</span>").join("") + '</div><p class="kt-win">' + [1, 2, 3].map(i => '<i class="' + (i <= stars ? "on" : "") + '">' + QK.ic("star") + "</i>").join("") + '</p><p class="kt-msg">+' + n + " " + f.en + "!</p>" +
      '<div class="kt-acts"><button type="button" class="kt-again" aria-label="More">' + QK.ic("undo") + '</button><button type="button" class="kt-back" aria-label="Counter">' + QK.ic("counter") + "</button></div>";
    QK.speak("Yummy! Your " + f.en + " is ready!"); flav(); if (!QK.lowStock()) QK.dot("kitchen", false);
    r.querySelector(".kt-again").onclick = () => { K = null; QK.renderKitchen(); }; r.querySelector(".kt-back").onclick = () => { K = null; QK.goZone("counter"); if (!QK.G() || QK.G().over) QK.begin(); };
  }
  QK.kitchenStep = () => (K && K.st[K.i]) || null;   /* bước hiện tại (cho kiểm thử) */
  QK.renderKitchen = () => {
    if (!$("kt")) {
      const sc = (id, n) => '<img class="sc ktsc" id="' + id + '" src="' + QK.art(n) + '" alt="" draggable="false">';
      $("zKitchen").innerHTML = '<div id="kt">' + sc("ktBack", "canh-sau") + sc("ktStrip", "canh-quay") + sc("ktFloor", "canh-san") + '<img id="ktChef" src="' + QK.art("chu-quan") + '" alt="" draggable="false">' +
        '<div id="ktBub"><p id="ktSay"></p><button type="button" id="ktSpk" class="bbtn"></button></div><div id="ktSteps"></div>' +
        '<div id="ktStage"><div class="ap" id="ktStove">' + A.stove + '</div><div class="ap" id="ktBlender">' + A.blender + '</div><div class="ap" id="ktFinal"></div><div id="ktStream"></div></div>' +
        '<div id="ktRes" hidden></div><div id="ktCook" hidden></div><div id="ktShelf"></div><div id="ktActs"><button type="button" id="ktFlav"></button><button type="button" id="ktGo" class="off" disabled></button></div></div>';
      $("ktSpk").innerHTML = QK.ic("ear"); $("ktSpk").setAttribute("aria-label", "Listen"); $("ktSpk").onclick = () => { $("ktSpk").classList.remove("hint"); if (K) QK.speak(K.st[K.i].say); };
      $("ktBlender").onclick = tapBlend;
      $("ktFlav").onclick = () => { if (K && K.busy) return; clearInterval(tm); const o = D.flavors.filter(QK.owned), i = o.findIndex(f => f.id === selected); selected = o[(i + 1) % o.length].id; K = null; QK.renderKitchen(); };   /* đổi món cần làm */
      $("ktShelf").addEventListener("pointerdown", e => e.stopPropagation());   /* vuốt kệ không bị hiểu là vuốt đổi khu */
    }
    $("ktFinal").innerHTML = BAKE() ? A.oven : A.fridge;
    if (!selected || !QK.flavor(selected)) selected = D.flavors.filter(QK.owned).sort((a, b) => QK.stock(a.id) - QK.stock(b.id))[0].id;
    if (!K) begin(); else { flav(); dots(); }
  };
})();

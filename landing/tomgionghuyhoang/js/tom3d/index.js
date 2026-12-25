// Phim cuộn 3D "Từ trứng tới ao". API theo docs/PLAN-TRAI-TOM-HUY-HOANG.md §11.
import * as THREE from '/vu-tru/lib/three.module.min.js';
import { U, smooth, disposeTree } from './shared.js';
import { makeWater, makeEnv } from './water.js';
import { makePost } from './post.js';
import { makeScenery } from './scenery.js';
import { makeHero } from './hero.js';
import { PARTS } from './shrimp-load.js';
import { makeStages } from './stages.js';
import { chay, chiaNho, napLen } from './nap.js';
import { makeChinhNet } from './chinh-net.js';
import { makePicker } from './pick.js';
import { makeAnchors } from './anchor.js';
import { bindTouch } from './touch.js';
import { makeDoiMau } from './mau.js';
import { makeSoi } from './soi.js';
import { heroPose, framing, placeCamera, presence, waterLine } from './poses.js';

const stub = () => ({ setMau() {}, setProgress() {}, setActive() {}, resize() {}, flick() {}, feed() {}, highlight() {}, viTri: () => ({ x: 0, y: 0, hien: false }), soi() {}, danKhung: () => null, stage: () => 0, dispose() {} });

export async function mount(canvas, { reduced = false, soi = false, onPart, onReady, onFail } = {}) {
  const fail = (why) => { onFail?.(why); };
  if (reduced) { fail('reduced'); return stub(); }
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', alpha: false });
    if (!renderer.capabilities.isWebGL2) throw new Error('webgl');
  } catch (e) { fail('webgl'); return stub(); }
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;   // shader tự đổi sang sRGB (xem shared.js)

  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(38, 1, 0.1, 80);
  const envRT = makeEnv(renderer);
  scene.environment = envRT.texture;
  const sun = new THREE.DirectionalLight(0xffedba, 3.4); sun.position.set(-4, 6, 3);
  const rim = new THREE.DirectionalLight(0x8fe8c8, 4.2); rim.position.set(4, 1.5, -5);
  const fill = new THREE.HemisphereLight(0xbfe6c8, 0x0c1a12, 0.55);
  scene.add(sun, rim, fill);
  const [sunWet, sunDry, rimDry, skyDry, gndDry] = [0xffedba, 0xffd9a0, 0xffb46a, 0xf2dcc0, 0x4a3418].map((c) => new THREE.Color(c));
  const mau = makeDoiMau(U);   // đèn dưới nước đổi theo bộ màu
  mau.set(document.documentElement.dataset.mau, true);
  makeWater(scene);
  const fadeSet = { value: 1 }, fadeHero = { value: 1 };
  const scenery = makeScenery(fadeSet, soi);
  scene.add(scenery);
  const post = makePost(renderer);
  // nạp sẵn mã vẽ, lưới, ảnh từng món trước khi cho hiện, để không khựng
  const daHuy = () => dead;
  const nap = (goc) => napLen(renderer, scene, camera, goc, post.nhap, daHuy);
  const stages = soi ? { update() {}, prebuild() {}, huong() {}, now() {}, xong: () => true, hien: () => 0, dispose() {} } : makeStages(scene, nap, () => running());
  const picker = makePicker(renderer, scene, camera);
  const hi = { uHi: { value: 0 }, uHiK: { value: 0 }, uBenh: { value: 0 }, uBenhK: { value: 0 }, uSang: { value: soi ? .55 : 1 } };
  U.uDiu.value = soi ? 1 : 0;
  const kinh = soi ? makeSoi() : null;   // trang Bệnh: máy quay soi bộ phận, không theo phim
  let benh = 0;

  let hero = null, anchors = null, frame = 0, dead = false, lost = false, active = true, onScreen = true, raf = 0, last = 0;
  let target = 0, p = 0, w = 1, h = 1, dpr = 0, hiT = 0, ready = false, demW = 0, demH = 0, demD = 0;
  // điện thoại: chọn sẵn độ nét vừa (mắt không phân biệt được với 2) thay vì để máy hạ giữa chừng
  const DPR_MAX = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 600 ? 1.5 : 2;
  let blur = 1, dist = 6;
  // san: đã nạp xong, được vẽ. choMo: giây chờ ảnh tĩnh tan vào nước rồi tôm mới bơi vào. ro_: tôm đã rõ 0..1
  let san = false, choMo = soi ? 0 : 0.25, ro_ = soi ? 1 : 0;
  const v = new THREE.Vector3();

  function resize() {
    if (dead) return;
    w = Math.max(1, canvas.clientWidth); h = Math.max(1, canvas.clientHeight);
    // nét tối đa 2 và không quá ~2,4 triệu điểm ảnh (iPad, màn lớn)
    if (!dpr) dpr = Math.min(window.devicePixelRatio || 1, DPR_MAX);
    const use = Math.min(dpr, Math.max(1, Math.sqrt(2.4e6 / (w * h))));
    // thanh địa chỉ co giãn lúc cuộn chỉ đổi chiều cao một ít: giữ bộ đệm cũ (máy quay vẫn theo tỉ lệ mới, hình không méo)
    if (w !== demW || dpr !== demD || Math.abs(h - demH) > demH * 0.18) {
      demW = w; demH = h; demD = dpr;
      renderer.setPixelRatio(use);
      renderer.setSize(w, h, false);
      post.resize(Math.floor(w * use), Math.floor(h * use));
    }
    draw(0);
  }

  function draw(dt) {
    if (dead || lost || !san) return;
    U.uTime.value += dt;
    mau.step(dt);
    p += (target - p) * Math.min(1, dt * 6 || 1);
    if (kinh) { drawSoi(dt); return; }
    const portrait = h >= w;
    const f = framing(p, portrait);
    const out = 1 + (hero?.turned || 0) * 0.22 * presence(p, 0);   // xoay ngang thân thì lùi máy để không cụt càng
    f.hw *= out; f.hh *= out;
    dist = placeCamera(camera, f, w, h, U.uTime.value);
    // mép nước; cảnh trên cạn lấy chân trời của máy quay và đổi sang nắng ấm
    U.uLine.value = waterLine(p);
    v.set(camera.position.x, camera.position.y, -500).project(camera);
    U.uHor.value = p > 3 && p < 5.75 ? Math.min(0.92, Math.max(0, (v.y + 1) / 2)) : 0;
    const dry = presence(p, 4) + presence(p, 5);
    sun.color.copy(sunWet).lerp(sunDry, dry);
    rim.color.copy(mau.den.rim).lerp(rimDry, dry);
    fill.color.copy(mau.den.sky).lerp(skyDry, dry);
    fill.groundColor.copy(mau.den.gnd).lerp(gndDry, dry);
    fill.intensity = 0.55 + dry * 0.55;
    const heroShow = Math.max(presence(p, 0), presence(p, 1), presence(p, 6));
    fadeHero.value = heroShow;
    fadeSet.value = 1 - Math.max(presence(p, 4) * stages.hien(4), presence(p, 5) * stages.hien(5));
    scenery.visible = fadeSet.value > 0.01;
    if (hero) {
      const boi = choMo <= 0;
      if (boi) ro_ = Math.min(1, ro_ + dt / 0.4); else choMo -= dt;
      hero.update(dt, heroPose(p, portrait), dist, boi);
      fadeHero.value = heroShow * ro_;
      hero.group.visible = fadeHero.value > 0.001;
      // tôm tới nơi (hoặc người xem đã cuộn đi) mới dựng trước các cảnh sau
      if (hero.daToi() || target > 0.6) stages.prebuild();
    }
    stages.update(dt, p, portrait);
    // vầng nước sáng sau lưng tôm lớn (đúng chỗ máy quay đặt nó)
    U.uHalo.value.set(portrait ? 0.5 : 0.69, portrait ? 0.67 : 0.53, heroShow);
    if (hiT > 0) { hiT -= dt; hi.uHiK.value = smooth(0, 0.35, hiT) * smooth(0, 0.18, 2.6 - hiT); if (hiT <= 0) hi.uHi.value = 0; }
    post.u.uFocus.value = dist - (p < 0.5 ? 0.35 : 0.1);
    post.u.uBlur.value = blur * f.blur;
    post.render(scene, camera);
    frame++;
    if (hero && !ready) { ready = true; onReady?.(); }
  }
  /** vào thẳng, không bơi vào */
  function boQua() { choMo = 0; ro_ = 1; hero?.skipIntro(); }

  function drawSoi(dt) {
    U.uLine.value = 1.4; U.uHor.value = 0;
    if (hero) {
      // đổi dấu hiệu: vùng tô cũ tan rồi vùng mới hiện
      if (hi.uBenh.value !== benh) { hi.uBenhK.value -= dt * 6 || 1; if (hi.uBenhK.value <= 0) { hi.uBenh.value = benh; hi.uBenhK.value = 0; } }
      else hi.uBenhK.value = Math.min(1, hi.uBenhK.value + (dt * 2.5 || 1));
      hero.group.visible = true;
      hero.update(dt, kinh.pose());
      hero.group.updateMatrixWorld(true);
    }
    dist = kinh.camera(camera, anchors, w, h, dt, U.uTime.value, canvas.dataset);
    post.u.uFocus.value = dist - 0.2;
    post.u.uBlur.value = blur * 0.5;
    post.render(scene, camera);
    frame++;
    if (hero && !ready) { ready = true; onReady?.(); }
  }

  const chinhNet = makeChinhNet(() => {
    const used = renderer.getPixelRatio();
    if (used > 1) { dpr = Math.max(1, used - 0.35); resize(); } else blur = 0;
  });

  function loop(now) {
    raf = 0;
    if (!running()) return;
    const ms = last ? now - last : 16;
    last = now;
    draw(Math.min(0.05, ms / 1000));
    // không chỉnh độ nét lúc tôm đang bơi vào hay còn đang dựng cảnh
    if (san && (soi || (hero.daToi() && stages.xong()))) chinhNet(ms);
    raf = requestAnimationFrame(loop);
  }
  const running = () => !dead && !lost && active && onScreen && !document.hidden;
  function wake() {
    if (running()) { if (!raf) { last = 0; raf = requestAnimationFrame(loop); } }
    else if (raf) { cancelAnimationFrame(raf); raf = 0; }
  }

  const ro = new ResizeObserver(() => resize());
  ro.observe(canvas);
  const io = new IntersectionObserver((es) => { onScreen = es[es.length - 1].isIntersecting; wake(); });
  io.observe(canvas);
  document.addEventListener('visibilitychange', wake);
  const onLost = (e) => { e.preventDefault(); if (dead) return; lost = true; wake(); fail('context'); };
  canvas.addEventListener('webglcontextlost', onLost);

  function highlight(id) {
    const i = PARTS.indexOf(id);
    if (i > 0) { hi.uHi.value = i; hiT = 2.6; } else { hiT = 0; hi.uHi.value = 0; }
  }
  const unbind = bindTouch(canvas, {
    onDrag: (dx) => hero?.rotate(dx * 4.2),
    onTap: (x, y) => {
      if (!hero || fadeHero.value < 0.5 || !hero.group.visible) return;
      const id = picker.pick(x, y, w, h);
      if (!id) return;
      highlight(PARTS[id]);
      onPart?.({ id: PARTS[id], x, y });
    },
  });

  async function dungTom() {
    const nhip = chiaNho(), bo = (h) => { disposeTree(h.group); h.dispose(); };
    const hr = await makeHero(fadeHero, hi, nhip);
    if (dead) return bo(hr);
    const neo = await makeAnchors(hr.shrimp, PARTS, nhip);
    if (dead) return bo(hr);
    hero = hr;
    anchors = neo;
    scene.add(hero.group, hero.pellets);
    await chay(nap(scene), daHuy, nhip);
    if (dead) return;
    renderer.compile(...post.quad);
    san = true;
    if (target > 0.3) boQua();
    draw(0); wake();
  }
  dungTom().catch((e) => { console.warn('tom3d', e); if (!dead) fail('load'); });

  resize();
  wake();
  const heroShown = () => !!anchors && !dead && !lost && hero.group.visible && fadeHero.value > 0.5;

  return {
    /** điểm neo của bộ phận trên canvas (px từ góc trái trên); hien=false khi bị khuất, ngoài khung hoặc không có tôm */
    viTri(id) {
      const a = heroShown() ? anchors.at(PARTS.indexOf(id), frame, camera, w, h) : null;
      if (!a) return { x: 0, y: 0, hien: false };
      return { x: a.x, y: a.y, hien: !a.khuat && a.x >= 0 && a.y >= 0 && a.x <= w && a.y <= h };
    },
    /** hình chữ nhật bao con tôm trên canvas {x, y, w, h}; null khi không có tôm trên màn */
    danKhung() { return heroShown() ? anchors.box(frame, camera, w, h) : null; },
    setProgress(value) {
      target = Math.min(6, Math.max(0, +value || 0));
      stages.huong(target);
      if (ro_ === 0 && target > 0.3) boQua();
      if (!raf) { p = target; if (onScreen) draw(0); }
    },
    setActive(on) { active = !!on; wake(); },
    resize,
    flick() { hero?.flick(); },
    feed(xNdc, yNdc) {
      if (!hero) return;
      v.set(xNdc, yNdc, 0.5).unproject(camera).sub(camera.position).normalize();
      const k = -camera.position.z / v.z;
      hero.feed(v.multiplyScalar(k).add(camera.position));
    },
    highlight,
    /** chỉ khi mount với {soi: true}: 0 cả con, 1..5 tới chỗ có dấu hiệu và tô minh hoạ */
    soi(n) { if (dead || !kinh) return; benh = n | 0; kinh.chon(benh); if (!raf && onScreen) draw(0); },
    /** đổi bộ màu nước (duong|ngoc|la|dem), chuyển mềm ~0,5 giây */
    setMau(id) { if (dead) return; mau.set(id, !raf); if (!raf && onScreen) draw(0); },
    stage: () => Math.round(target),
    dispose() {
      if (dead) return;
      dead = true;
      stages.dispose(); picker.dispose();
      wake();
      ro.disconnect(); io.disconnect(); unbind();
      document.removeEventListener('visibilitychange', wake);
      canvas.removeEventListener('webglcontextlost', onLost);
      if (hero) { disposeTree(hero.group); hero.dispose(); }
      disposeTree(scene);
      post.dispose(); envRT.dispose();
      renderer.renderLists.dispose();
      renderer.dispose();
    },
    // chỉ dùng cho trang thử và bộ chụp ảnh
    _debug: {
      renderer, post, ready: () => ready,
      step: (s, dt = 1 / 30) => { for (let t = 0; t < s; t += dt) draw(dt); },
      still() { stages.now(); choMo = 0; ro_ = 1; hero?.settle(); post.u.uGrain.value = 0; },
      pick: (x, y) => PARTS[hero ? picker.pick(x, y, w, h) : 0],
    },
  };
}

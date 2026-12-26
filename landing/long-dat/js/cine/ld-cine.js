// Phim từng loài Lòng Đất "Ngọn đèn trong bóng tối": bộ phim dùng chung (kham-pha/engine/cine) chạy trên sân khấu riêng (cảnh three riêng,
// hậu kỳ riêng của trang). Đèn đội đầu quét qua đá rồi mới lộ chủ thể; hoá thạch: xương trong đá → cảnh thời đại "Dựng lại".
import { createCine } from '../../../kham-pha/engine/cine/kp-cine.js';
import { createFilmNarr } from '../../../kham-pha/engine/cine/kp-cine-narr.js';
import { S, t, tr } from '../../../kham-pha/engine/js/kp-state.js';
import { createPost } from '../look/post.js';
import { route } from '../ld-audio.js';
import { audioPrep, audioList } from '../ld-audio-url.js';
import { loadPhotos } from '../ld-photos.js';
import { FWD, smoothOnce } from '../ld-models.js';
import { FOSSIL, SWIM_WAVE, FLAP_SPEED } from '../ld-cast.js';
import { addSwimWave } from '../../../kham-pha/engine/fauna/kp-wave.js';
import { tint, stoneTint } from '../ld-tint.js';
import { fmtDepth } from '../ld-data.js';
import { ERAS } from '../env/era-data.js';
import { planOf, idOfSp, SIZE, BONE_PHOTO } from './ld-cine-config.js';
import { createSet, floorAt } from './ld-cine-set.js';
import { createHabitat, HABITAT } from './ld-cine-habitat.js';
import { createFore } from './ld-cine-fore.js';
import { createLamp } from './ld-cine-lamp.js';
import { createRecon } from './ld-cine-era.js';
import { createFilmDom } from './ld-cine-dom.js';

const author = (a) => a.replace(/\s*\(https?:[^)]*\)/g, '').trim();

export async function createFilm({ root, scene, species, card, extras, more }) {
  const { THREE, camera, quality } = scene.R, R = scene.R, assets = scene.env?.assets || {};
  const db = await loadPhotos();
  const photos = Object.fromEntries(Object.entries(db).map(([id, p]) => [id, [{ src: p.file, author: author(p.author), license: p.license, cover: false, note: p.note, sourceUrl: p.sourceUrl }]]));
  const narr = createFilmNarr({ ns: 'ld', route, audio: { audioPrep, audioList } });
  await narr.ready;
  // hướng mũi đã sửa của cảnh chung áp cho cả phim
  const meta = { ...scene.store.meta };
  for (const [id, forward] of Object.entries(FWD)) if (meta[id]) meta[id] = { ...meta[id], forward };
  const film = new THREE.Scene();
  film.background = new THREE.Color(0x000000);
  film.fog = new THREE.FogExp2(0x000000, 0.02);
  const post = createPost({ THREE, R, quality }), mood = { bloom: 0.6, expo: 1.12, col: new THREE.Color(0xffd9a8), dens: 0 };
  const lamp = createLamp(THREE, film, camera, quality, assets), recon = createRecon(THREE, assets, quality.mobile);
  const focus = new THREE.Vector3(), v = new THREE.Vector3();
  const stats = { tris: 0, calls: 0 };
  let set = null, hab = null, fore = null, plan = null, sp = null, body = null, dom = null, cine = null, t0 = 0, mode = 'auto', whole = false, frozen = null;

  function render() {
    const gl = R.renderer;
    gl.info.reset();
    if (!plan?.model) { gl.setRenderTarget(null); gl.setClearColor(0x000000, 1); gl.clear(); return; }
    const world = recon.mix > 0.004 ? recon.era : null;
    whole = !!world && recon.mix >= 0.985;
    if (post) {
      post.uniforms.uTime.value = performance.now() / 1000 % 1000;
      post.render(film, camera, mood, world, whole);
    } else {
      gl.toneMapping = THREE.ACESFilmicToneMapping;
      gl.render(whole ? world.scene : film, whole ? world.camera : camera);
    }
    stats.tris = gl.info.render.triangles; stats.calls = gl.info.render.calls;
  }

  // phần riêng theo từng khung hình: đèn, khe đá, xương → dựng lại, nhãn
  function tickCamera(dist, _plan, frameDt) {
    const now = performance.now(), dt = Math.min(0.05, frameDt);   // cùng dt với con vật
    const age = frozen ?? (now - t0) / 1000;
    if (!body) return;
    const root3 = body.parent;
    root3.getWorldPosition(focus);
    // phiến đá phẳng: xoay mặt có hoá thạch theo máy quay (mặt sau chỉ là đá trơn)
    // chỉ xoay thân bên trong gốc: xoay gốc thì máy quay (đặt theo hệ toạ độ của gốc) xoay theo, phiến đá quay tít mỗi khung
    if (plan.slab) {
      root3.worldToLocal(v.copy(camera.position));
      body.rotation.y = Math.atan2(v.x, v.z) + 0.22 * Math.sin(age * 0.23);
    }
    hab?.update(camera);
    fore?.update(camera, age, S.reduceMotion);
    const st = cine.debug.state, first = st.shot === 0 && st.seq[0] === 'ldSqueeze';
    const squeeze = first ? Math.min(1, st.clock / 8.5) : null;
    const lit = lamp.update(dt, focus, dist, { squeeze, wet: plan.set === 'cave' || plan.set === 'water', dim: 1 - recon.mix * 0.7 });
    if (post) {
      v.copy(lit.aim).project(camera);
      post.uniforms.uLamp.value.set(v.x * 0.5 + 0.5, v.y * 0.5 + 0.5, 0.26);
      post.uniforms.uLampCol.value.copy(mood.col);
    }
    // bấm quay lại xem xương: loài có ảnh hoá thạch thật thì hiện lại đúng ảnh đó (mô hình 3D của chúng là bản dựng lại)
    if (plan.bonePhoto) { if (mode === 'bone') dom.boneBack(); else if (age > BONE_PHOTO) dom.boneOut(); }
    const want = mode === 'recon' || (mode === 'auto' && !!plan.recon && age >= plan.reconAt);
    const wide = innerWidth > innerHeight, free = { cy: wide ? 0.55 : 0.56, h: wide ? 0.66 : 0.5 };
    const mix = recon.update(dt, want && !!plan.recon, camera.aspect, free);
    if (post && recon.era) {
      v.copy(focus).project(camera);
      const cx = v.x * 0.5 + 0.5, cy = v.y * 0.5 + 0.5, cover = Math.hypot(Math.max(cx, 1 - cx) * camera.aspect, Math.max(cy, 1 - cy)) + 0.15;
      post.uniforms.uEra.value.set(cx, cy, mix > 0.004 ? 0.04 + cover * Math.pow(mix, 1.7) : 0, Math.min(1, mix * 1.6));
    }
    badge(mix);
  }
  function badge(mix) {
    if (plan.recon) {
      const L = ERAS[plan.recon].label, on = mix > 0.35, canSwap = recon.loaded;
      if (on) dom.badge(t('ld.cine.recon'), L[S.lang] || L.vi, plan.bone || plan.bonePhoto ? t('ld.cine.toBone') : null);
      else dom.badge(plan.bonePhoto ? t('ld.cine.realBone') : t('ld.cine.fossil'), '', canSwap ? t('ld.cine.toRecon') : null);
    } else if (plan.badge) dom.badge(t('ld.cine.recon'), tr(plan.badge));
    else if (plan.fossil) dom.badge(t('ld.cine.fossil'), '');
    else dom.badge(null);
  }

  function clear() {
    recon.drop();
    lamp.reset();
    set?.dispose(); hab?.dispose(); fore?.dispose(); hab = fore = null;
    set = null; body = null; mode = 'auto'; frozen = null;
    if (post) post.uniforms.uEra.value.set(0.5, 0.5, 0, 0);
    dom?.bone(null);
    dom?.badge(null);
  }
  const world = {
    remember() {},
    reset() { clear(); plan = null; },
    enter(p, s) {
      plan = p; sp = s;
      set = createSet(THREE, p.set, assets, quality.mobile, { tiny: p.tiny, bed: p.bone, fly: !p.floor, yaw: p.spot.yaw, tone: HABITAT[p.habitat]?.tone });
      film.add(set.group);
      if (p.habitat) {
        hab = createHabitat(THREE, p.habitat, assets, quality.mobile, floorAt);
        film.add(hab.group);
        fore = createFore(THREE, film, hab.fg, hab.fgColor);
      }
      film.fog.color.set(set.fog); film.fog.density = set.dens;
      film.background.set(set.fog);
      mood.col.set(p.set === 'water' ? 0xc8f4e4 : 0xffd9a8);
      lamp.reset();
      R.setRender(render);
    },
    async floorReady() {},
    ready(p) {
      t0 = performance.now();
      if (p.recon) recon.load(p.recon, sp.id);
      dom.bone(p.bonePhoto ? db[sp.id] : null, tr(sp.name));
      // loài không có chủ thể 3D: không có móc camera nên đặt nhãn ngay
      if (!p.model) dom.badge(null);
    },
    glow: (p) => (p.set === 'cave' ? 0.14 : p.set === 'water' ? 0.08 : p.tiny ? 0.07 : 0.025),
    camera: tickCamera,
    leave() { clear(); plan = null; post?.dispose(); },
    restore() { R.setRender(scene.look.render); }
  };

  const setStage = {
    R: { THREE, scene: film, camera, quality, onTick: R.onTick },
    store: { meta },
    setDirector: (d) => scene.setDirector(d),
    env: { heightAt: (x, z) => floorAt(x, z) }
  };
  cine = createCine({ root, scene: setStage, species, narr, card, extras }, {
    ns: 'ld', historyKey: 'ldCine', event: 'ld:cine', muteKey: 'ld-cine-mute', narrPrefix: 'sp-',
    strings: { cine: 'ld.cine', soundStop: 'ld.soundStop', model3d: 'ld.model3d' },
    planOf: (s) => ({ ...planOf(s), speed: FLAP_SPEED[idOfSp(s)] }), photos, listOf: (s) => more.groupOf(s),
    home: { fov: 55, near: 0.1, far: 120 },
    titleLine: (p, s) => (s.fossil ? tr(s.era.period) : `${fmtDepth(s.depth.min)} – ${fmtDepth(s.depth.max)}`),
    veilText: (p, s) => (s.fossil ? t('ld.cine.back_in_time', { period: tr(s.era.period) }) : t('ld.cine.crawl', { m: fmtDepth(s.depth.max) })),
    models: {
      base: 'models/',
      idOf: (s) => idOfSp(s),
      lengthOf: () => SIZE,
      prepare: smoothOnce,
      dress(THREE3, model, s) {
        const id = idOfSp(s), F = s.fossil && planOf(s).bone ? FOSSIL[s.id] : null;
        tint(model.holder, id);
        if (F) stoneTint(THREE3, model.holder, F);
        // con bơi không có clip thì uốn thân (hoá thạch hoá đá thì đứng yên); tiêu bản, bộ xương, bản quét đứng yên
        if (!F && SWIM_WAVE[id]) addSwimWave(model, SWIM_WAVE[id]);
      },
      react: (THREE3, info) => { body = info.parts[0].body; return { boost: 1, base: 0 }; }
    },
    stage: {
      motes: { color: 0xffd9a0, opacity: 0.22 },
      light: (d, p) => (p.set === 'water' ? { key: 0.5, rim: 2, keyColor: 0xd8fff0, rimColor: 0x5fe0d0 } : { key: 0.32, rim: 1.9, keyColor: 0xffe2bc, rimColor: 0xffa850 }),
      ceiling: () => 9
    },
    world
  });
  const box = root.querySelector('.ld-cine');
  box.querySelector('.ld-title')?.classList.add('ld-title-carved');
  dom = createFilmDom(box, () => { mode = recon.mix > 0.5 ? 'bone' : 'recon'; dom.boneOut(); }, db);
  addEventListener('ld:cine', (e) => {
    const s = e.detail.on && species.find((x) => x.id === e.detail.id);
    dom.credit(s && !idOfSp(s) ? photos[s.id]?.[0] : null);
  });
  // ?debug=1: script kiểm đọc trạng thái, khung chiếu của con vật dựng lại, ngân sách vẽ
  if (window.__cine) {
    window.__ldCine = {
      set mode(m) { mode = m; if (m !== 'auto') dom.boneOut(); },
      // nhảy tới giây thứ n của phim (null = chạy tiếp)
      freeze(n) { frozen = n; },
      eraBox: () => (recon.mix > 0.9 ? recon.era.heroBox() : null),
      get state() { return { mix: recon.mix, loaded: recon.loaded, plan: plan && { set: plan.set, model: plan.model, recon: plan.recon, bonePhoto: plan.bonePhoto } }; },
      stats, narr
    };
  }
  return cine;
}

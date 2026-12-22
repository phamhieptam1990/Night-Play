/* rb-bld-view.js - lớp hiển thị bịt mắt trên khối 3D: chữ Speffz vẽ lên nhãn dán, tô sáng/làm mờ mảnh, và "khối xám" (chỉ còn hình).
 * KHÔNG sửa cubies/materials gốc: chỉ gán lại vật liệu nhãn dán từ ngoài (như rb-lesson-hl.js). anim.recolor() gán lại vật liệu gốc sau mỗi nước
 * nên nghe 'commit'/'idle' để phủ lại. Chữ gắn với VỊ TRÍ (Speffz đánh chữ vị trí), màu nhãn vẫn theo state.
 * API: createView(scene, anim) -> { set({letters:''|'E'|'C'|'EC', gray:bool, focus:[[kind,letter]..]|null}), letters(v), gray(v), focus(list|null), clear(), refresh(), state() }. */
import * as THREE from 'three';
import { stickerTexture } from './rb-materials.js';

export function createView(scene, anim) {
  const S = window.RB.state, L = window.RB.bldLetters, base = scene.mats.stickers;
  const key = (p, n) => p.join(',') + '|' + n.join(',');
  const idxOf = {}; S.FACELETS.forEach((f) => { idxOf[key(f.pos, f.normal)] = f.index; });
  const plastic = new THREE.Color(0x15151a), GRAY = new THREE.Color(0x8d909c);
  const cfg = { letters: '', gray: false, focus: null };
  let cache = {}, texCache = {}, focusSet = null;

  function letterTex(l) {   // nền nhãn dán chuẩn (stickerTexture) + chữ đậm tối ở giữa; UV/lặp do stickerTexture lo
    return texCache[l] || (texCache[l] = stickerTexture((g, n) => {
      g.font = '700 ' + Math.round(n * 0.66) + 'px -apple-system, "SF Pro Display", Inter, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = 'rgba(14,16,26,.9)'; g.fillText(l, n / 2, n / 2 + n * 0.04);
    }));
  }
  function mat(c, letter, mode) {
    const k = mode + c + (letter || ''); if (cache[k]) return cache[k];
    const m = base[c].clone();
    if (mode === 'dim') { m.color = base[c].color.clone().lerp(plastic, letter ? 0.6 : 0.78); m.clearcoat = 0.1; m.emissive = new THREE.Color(0); }
    else if (mode === 'lit') { m.emissive = base[c].color.clone(); m.emissiveIntensity = Math.max(0.28, base[c].emissiveIntensity); }
    else if (mode === 'gray') { m.color = GRAY.clone(); m.map = null; m.emissive = new THREE.Color(0); }
    if (letter && mode !== 'gray') m.map = letterTex(letter);
    m.needsUpdate = true; cache[k] = m; return m;
  }
  const active = () => !!(cfg.letters || cfg.gray || focusSet);
  function letterAt(i) {
    const e = L.edgeOf(i), c = L.cornerOf(i);
    return (e && cfg.letters.indexOf('E') >= 0 ? e : c && cfg.letters.indexOf('C') >= 0 ? c : '');
  }
  function apply() {
    if (!active()) { anim.recolor(); return; }
    const st = anim.getState();
    scene.cube.cubies.forEach((cb) => {
      cb.stickers.forEach((s) => {
        const i = idxOf[key(cb.pos, S.NORMAL[s.face])], c = st.charAt(i);
        const mode = cfg.gray ? 'gray' : focusSet ? (focusSet.has(i) ? 'lit' : 'dim') : 'base';
        s.mesh.material = mode === 'base' && !cfg.letters ? base[c] : mat(c, letterAt(i), mode);
      });
    });
    scene.frame();
  }
  function setFocus(list) {
    cfg.focus = list && list.length ? list : null; focusSet = null;
    if (cfg.focus) { focusSet = new Set(); cfg.focus.forEach(([k, l]) => L.pieceStickers(k, l).forEach((x) => focusSet.add((k === 'E' ? L.EDGE : L.CORNER)[x]))); }
  }
  const onAny = () => { if (active()) apply(); };
  anim.on('commit', onAny); anim.on('idle', onAny);
  addEventListener('rb:set', (e) => { if (e.detail && e.detail.key === 'color') { cache = {}; apply(); } });
  return {
    set(o) {
      if (o.letters !== undefined) cfg.letters = o.letters || '';
      if (o.gray !== undefined) cfg.gray = !!o.gray;
      if (o.focus !== undefined) setFocus(o.focus);
      apply();
    },
    letters(v) { cfg.letters = v || ''; apply(); }, gray(v) { cfg.gray = !!v; apply(); }, focus(l) { setFocus(l); apply(); },
    clear() { cfg.letters = ''; cfg.gray = false; setFocus(null); anim.recolor(); }, refresh: apply,
    state: () => Object.assign({}, cfg)
  };
}

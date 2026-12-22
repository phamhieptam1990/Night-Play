/* rb-lesson-hl.js - làm mờ cubie không liên quan, chỉ sáng mảnh đang xét (bài học). KHÔNG sửa cubies/materials: chỉ đổi vật liệu nhãn dán từ ngoài.
 * Cubie 3D đứng yên ở vị trí cố định (anim chỉ vẽ lại màu theo state) nên "mảnh" = VỊ TRÍ. recolor() của anim gán lại vật liệu gốc sau mỗi nước
 * nên ở đây nghe 'commit'/'idle' để phủ lại. API: RB.lessonHL = createHL(scene, anim) -> { set(focusSpec|''), clear(), refresh() }.
 * focusSpec = tên mảnh cách nhau dấu cách (xem rb-lesson-goal.js). Mờ = trộn màu nhãn về màu nhựa (không trong suốt, không lỗi sắp xếp vẽ). */
import * as THREE from 'three';

export function createHL(scene, anim) {
  const S = window.RB.state, G = window.RB.lessonGoal;
  const key = (p, n) => p.join(',') + '|' + n.join(',');
  const idxOf = {}; S.FACELETS.forEach((f) => { idxOf[key(f.pos, f.normal)] = f.index; });
  const base = scene.mats.stickers, dim = {}, lit = {};
  const plastic = new THREE.Color(0x15151a);
  function build() {   // làm lại bản sao mờ/sáng theo màu bộ màu hiện tại (base đã đổi khi RB.themes.set)
    Object.keys(base).forEach((f) => {
      if (dim[f]) { dim[f].dispose(); lit[f].dispose(); }
      const m = base[f].clone(); m.color = base[f].color.clone().lerp(plastic, 0.78); m.clearcoat = 0.1; m.emissive = new THREE.Color(0x000000); dim[f] = m;
      const l = base[f].clone(); l.emissive = base[f].color.clone(); l.emissiveIntensity = Math.max(0.28, base[f].emissiveIntensity); lit[f] = l;
    });
  }
  build();
  let focus = null;   // Set các khoá vị trí "x,y,z"
  function apply() {
    const st = anim.getState();
    scene.cube.cubies.forEach((cb) => {
      const on = !focus || focus.has(cb.pos.join(','));
      cb.stickers.forEach((s) => { const c = st.charAt(idxOf[key(cb.pos, S.NORMAL[s.face])]); s.mesh.material = !focus ? base[c] : on ? lit[c] : dim[c]; });
    });
    scene.frame();
  }
  const onAny = () => { if (focus) apply(); };
  anim.on('commit', onAny); anim.on('idle', onAny);
  addEventListener('rb:set', (e) => { if (e.detail && e.detail.key === 'color') { build(); apply(); } });
  return {
    set(spec) { const arr = G.names(spec || ''); focus = arr.length ? new Set(arr.map((p) => p.join(','))) : null; apply(); },
    clear() { focus = null; apply(); }, refresh: apply
  };
}

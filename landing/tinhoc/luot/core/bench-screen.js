/* Màn hình của bàn thử: nền tối, một dòng nhãn nhỏ, tối đa ba dòng chữ lớn; tên lỗi có khung đỏ và dấu chấm than. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { panel, round, fit } from "./kit-nha-may.js";
import { mesh } from "./fn-room.js";

export function benchScreen(group, mat, { x = 0, y = 2.4, z = -0.9, w = 2.6, h = 0.9, head = "màn hình" } = {}) {
  const frame = mesh(mat, (b) => b.box(0, 0, -0.06, w + 0.2, h + 0.18, 0.08, "#31535c", { r: 0.08 }));
  const face = panel(w, h, null, { px: 170 });
  const g3 = new THREE.Group();
  g3.add(frame, face);
  g3.position.set(x, y, z);
  group.add(g3);
  const api = {
    group: g3,
    show(text = "", { bad = false, title = head } = {}) {
      const lines = String(text).split("\n").slice(0, 3);
      face.redraw((g, W, H) => {
        round(g, 0, 0, W, H, H * 0.14, bad ? "#5c0a1f" : "#0b2530");
        const top = title ? H * 0.26 : H * 0.06, row = (H - top - H * 0.05) / lines.length;
        if (title) fit(g, (bad ? "! " : "") + title, W / 2, H * 0.15, W * 0.94, H * 0.2, bad ? "#ffd2dc" : "#9fe3db");
        lines.forEach((t, i) => fit(g, t, W / 2, top + row * (i + 0.5), W * 0.94, Math.min(row * 0.82, H * 0.46), bad ? "#fff" : "#eafff8", 900, true));
      });
      return api;
    },
  };
  return api.show();
}

/* máy dọc: khung 3D được phóng gần hơn ô trống một chút và nút chạy treo dưới khối mã, nên chừa thêm chỗ phía trên */
export function benchBox(scene, box) {
  Object.defineProperty(scene, "box", {
    get: () => (innerHeight > innerWidth ? [box[0], box[1], box[2], box[3], box[4] + 0.45, box[5]] : box),
  });
}

// Gộp các mảnh đã nướng cùng vật liệu thành một hình (một lệnh vẽ mỗi vật liệu); hình không đổi vì đỉnh đã ở chung hệ toạ độ.
// parts: [{ geometry, material }]; mảnh nhiều vật liệu (mảng) hoặc khác bộ thuộc tính thì giữ riêng.
export function mergeByMaterial(THREE, parts) {
  const bins = new Map();
  parts.forEach((p, i) => {
    const key = Array.isArray(p.material) ? 'solo' + i : p.material.uuid + ':' + Object.keys(p.geometry.attributes).sort().join(',');
    if (!bins.has(key)) bins.set(key, []);
    bins.get(key).push(p);
  });
  return [...bins.values()].map((list) => {
    if (list.length === 1) return list[0];
    const g = new THREE.BufferGeometry(), index = [];
    let base = 0;
    for (const { geometry } of list) {
      const n = geometry.attributes.position.count, idx = geometry.index;
      for (let i = 0; i < (idx ? idx.count : n); i++) index.push(base + (idx ? idx.getX(i) : i));
      base += n;
    }
    for (const name of Object.keys(list[0].geometry.attributes)) {
      const size = list[0].geometry.attributes[name].itemSize, data = new Float32Array(base * size);
      let at = 0;
      for (const { geometry } of list) {
        const a = geometry.attributes[name];
        for (let i = 0; i < a.count; i++) for (let k = 0; k < size; k++) data[at++] = a.getComponent(i, k);
      }
      g.setAttribute(name, new THREE.BufferAttribute(data, size));
    }
    g.setIndex(index);
    list.forEach((p) => p.geometry.dispose());
    return { geometry: g, material: list[0].material };
  });
}

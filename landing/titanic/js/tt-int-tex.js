// Texture canvas (gỗ, thảm, thạch cao, đá cẩm thạch, lanh, quầng sáng) và bộ vật liệu dùng chung cho nội thất tàu (tt-int-*.js). Cache theo THREE, không tải ảnh ngoài.
const cv = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
};
const rng = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const CACHE = new Map();
const once = (k, f) => (CACHE.has(k) ? CACHE.get(k) : (CACHE.set(k, f()), CACHE.get(k)));
export const WARM = 0xffa95a; // ~2400K
export const SKY = { day: 0xa9cfee, dusk: 0xe48a5c, night: 0x050a1c }; // màu ô cửa nhìn ra ngoài theo Ngày/Hoàng hôn/Đêm
export const HEMI = { day: [0xdfeaff, 0x6a5a48, 0.9], dusk: [0xffc9a0, 0x3a2a24, 0.55], night: [0xffd7a8, 0x1a120c, 0.34] };
export const LAMPK = { day: 0.55, dusk: 0.85, night: 1 };

export function textures(THREE) {
  const T = (c, rep) => {
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    if (rep) t.repeat.set(...rep);
    return t;
  };
  const wood = (name, base, dark, seed) =>
    once('w' + name, () => {
      // vân gỗ dọc + mắt gỗ
      const [c, g] = cv(256, 256),
        r = rng(seed);
      g.fillStyle = base;
      g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 90; i++) {
        g.strokeStyle = dark;
        g.globalAlpha = 0.05 + r() * 0.16;
        g.lineWidth = 0.6 + r() * 2.2;
        const x = r() * 256;
        g.beginPath();
        g.moveTo(x, 0);
        g.bezierCurveTo(x + (r() - 0.5) * 22, 90, x + (r() - 0.5) * 22, 170, x + (r() - 0.5) * 8, 256);
        g.stroke();
      }
      for (let i = 0; i < 3; i++) {
        g.globalAlpha = 0.25;
        g.strokeStyle = dark;
        const x = r() * 256,
          y = r() * 256;
        for (let k = 1; k < 5; k++) {
          g.lineWidth = 1;
          g.beginPath();
          g.ellipse(x, y, 2 + k * 2.4, 6 + k * 6, 0, 0, 7);
          g.stroke();
        }
      }
      g.globalAlpha = 1;
      return T(c);
    });
  const carpet = (name, field, motif, edge) =>
    once('c' + name, () => {
      // thảm: nền + lưới thoi + hoa 4 cánh
      const [c, g] = cv(256, 256);
      g.fillStyle = field;
      g.fillRect(0, 0, 256, 256);
      g.strokeStyle = motif;
      g.globalAlpha = 0.55;
      g.lineWidth = 3;
      for (let i = -1; i < 3; i++)
        for (let j = -1; j < 3; j++) {
          const cx = i * 128 + 64,
            cy = j * 128 + 64;
          g.beginPath();
          g.moveTo(cx, cy - 64);
          g.lineTo(cx + 64, cy);
          g.lineTo(cx, cy + 64);
          g.lineTo(cx - 64, cy);
          g.closePath();
          g.stroke();
        }
      g.globalAlpha = 0.8;
      g.fillStyle = motif;
      [
        [64, 64],
        [192, 64],
        [64, 192],
        [192, 192],
        [0, 0],
        [128, 128]
      ].forEach(([x, y]) => {
        for (let k = 0; k < 4; k++) {
          g.beginPath();
          g.ellipse(x + Math.cos(k * 1.571) * 9, y + Math.sin(k * 1.571) * 9, 9, 4.5, k * 1.571, 0, 7);
          g.fill();
        }
        g.fillStyle = edge;
        g.beginPath();
        g.arc(x, y, 4, 0, 7);
        g.fill();
        g.fillStyle = motif;
      });
      g.globalAlpha = 1;
      return T(c);
    });
  const plaster = (name, base, line, cols) =>
    once('p' + name, () => {
      // thạch cao + ô gờ phào (AO giả: tối dần chân tường)
      const [c, g] = cv(256, 256);
      g.fillStyle = base;
      g.fillRect(0, 0, 256, 256);
      const r = rng(5);
      for (let i = 0; i < 400; i++) {
        g.fillStyle = `rgba(0,0,0,${r() * 0.04})`;
        g.fillRect(r() * 256, r() * 256, 2 + r() * 6, 2 + r() * 6);
      }
      const w = 256 / cols;
      g.strokeStyle = line;
      for (let i = 0; i < cols; i++) {
        g.globalAlpha = 0.55;
        g.lineWidth = 3;
        g.strokeRect(i * w + 12, 14, w - 24, 228);
        g.globalAlpha = 0.3;
        g.lineWidth = 1.5;
        g.strokeRect(i * w + 20, 22, w - 40, 212);
      }
      g.globalAlpha = 1;
      return T(c);
    });
  const marble = once('marble', () => {
    const [c, g] = cv(256, 256),
      r = rng(3);
    g.fillStyle = '#ecebe4';
    g.fillRect(0, 0, 128, 128);
    g.fillRect(128, 128, 128, 128);
    g.fillStyle = '#26262b';
    g.fillRect(128, 0, 128, 128);
    g.fillRect(0, 128, 128, 128);
    g.strokeStyle = 'rgba(80,80,90,0.25)';
    for (let i = 0; i < 18; i++) {
      g.lineWidth = 0.7;
      g.beginPath();
      let x = r() * 256,
        y = r() * 256;
      g.moveTo(x, y);
      for (let k = 0; k < 4; k++) g.lineTo((x += (r() - 0.5) * 70), (y += (r() - 0.5) * 70));
      g.stroke();
    }
    return T(c);
  });
  const linen = once('linen', () => {
    const [c, g] = cv(64, 64);
    g.fillStyle = '#f1ede2';
    g.fillRect(0, 0, 64, 64);
    g.fillStyle = 'rgba(0,0,0,0.05)';
    for (let i = 0; i < 64; i += 2) {
      g.fillRect(i, 0, 1, 64);
      g.fillRect(0, i, 64, 1);
    }
    return T(c);
  });
  const glow = once('glow', () => {
    const [c, g] = cv(128, 128),
      gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.35, 'rgba(255,255,255,0.35)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c);
    return t;
  });
  const aoGrad = once('ao', () => {
    const [c, g] = cv(4, 64),
      gr = g.createLinearGradient(0, 0, 0, 64);
    gr.addColorStop(0, 'rgba(0,0,0,0)');
    gr.addColorStop(1, 'rgba(0,0,0,0.55)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 4, 64);
    return new THREE.CanvasTexture(c);
  });
  const panel = (name, w) =>
    once('pn' + name, () => {
      // ốp gỗ chạm: ô khung nổi + cuộn lá
      const [c, g] = cv(256, 256);
      g.drawImage(w.image, 0, 0);
      g.lineWidth = 5;
      g.strokeStyle = 'rgba(20,8,0,0.8)';
      g.strokeRect(12, 12, 232, 232);
      g.lineWidth = 2;
      g.strokeStyle = 'rgba(255,225,170,0.3)';
      g.strokeRect(22, 22, 212, 212);
      g.strokeStyle = 'rgba(20,8,0,0.55)';
      g.lineWidth = 3;
      g.strokeRect(46, 46, 164, 164);
      g.strokeStyle = 'rgba(30,12,2,0.45)';
      g.lineWidth = 2;
      for (let k = 0; k < 4; k++) {
        g.beginPath();
        g.arc(128 + Math.cos(k * 1.571) * 38, 128 + Math.sin(k * 1.571) * 38, 24, k * 1.571, k * 1.571 + 4.4);
        g.stroke();
      }
      g.beginPath();
      g.arc(128, 128, 9, 0, 7);
      g.stroke();
      return T(c);
    });
  return { panel, wood, carpet, plaster, marble, linen, glow, aoGrad, T };
}

// Vật liệu (cache theo THREE). Tất cả MeshStandardMaterial; 'bulb' phát sáng (đưa vào emissiveMats).
export function materials(THREE) {
  return once('mats', () => {
    const t = textures(THREE),
      S = (o) => new THREE.MeshStandardMaterial(o),
      rep = (tx, a, b) => {
        const c = tx.clone();
        c.needsUpdate = true;
        c.repeat.set(a, b);
        return c;
      };
    return {
      t,
      rep,
      oak: S({ map: t.wood('oak', '#9a6a38', '#4a2c12', 11), roughness: 0.55 }),
      walnut: S({ map: t.wood('wal', '#5a3520', '#1f0f06', 23), roughness: 0.5 }),
      oakPanel: S({ map: t.panel('oak', t.wood('oak', '#9a6a38', '#4a2c12', 11)), roughness: 0.5 }),
      mahogPanel: S({ map: t.panel('mah', t.wood('mah', '#6e2f1b', '#2a0d06', 37)), roughness: 0.42 }),
      mahog: S({ map: t.wood('mah', '#6e2f1b', '#2a0d06', 37), roughness: 0.42 }),
      pine: S({ map: t.wood('pine', '#c9a56a', '#8a6a38', 41), roughness: 0.7 }),
      carpetRed: S({ map: t.carpet('red', '#6f1c22', '#d9b25f', '#f1e1a8'), roughness: 1 }),
      carpetGreen: S({ map: t.carpet('grn', '#2b6a50', '#d8bc72', '#f2e4a8'), roughness: 1 }),
      carpetBlue: S({ map: t.carpet('blu', '#2c5b9a', '#e6d28a', '#f6ecc0'), roughness: 1 }),
      plaster: S({ map: t.plaster('cream', '#e9e0cb', '#8a7a5a', 4), roughness: 0.9 }),
      ceil: S({ map: t.plaster('ceil', '#efe9d8', '#9a8a68', 2), roughness: 0.95 }),
      cream: S({ color: '#e4dac2', roughness: 0.9 }),
      marble: S({ map: t.marble, roughness: 0.25, metalness: 0.05 }),
      brass: S({ color: '#d4aa58', metalness: 0.45, roughness: 0.38, emissive: '#3a2810', emissiveIntensity: 0.6 }),
      iron: S({ color: '#17181b', metalness: 0.3, roughness: 0.5 }),
      linen: S({ map: t.linen, roughness: 1 }),
      leather: S({ color: '#356a4c', roughness: 0.55 }),
      velvet: S({ color: '#6b1f2a', roughness: 1 }),
      wicker: S({ color: '#8c6a3c', roughness: 0.9 }),
      glass: S({ color: '#bfd8ee', transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.1, depthWrite: false, side: THREE.DoubleSide }),
      bulb: S({ color: '#fff0d4', emissive: '#ffb060', emissiveIntensity: 2.4, roughness: 0.4 }),
      person: S({ color: '#141824', roughness: 1 }),
      green: S({ color: '#24502a', roughness: 0.9 }),
      sky: new THREE.MeshBasicMaterial({ color: SKY.night, side: THREE.DoubleSide, fog: false }),
      tmp: S({ color: '#888' })
    };
  });
}


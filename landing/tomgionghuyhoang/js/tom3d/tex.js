// Ảnh vân vẽ bằng canvas (không tải thêm tệp): lá rong có gân, bùn đáy.
import * as THREE from '/vu-tru/lib/three.module.min.js';
import { rng } from './shared.js';

function canvas(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export function bladeTex() {
  const r = rng(3);
  return canvas(128, 512, (g) => {
    // canvas trên = ngọn
    const gr = g.createLinearGradient(0, 512, 0, 0);
    gr.addColorStop(0, '#1b2a12'); gr.addColorStop(0.45, '#46621f'); gr.addColorStop(0.82, '#728a2e'); gr.addColorStop(1, '#7a6a2c');
    g.fillStyle = gr;
    g.beginPath(); g.moveTo(18, 512);
    for (let y = 512; y >= 0; y -= 32) g.lineTo(64 - 46 * Math.min(1, (y + 24) / 150) + (r() - 0.5) * 7, y);
    for (let y = 0; y <= 512; y += 32) g.lineTo(64 + 46 * Math.min(1, (y + 24) / 150) + (r() - 0.5) * 7, y);
    g.closePath(); g.fill();
    g.globalCompositeOperation = 'source-atop';
    for (let x = 22; x <= 108; x += 11) {
      g.strokeStyle = `rgba(190,210,110,${0.12 + r() * 0.14})`; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(x, 512); g.bezierCurveTo(x, 300, x + (64 - x) * 0.2, 130, 64 + (x - 64) * 0.2, 0); g.stroke();
    }
    g.strokeStyle = 'rgba(196,205,110,.55)'; g.lineWidth = 6;
    g.beginPath(); g.moveTo(64, 512); g.lineTo(64, 10); g.stroke();
    for (let i = 0; i < 140; i++) {
      g.fillStyle = r() < 0.6 ? `rgba(60,45,14,${0.15 + r() * 0.3})` : `rgba(160,180,80,${0.1 + r() * 0.2})`;
      g.beginPath(); g.ellipse(r() * 128, r() * 512, 1 + r() * 6, 2 + r() * 14, 0, 0, 7); g.fill();
    }
  });
}

export function mudTex(seed = 11, base = '#4a432a') {
  const r = rng(seed);
  const t = canvas(512, 512, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, 512, 512);
    // vẽ lặp qua mép để ghép liền
    const dot = (x, y, rx, ry, a, col) => {
      g.fillStyle = col;
      for (const dx of [-512, 0, 512]) for (const dy of [-512, 0, 512]) {
        if (x + dx < -60 || x + dx > 572 || y + dy < -60 || y + dy > 572) continue;
        g.beginPath(); g.ellipse(x + dx, y + dy, rx, ry, a, 0, 7); g.fill();
      }
    };
    for (let i = 0; i < 260; i++) dot(r() * 512, r() * 512, 8 + r() * 34, 6 + r() * 22, r() * 3, r() < 0.5 ? 'rgba(20,18,8,.16)' : 'rgba(150,130,75,.11)');
    for (let i = 0; i < 2600; i++) dot(r() * 512, r() * 512, 0.6 + r() * 2.4, 0.6 + r() * 1.8, r() * 3, r() < 0.55 ? 'rgba(12,10,4,.45)' : 'rgba(196,174,112,.4)');
    for (let i = 0; i < 46; i++) dot(r() * 512, r() * 512, 5 + r() * 13, 1.5 + r() * 2.5, r() * 3, r() < 0.5 ? 'rgba(96,70,28,.55)' : 'rgba(28,34,14,.6)');
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

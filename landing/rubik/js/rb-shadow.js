/* Bóng tiếp xúc mềm trên "bàn kính": một mặt phẳng dưới khối, texture radial vẽ canvas theo theme. */
import * as THREE from 'three';

function drawTexture(mode) {
  const n = 256, c = document.createElement('canvas'); c.width = c.height = n;
  const g = c.getContext('2d'), light = mode === 'light';
  const ring = g.createRadialGradient(n / 2, n / 2, n * .30, n / 2, n / 2, n * .5);   // vành sáng của mặt kính
  ring.addColorStop(0, 'rgba(255,255,255,0)'); ring.addColorStop(.82, light ? 'rgba(255,255,255,.55)' : 'rgba(150,175,255,.13)'); ring.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = ring; g.fillRect(0, 0, n, n);
  const sh = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n * .33);
  sh.addColorStop(0, light ? 'rgba(20,22,40,.5)' : 'rgba(0,0,0,.85)'); sh.addColorStop(.45, light ? 'rgba(20,22,40,.2)' : 'rgba(0,0,0,.5)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = sh; g.fillRect(0, 0, n, n);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function createShadow(y) {
  const tex = { light: drawTexture('light'), dark: drawTexture('dark') };
  const mat = new THREE.MeshBasicMaterial({ map: tex.dark, transparent: true, depthWrite: false });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), mat);
  mesh.rotation.x = -Math.PI / 2; mesh.position.y = y; mesh.renderOrder = -1;
  return {
    mesh,
    setTheme(mode) { mat.map = tex[mode]; mat.needsUpdate = true; },
    dispose() { tex.light.dispose(); tex.dark.dispose(); mat.dispose(); mesh.geometry.dispose(); }
  };
}

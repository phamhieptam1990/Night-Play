// Ghép cảnh: trời, sao, Trái Đất, mặt trời sau vành, biển phản chiếu và lớp vật thể, tất cả trong một shader toàn màn hình.
import * as THREE from 'three';
import { SKY } from './sky-glsl.js';
import { SEA } from './sea-glsl.js';
import { defines } from './layout.js';

export async function paintWorld(L, layers, canvas) {
  const { W, H, K, horizon } = L;
  const renderer = new THREE.WebGLRenderer({ canvas, preserveDrawingBuffer: true });
  renderer.setSize(W * K, H * K, false);
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const loader = new THREE.TextureLoader();
  const tex = async (n) => {
    const t = await loader.loadAsync(`/site/vu-tru/img/${n}.webp`);
    t.wrapS = THREE.RepeatWrapping; t.anisotropy = 16; return t;
  };
  const layer = (c) => {
    const t = new THREE.CanvasTexture(c); t.premultiplyAlpha = true; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return t;
  };
  const [day, night, clouds] = await Promise.all([tex('earth'), tex('earth-lights'), tex('earth-clouds')]);
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uDay: { value: day }, uNight: { value: night }, uCloud: { value: clouds },
      uFront: { value: layer(layers.front) }, uRefl: { value: layer(layers.refl) },
      uRes: { value: new THREE.Vector2(W, H) }, uHor: { value: horizon },
    },
    vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `precision highp float;\n${defines()}\n${SKY}\n${SEA}`,
  });
  const scene = new THREE.Scene(); scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));
  renderer.render(scene, new THREE.Camera());
}

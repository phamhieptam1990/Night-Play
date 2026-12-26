// Ảnh bìa: dựng tàu + Rubik, ghép một cảnh đêm bằng một shader, rồi vẽ linh vật.
import { renderObjects } from './objects.js';
import { paintWorld } from './world.js';
import { paintBuddy } from './buddy.js';
import { L, variant } from './layout.js';

document.body.classList.add(variant);

const layers = await renderObjects(L);
await paintWorld(L, layers, document.getElementById('scene'));
await paintBuddy(L, document.getElementById('buddy'));
await document.fonts.ready;
window.__done = true;

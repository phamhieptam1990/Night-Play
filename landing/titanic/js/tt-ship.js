// RMS Titanic dựng thủ tục (không tải mô hình ngoài): thân loft + thượng tầng + ống khói/cột/xuồng + đèn. 1 đơn vị = 1 m, mực nước y = 0, mũi ở +x.
import * as THREE from 'three';
import { buildHull } from './tt-hull.js';
import { buildDecks } from './tt-decks.js';
import { buildRig } from './tt-rig.js';
import { buildLights } from './tt-lights.js';

export function buildShip(q) {
  const ship = new THREE.Group(), lit = [];
  const hull = buildHull(lit, q); ship.add(hull);
  ship.add(buildDecks(lit, q));
  const rig = buildRig(q, hull.userData.anchors); ship.add(rig);
  const lights = buildLights(lit, q, rig.userData.pts); ship.add(lights);
  const proc = [hull, ...ship.children.slice(1, 3)];                                // tàu thủ tục: thân, nhà boong, dàn cột (ẩn khi mô hình thật nạp xong)
  const dots = [];  lights.traverse((o) => { if (o.isPoints || o.isSprite) dots.push(o); });
  return { ship, lit, lamps: lights.userData.lamps, useModel(m) { proc.forEach((g) => (g.visible = false)); dots.forEach((d) => (d.visible = false)); ship.add(m); } };
}

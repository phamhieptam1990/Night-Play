// Dữ liệu tầng rừng (zones.json) dùng chung cho giao diện: tên tầng theo ngôn ngữ, tầng chính của một loài, danh sách khu (encounters).
import { tr } from '../../kham-pha/engine/js/kp-state.js';

let ZONES = [], ENC = [];
export async function loadLayers() {
  try { const j = await (await fetch('data/zones.json')).json(); ZONES = j.zones || []; ENC = j.encounters || []; } catch (e) { ZONES = []; ENC = []; }
  return { zones: ZONES, encounters: ENC, byId: Object.fromEntries(ZONES.map((z) => [z.id, z])) };
}
export const layerName = (id) => tr(ZONES.find((z) => z.id === id)?.name) || id;
export const layerOf = (sp) => layerName(sp.zone);
export const encounters = () => ENC;

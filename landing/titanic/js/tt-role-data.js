// Dữ liệu tour theo vai: data/roles.json (vai, điểm dừng, nguồn) + khu (data/zones.json). Dùng chung cho tt-role.js và tt-role-ui.js.
import { loadZones } from './tt-zones.js';
let cache = null;
export const loadRoles = () => (cache ||= Promise.all([fetch('data/roles.json').then((r) => r.json()), loadZones()]).then(([d, zones]) => ({ roles: d.roles || [], sources: d.sources
  || [], zones })).catch(() => ({ roles: [], sources: [], zones: [] })));
export const roleById = (d, id) => d.roles.find((r) => r.id === id);
export const zoneOf = (d, id) => d.zones.find((z) => z.id === id);
export const srcOf = (d, ids) => (ids || []).map((i) => d.sources.find((s) => s.id === i)).filter(Boolean);

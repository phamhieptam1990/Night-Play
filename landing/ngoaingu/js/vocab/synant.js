/* Đồng nghĩa / trái nghĩa tiếng Anh (WordNet 3.0, offline): nạp lười từng mảnh data/synant/en-<hex>.json theo shard-key.
   synAnt(word) -> {syn:[], ant:[], byPos:{n|a|v|r:{syn,ant}}}; chưa có thì mảng rỗng. Bộ sinh: scripts/ngoaingu/build-synant.js */
import { shardKey, shardFile } from "./shard-key.js";
const D = "/ngoaingu/data/synant/",
  cache = new Map();
const jget = (u) => {
  if (!cache.has(u))
    cache.set(
      u,
      fetch(u)
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null)
    );
  return cache.get(u);
};
const POSMAP = { noun: "n", adj: "a", adjective: "a", verb: "v", adv: "r", adverb: "r" };
export async function synAnt(word, pos) {
  const w = String(word || "").trim().toLowerCase(),
    res = { syn: [], ant: [], byPos: {} };
  if (!w) return res;
  const meta = await jget(D + "meta.json"),
    key = shardKey("en", w);
  if (!meta || !meta.en || !meta.en[key]) return res;
  const rows = ((await jget(D + shardFile("en", key))) || {})[w];
  if (!rows) return res;
  const want = POSMAP[pos] || pos,
    keys = rows[want] ? [want] : Object.keys(rows);
  Object.keys(rows).forEach((k) => (res.byPos[k] = { syn: rows[k][0] || [], ant: rows[k][1] || [] }));
  keys.forEach((k) => {
    res.syn = [...new Set(res.syn.concat(rows[k][0] || []))].slice(0, 5);
    res.ant = [...new Set(res.ant.concat(rows[k][1] || []))].slice(0, 4);
  });
  return res;
}

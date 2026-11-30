/* LƯU trứng + thú con + sổ sưu tập (riêng từng hồ sơ bé): vt:pf:<pf>:eggs = { "<lớp>:<chủ đề>": { w: độ ấm 0..3, e: số lần sai, h: {art,tone,name,word} khi đã nở } }. */
(function (V) {
  "use strict";
  function key() { return "vt:pf:" + V.pf() + ":eggs"; }
  V.eggs = function () { try { var o = JSON.parse(V.ls(key()) || "null"); if (!o || typeof o !== "object") return {}; for (var k in o) if (o[k] && o[k].h) o[k].h.name = V.nameOf(k.slice(k.indexOf(":") + 1), o[k].h.art); return o; } catch (e) { return {}; } };
  V.eggSave = function (o) { try { localStorage.setItem(key(), JSON.stringify(o)); } catch (e) {} };
  V.eggGet = function (g, id, idx) { return V.eggs()[V.eggKey(g, id, idx)] || { w: 0, e: 0 }; };
  V.eggPut = function (g, id, rec, idx) { var o = V.eggs(); o[V.eggKey(g, id, idx)] = rec; V.eggSave(o); };
  /* thú đã nở của mọi lớp: [{key, art, tone, name, word}] */
  V.babies = function () { var o = V.eggs(), r = [], k; for (k in o) if (o[k].h) r.push({ key: k, art: o[k].h.art, tone: o[k].h.tone, name: o[k].h.name, word: o[k].h.word }); return r; };
  V.dex = function () { var d = {}; V.babies().forEach(function (b) { d[b.art + ":" + b.tone] = b; }); return d; };
})(window.VT);

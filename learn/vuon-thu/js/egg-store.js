/* LƯU trứng + thú con + sổ sưu tập (riêng từng hồ sơ bé): vt:pf:<pf>:eggs = { "<lớp>:<chủ đề>": { w: độ ấm 0..3, e: số lần sai, h: {art,tone,name,word} khi đã nở } }. */
(function (V) {
  "use strict";
  function key() { return "vt:pf:" + V.pf() + ":eggs"; }
  /* loài thú con LUÔN theo thú của chuồng (chuồng thứ i của lớp g dùng thú petOf(g, i)): dữ liệu cũ lưu loài ngẫu nhiên thì đổi lại khi đọc (không cần chạy lại bài). */
  var ITS = {};
  function penArtOf(k) {
    var g = parseInt(k, 10), id = k.slice(k.indexOf(":") + 1).replace(/#\d+$/, ""), its = ITS[g], i;
    try { if (!its) its = ITS[g] = window.LessonLink ? LessonLink.items("tviet", g) : []; for (i = 0; i < its.length; i++) if (its[i].id === id) return V.pet(((g - 1 + its[i].i) % 5) + 1).pet.art; } catch (e) {}
    return null;
  }
  V.eggs = function () { try { var o = JSON.parse(V.ls(key()) || "null"); if (!o || typeof o !== "object") return {}; for (var k in o) if (o[k] && o[k].h) { var pa = penArtOf(k); if (pa) o[k].h.art = pa; o[k].h.name = V.nameOf(k.slice(k.indexOf(":") + 1), o[k].h.art); } return o; } catch (e) { return {}; } };
  V.eggSave = function (o) { try { localStorage.setItem(key(), JSON.stringify(o)); } catch (e) {} };
  V.eggGet = function (g, id, idx) { return V.eggs()[V.eggKey(g, id, idx)] || { w: 0, e: 0 }; };
  V.eggPut = function (g, id, rec, idx) { var o = V.eggs(); o[V.eggKey(g, id, idx)] = rec; V.eggSave(o); };
  /* thú đã nở của mọi lớp: [{key, art, tone, name, word}] */
  V.babies = function () { var o = V.eggs(), r = [], k; for (k in o) if (o[k].h) r.push({ key: k, art: o[k].h.art, tone: o[k].h.tone, name: o[k].h.name, word: o[k].h.word }); return r; };
  /* thú con của LỚP đang chơi (bếp, tắm, thú lạc đường dùng bạn thú của lớp này, không lẫn thú lớp khác); lớp chưa có thú con nào thì dùng tất cả */
  V.babiesNow = function () { var p = V.curGrade() + ":", a = V.babies().filter(function (b) { return b.key.indexOf(p) === 0; }); return a.length ? a : V.babies(); };
  V.dex = function () { var d = {}; V.babies().forEach(function (b) { d[b.art + ":" + b.tone] = b; }); return d; };
})(window.VT);

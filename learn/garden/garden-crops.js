/* Cây bé tự trồng trên đất trống/đất xám: hiện cây lớn dần theo giai đoạn và NHỚ trên máy.
   - Ô vẽ sẵn cây trong ảnh cảnh (p.base0) không vẽ thêm. Ô cây ăn trái (p.tree) có ảnh riêng.
   - Lưu "gardenFarm" = { "<số ô>": [giống, số câu đúng] } chỉ cho ô bé đã trồng; ô thu hoạch xong thì xoá khỏi danh sách. */
var FARM_KEY = "gardenFarm";
function loadFarm(){ try { return JSON.parse(localStorage.getItem(FARM_KEY) || "{}") || {}; } catch (e) { return {}; } }
function saveFarm(){ var o = {}; PLOTS.forEach(function(p){ if(!p.base0 && p.planted && p.crop) o[p.i] = [p.crop, p.got]; });   /* gồm cả ô cây ăn trái bé tự trồng (p.newTree) */ try { localStorage.setItem(FARM_KEY, JSON.stringify(o)); } catch (e) {} }
/* chạy TRƯỚC initPlots: ghi nhớ ô nào đã vẽ sẵn cây, rồi khôi phục cây bé từng trồng */
/* cây ăn trái: nhớ độ chín ("gardenTrees" = { "<số ô>": số câu }); ô chưa từng lưu = chín sẵn (cây mới mở khoá cho bé thu hoạch ngay), thu hoạch xong về 0 và lớn lại nhờ tưới/bón */
function loadTrees(){ try { return JSON.parse(localStorage.getItem("gardenTrees") || "{}") || {}; } catch (e) { return {}; } }
function saveTrees(){ var o = {}; PLOTS.forEach(function(p){ if(p.tree && p.planted && !p.newTree && p.got !== p.need) o[p.i] = p.got; }); try { localStorage.setItem("gardenTrees", JSON.stringify(o)); } catch (e) {} }
/* ranh giới cây CŨ (gardenSeen.ti): các ô cây ăn trái trước ranh giới là cây vẽ sẵn đã lớn (người chơi cũ); từ ranh giới trở đi là ĐẤT TRỐNG được tặng từng mảnh kèm hạt giống để bé tự trồng */
function seenTi(){ try { var s = JSON.parse(localStorage.getItem("gardenSeen") || "null"); if(!s) return 0; return s.ti != null ? s.ti | 0 : s.t | 0; } catch (e) { return 0; } }
function initCrops(){
  var saved = loadFarm(), savedT = loadTrees(), ti = seenTi();
  PLOTS.forEach(function(p){ if(p.tree) p.td = !!p.planted; });   /* có cây sẵn trong dữ liệu cảnh (giữ để xếp thứ tự mở) */
  if(typeof unlockOrder === "function") unlockOrder().plots.forEach(function(p, i){ if(i >= ti){ p.newTree = true; p.planted = false; p.crop = null; p.got = 0; } });
  PLOTS.forEach(function(p){ if(p.tree && p.planted){ p.need = p.need || 12; p.got = savedT[p.i] != null ? Math.min(+savedT[p.i] || 0, p.need) : p.need; } });
  PLOTS.forEach(function(p){ p.base0 = !!p.planted; var s = saved[p.i]; if(!p.base0 && (!p.tree || p.newTree) && s && CI[s[0]]){ p.planted = true; p.crop = s[0]; p.need = CI[s[0]].need; p.got = Math.min(+s[1] || 0, p.need); } });
}
/* gọi từ badge(): vẽ/xoá cây trong ô theo trạng thái hiện tại */
function cropSprite(p, b){
  if(p.tree){ if(typeof treeSync === "function") treeSync(p, b); if(p.newTree) saveFarm(); return; }
  if(p.base0) return;
  if(typeof fruitMark === "function") fruitMark(p, b, 26);   /* biểu tượng loài trên ô ruộng, to dần theo giai đoạn */
  var im = b.querySelector(".cs"), want = p.planted && p.crop ? GardenLayout.ART + "crop_" + p.crop + (stg(p) >= 4 ? "" : "_s" + stg(p)) + ".svg" : "";
  if(!want){ if(im) im.remove(); saveFarm(); return; }
  if(!im){ im = document.createElement("img"); im.className = "cs"; im.alt = ""; b.insertBefore(im, b.firstChild); }
  if(im.getAttribute("src") !== want) im.src = want;
  saveFarm();
}

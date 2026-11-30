/* Danh sách tem con vật của game vẽ tranh (DrawStamps.GROUPS): 4 nhóm – trên cạn (vật nuôi + hoang dã), biết bay, dưới nước, đường dẫn tương đối theo thư mục vườn.
   Hình hoang dã/biết bay do scripts/art/gen-draw-stamps.js sinh ra (stamp/st-*.svg). */
(function (root) {
  "use strict";
  function L(dir, pre, ids) { return ids.map(function (a) { return { id: a[0], vi: a[1], src: dir + "/" + pre + a[0] + ".svg" }; }); }
  var farm = [["cat", "Mèo"], ["dog", "Chó"], ["rabbit", "Thỏ"], ["pig", "Heo"], ["cow", "Bò"], ["buffalo", "Trâu"], ["horse", "Ngựa"], ["sheep", "Cừu"], ["goat", "Dê"], ["deer", "Hươu"], ["alpaca", "Lạc đà"]]
    .map(function (a) { return { id: a[0], vi: a[1], src: "animal_" + a[0] + ".svg" }; });
  var bird = [["chicken", "Gà"], ["duck", "Vịt"], ["goose", "Ngỗng"]].map(function (a) { return { id: a[0], vi: a[1], src: "animal_" + a[0] + ".svg" }; });
  root.DrawStamps = { GROUPS: [
    { id: "land", ic: "🦁", vi: "Trên cạn", list: L("stamp", "st-", [["voi", "Voi"], ["sutu", "Sư tử"], ["gau", "Gấu"], ["khi", "Khỉ"], ["huou", "Hươu cao cổ"], ["ech", "Ếch"]]).concat(farm) },
    { id: "fly", ic: "🦋", vi: "Biết bay", list: L("stamp", "st-", [["chim", "Chim sẻ"], ["bocau", "Bồ câu"], ["cu", "Cú mèo"], ["vet", "Vẹt"], ["buom", "Bướm"], ["ong", "Ong"], ["chuonchuon", "Chuồn chuồn"]]).concat(bird) },
    { id: "sea", ic: "🐠", vi: "Dưới nước", list: L("ao", "sv-", [["vang", "Cá vàng"], ["oc", "Ốc"], ["chep", "Cá chép"], ["tom", "Tôm"], ["cua", "Cua"], ["ngua", "Cá ngựa"], ["koi", "Cá koi"], ["saobien", "Sao biển"], ["nuc", "Cá nóc"], ["rua", "Rùa"], ["sua", "Sứa"], ["bachtuoc", "Bạch tuộc"], ["heo", "Cá heo"], ["map", "Cá mập"], ["ca_voi", "Cá voi"]]) }
  ] };
})(window);

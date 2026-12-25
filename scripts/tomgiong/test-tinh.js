/* Kiểm 5 công cụ tính (hàm thuần): node scripts/tomgiong/test-tinh.js */
"use strict";
const assert = require("assert"), D = "../../landing/tomgionghuyhoang/js/tinh/";
const soBao = require(D + "so-bao.js"), soCon = require(D + "so-con.js"), voi = require(D + "voi.js"), thuan = require(D + "thuan.js"), thucAn = require(D + "thuc-an.js");
const eq = assert.deepStrictEqual, gan = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, a + " != " + b);
const loi = (f, ds) => ds.forEach(a => assert.ok(f(...a).loi, f.name + " phải báo lỗi: " + JSON.stringify(a)));

let r = soBao(50000, 4); eq([r.itNhat, r.nhieuNhat, r.nhiet, r.quaXa], [17, 25, [20, 25], false]);
eq(soBao(50000, 6).nhiet, [20, 22]); eq(soBao(1, 1).nhieuNhat, 1); eq(soBao(50000, 17).quaXa, true);
loi(soBao, [["", 4], [0, 4], [-5, 4], [1.5, 4], ["abc", 4], [2e7, 4], [1000, 0], [1000, ""], [1000, 100]]);

r = soCon(5000, "ruong"); eq([r.it, r.nhieu], [10000, 15000]);
r = soCon(1000, "uong"); eq([r.it, r.nhieu], [150000, 150000]);
r = soCon(1000, "nuoi"); eq([r.it, r.nhieu], [15000, 20000]);
loi(soCon, [["", "uong"], [0, "uong"], [-1, "ruong"], ["x", "ruong"], [2e7, "uong"], [100, "bien"]]);

eq([voi(1000, "phoi").it, voi(1000, "phoi").nhieu], [70, 100]);
eq([voi(1000, "khongphoi").it, voi(1000, "khongphoi").nhieu], [150, 200]);
eq([voi(1000, "ruong").it, voi(1000, "ruong").nhieu], [10, 15]);
loi(voi, [["", "phoi"], [0, "phoi"], [2e7, "phoi"], [100, "?"]]);

eq(thuan(12, 0), { can: true, lech: 12, it: 3, nhieu: 12, ngot: true });
eq(thuan(0, 10), { can: true, lech: 10, it: 2.5, nhieu: 2.5, ngot: false });
eq(thuan(4, 0).can, false); eq(thuan(5, 0).it, 1.5); eq(thuan(20, 0).nhieu, 5);
loi(thuan, [["", 0], [0, ""], [-1, 0], [40, 0], ["a", 1]]);

r = thucAn(100000);
gan(r.ngay[0], 1.2); gan(r.ngay[6], 1.8); gan(r.ngay[7], 2.0); gan(r.ngay[13], 3.2); gan(r.ngay[20], 5.3); gan(r.ngay[27], 8.8);
gan(r.tuan[0].tong, 10.5); gan(thucAn(200000).ngay[0], 2.4); assert.ok(Math.abs(r.tong - r.ngay.reduce((a, b) => a + b, 0)) < 1e-9);
loi(thucAn, [[""], [0], [500], [1000.5], [2e7], ["x"]]);
console.log("✓ 5 công cụ đạt");

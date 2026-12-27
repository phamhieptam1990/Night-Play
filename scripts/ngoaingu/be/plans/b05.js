/* Kịch bản robot b05: có kéo đường cong buông tay giữa chừng, vuốt lật trang, chạm-rồi-chạm. */
module.exports = [
  [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ["tap", "bong" + i]),
  [["drag", "ca0", "ao"], ["wait"], ["tt", "ca1", "ao"], ["wait"], ["drag", "ca2", "ao"], ["wait"], ["tt", "ca3", "ao"]],
  [["theo", "ong", 0, 0.5], ["wait"], ["theo", "ong", 0.5, 0.62], ["wait"], ["tap", "ong"], ["wait"], ["theo", "ong", 0.7, 1]],
  [["move", "trang", -180, 0], ["wait"], ["tap", "trang"], ["wait"], ["tap", "trang"]],
  [["drag", "star", "bang"], ["wait"], ["move", "dan0", -60, -30], ["wait"], ["tt", "heart", "bang"], ["wait"], ["drag", "flower", "bang"], ["wait"], ["tt", "sun", "bang"]],
];

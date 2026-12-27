/* Kịch bản robot b06: có bấm trượt, lăn bằng chạm, đụng tường mê cung. */
const n = (k, step) => Array.from({ length: k }, () => step);
module.exports = [
  [["toi"], ["wait"], ["toi"], ["wait"], ["toi"]],
  [["bam"], ["toi"], ["bam"], ["wait"], ["toi"], ["bam"], ["wait"], ["toi"], ["bam"]],
  [["bam"], ...n(4, ["lan", 0.5]), ["cho", 900], ["wait"], ...n(6, ["lan", -0.5]), ["cho", 900], ["wait"], ...n(4, ["lan", 0.5]), ["cho", 900]],
  [["toi"], ["bam"], ["toi"], ["bam"], ["wait"], ["toi"], ["bam"], ["toi"], ["bam"], ["wait"], ["toi"], ["bam"], ["toi"], ["bam"]],
  [["day", 90, 0], ["toi"], ["toi"], ["toi"], ["toi"], ["toi"]],
];

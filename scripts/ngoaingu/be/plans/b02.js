/* Kịch bản robot b02 (cú pháp: plans/b01.js). */
module.exports = [
  [["tap", "mu"], ["wait", 1600], ["tap", "manhinh"], ["wait", 1500], ["tap", "thanmay"], ["wait", 1500], ["tap", "chuot"], ["wait", 1500], ["tap", "banphim"]],
  [["drag", "manhinh", "o-banphim"], ["wait", 900], ["drag", "manhinh", "o-manhinh"], ["wait", 900], ["tt", "banphim", "o-banphim"], ["wait", 900],
    ["drag", "chuot", "o-chuot"], ["wait", 900], ["drag", "thanmay", "o-thanmay"]],
  [["tap", "banphim"], ["tap", "banphim"], ["tap", "banphim"], ["move", "chuot", 40, 15], ["move", "chuot", -50, 10], ["move", "chuot", 30, -15], ["tap", "chuot"], ["wait", 900],
    ["drag", "khan", "manhinh"], ["wait", 900], ["tap", "khan"], ["wait", 900], ["tap", "nut"], ["wait"], ["tap", "banphim"], ["tap", "nut"]],
  [["drag", "loa", "o-loa"], ["wait", 1400], ["tt", "mayin", "o-mayin"], ["wait", 900], ["tap", "mayin"], ["wait", 1800], ["tap", "loa"]],
  [["tap", "mau1"], ["wait", 500], ["drag", "chuot", "o-manhinh"], ["wait", 900], ["drag", "manhinh", "o-manhinh"], ["wait", 900], ["tt", "banphim", "o-banphim"], ["wait", 900],
    ["tap", "mau2"], ["wait", 500], ["drag", "chuot", "o-chuot"], ["wait", 900], ["drag", "thanmay", "o-thanmay"]],
];

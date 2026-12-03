"use strict";
/* Đấu Từ Đánh Quái — cặp từ: trái nghĩa (OPP), số nhiều (PLU), quá khứ đơn (PAST). [a, b, bậc]. */
const OPP = [["big", "small", 1], ["hot", "cold", 1], ["happy", "sad", 1], ["up", "down", 1], ["day", "night", 1],
  ["open", "close", 1], ["yes", "no", 1], ["fast", "slow", 2], ["tall", "short", 2], ["new", "old", 2],
  ["hungry", "full", 2], ["clean", "dirty", 2], ["heavy", "light", 2], ["young", "old", 2], ["love", "hate", 2],
    ["come", "go", 2], ["early", "late", 2], ["rich", "poor", 3], ["strong", "weak", 3], ["noisy", "quiet", 3],
  ["cheap", "expensive", 3], ["empty", "full", 3], ["easy", "difficult", 3], ["wet", "dry", 3], ["buy", "sell",
    3], ["begin", "end", 3], ["inside", "outside", 3], ["brave", "afraid", 3], ["right", "wrong", 3], ["push", "pull",
    3]];
const PLU = [["cat", "cats", 1], ["dog", "dogs", 1], ["book", "books", 1], ["apple", "apples", 1], ["egg", "eggs",
  1], ["pen", "pens", 1], ["box", "boxes", 2], ["bus", "buses", 2], ["watch", "watches", 2], ["dish", "dishes",
  2],
  ["baby", "babies", 2], ["city", "cities", 2], ["story", "stories", 2], ["butterfly", "butterflies", 2], ["child",
    "children", 3], ["man", "men", 3], ["woman", "women", 3], ["foot", "feet", 3], ["tooth", "teeth", 3], ["mouse",
    "mice", 3],
  ["leaf", "leaves", 3], ["knife", "knives", 3], ["potato", "potatoes", 3]];
const PAST = [["walk", "walked", 2], ["play", "played", 2], ["jump", "jumped", 2], ["help", "helped", 2], ["watch",
  "watched", 2], ["go", "went", 3], ["eat", "ate", 3], ["see", "saw", 3], ["have", "had", 3], ["make", "made", 3],
  ["run", "ran", 3], ["drink", "drank", 3], ["buy", "bought", 3], ["come", "came", 3], ["write", "wrote", 3], ["sing", "sang", 3], ["swim", "swam", 3], ["sleep", "slept", 3], ["take", "took", 3]];

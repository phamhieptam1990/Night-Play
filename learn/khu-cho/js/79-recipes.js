/* CÔNG THỨC BẾP theo lớp (tier = lớp 1..5): 1 = thêm 3 nguyên liệu · 2 = đủ 4, có số lượng · 3 = có bước cắt · 4 = thêm nấu bấm giờ, chỉ hiện bước hiện tại · 5 = số lượng + cắt 2 + nấu lâu hơn. KC.recipe(id, tier) → {name, steps, say}; step: {t:"add"|"chop"|"cook", item, n}. */
(function () {
  "use strict";
  KC.RECIPES = {
    sandwich: { name: "Sandwich", core: ["bread", "cheese", "tomato", "bread"], chop: ["tomato"], cook: "toast", menu: "sandwich", icon: "sandwich" },
    burger: { name: "Burger", core: ["bun", "meat", "lettuce", "bun"], chop: ["lettuce"], cook: "grill", menu: "burger", icon: "burger" },
    pizza: { name: "Pizza", core: ["dough", "tomato", "cheese", "mushroom"], chop: ["tomato", "mushroom"], cook: "bake", menu: "pizza", icon: "pizza" },
    soup: { name: "Soup", core: ["carrot", "tomato", "mushroom", "water"], chop: ["carrot", "tomato", "mushroom"], cook: "boil", menu: "soup", icon: "soup" },
    sushi: { name: "Sushi", core: ["rice", "fish", "lettuce"], chop: ["fish", "lettuce"], cook: null, menu: null, icon: "sushi" },
    friedrice: { name: "Fried Rice", core: ["rice", "carrot", "meat", "tomato"], chop: ["carrot", "tomato"], cook: "fry", menu: null, icon: "rice" },
    fruitsalad: { name: "Fruit Salad", core: ["apple", "banana", "apple", "banana"], chop: ["apple", "banana"], cook: null, menu: null, icon: "salad" },
    salad: { name: "Salad", core: ["lettuce", "carrot", "tomato", "cucumber"], chop: ["lettuce", "carrot", "tomato", "cucumber"], cook: null, menu: null, icon: "salad" }
  };
  const A = { rice: "a bowl of rice", fish: "a fish", apple: "an apple", banana: "a banana", bread: "a slice of bread", cheese: "a slice of cheese", tomato: "a tomato", bun: "a bun", meat: "a patty", lettuce: "a leaf of lettuce", dough: "a ball of dough", mushroom: "a mushroom", carrot: "a carrot", water: "a cup of water", cucumber: "a cucumber" };
  const P = { rice: "bowls of rice", fish: "fish", apple: "apples", banana: "bananas", bread: "slices of bread", cheese: "slices of cheese", tomato: "tomatoes", bun: "buns", meat: "patties", lettuce: "leaves of lettuce", dough: "balls of dough", mushroom: "mushrooms", carrot: "carrots", water: "cups of water", cucumber: "cucumbers" };
  const NUM = ["", "", "two ", "three "], COOK = { fry: "Fry", toast: "Toast", grill: "Grill", bake: "Bake", boil: "Boil" };
  const what = (it, n) => n > 1 ? NUM[n] + P[it] : A[it];
  KC.ORDER = ["salad", "sandwich", "burger", "pizza", "soup", "sushi", "friedrice", "fruitsalad"];   /* thứ tự mở công thức */
  KC.recipesOpen = () => { const p = KC.progress(); return Math.max(2, Math.min(KC.ORDER.length, 2 + p.d + p.p + p.s)); };   /* 2 công thức đầu + 1 cho mỗi chủ đề xong, qua kiểm tra, 5★ */
  KC.stepText = s => s.t === "add" ? "Add " + what(s.item, s.n) + " to the pot." : s.t === "chop" ? "Chop " + what(s.item, s.n) + " and add " + (s.n > 1 ? "them" : "it") + " to the pot." : COOK[s.cook] + " for " + s.n + " seconds.";
  KC.recipe = (id, tier) => {
    const R = KC.RECIPES[id], steps = []; let core = tier === 1 ? R.core.slice(0, 3) : R.core, q2 = tier >= 2 ? 1 : -1, chopped = 0;
    core.forEach((it, i) => {
      const canChop = tier >= 3 && R.chop.indexOf(it) >= 0, n = tier >= 5 && (i === 1 || (canChop && ++chopped === 1)) ? 2 : (i === q2 && tier >= 2 && it !== "bread" && it !== "bun" ? 2 : 1);
      steps.push({ t: canChop ? "chop" : "add", item: it, n: n });
    });
    if (tier >= 4 && R.cook) steps.push({ t: "cook", cook: R.cook, n: tier >= 5 ? 4 : 3 });
    const txt = steps.map(KC.stepText), say = "Let's make a " + R.name.toLowerCase() + ". First, " + txt[0].toLowerCase() + (txt.length > 1 ? " Then, " + txt.slice(1, -1).map(t => t.toLowerCase()).join(" Then, ") + (txt.length > 2 ? " Finally, " : " ") + txt[txt.length - 1].toLowerCase() : "");
    return { id: id, name: R.name, steps: steps, say: say.replace(/\s+/g, " ").replace("Then,  Finally", "Finally"), menu: R.menu, icon: R.icon };
  };
})();

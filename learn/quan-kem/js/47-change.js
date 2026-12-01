/* THỐI TIỀN (Quán Kem): phục vụ đúng món → khách trả tờ tiền lớn hơn → bé chạm các đồng xu cho ĐÚNG số tiền thối. Giá mỗi viên theo lớp (QK_PRICE), tờ tiền 5/10/20/50/100.
   Khách nói số tiền bằng Tiếng Anh (đọc tự động; nút loa đọc lại). Sai không bị phạt: xoá làm lại, sai 2 lần thì hiện sẵn số cần thối. Đúng ngay lần đầu +1 xu. QK.change(order, G, done). */
(function () {
  "use strict";
  const $ = QK.$, PRICE = [1, 1, 2, 2, 5], NOTES = [5, 10, 20, 50, 100];
  const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"], TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
  const word = n => n >= 100 ? "one hundred" : n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? "-" + ONES[n % 10] : "");
  const money = n => word(n) + (n === 1 ? " dollar" : " dollars");
  QK.change = (o, G, done) => {
    const g = Math.max(1, Math.min(5, QK.grade() | 0)), qty = o.items.reduce((s, it) => s + it.n, 0), bill = qty * PRICE[g - 1], pay = NOTES.find(x => x > bill) || bill + 5, change = pay - bill;
    const coins = pay <= 10 ? [1, 2, 5] : pay <= 20 ? [1, 2, 5, 10] : [2, 5, 10, 20];
    let sum = 0, miss = 0, fin = false; const frame = $("frame"), box = document.createElement("div"); box.id = "chg"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "Give change");
    box.innerHTML = '<div class="chg-in"><div class="chg-row"><span>Bill <b>$' + bill + '</b></span><span>Paid <b>$' + pay + '</b></span><span class="chg-need">Change <b id="chgNeed">$?</b></span></div>' +
      '<div class="chg-got" id="chgGot" aria-live="polite">$0</div><div class="chg-coins">' + coins.map(c => '<button type="button" class="chg-c" data-v="' + c + '" aria-label="' + word(c) + '">' + c + "</button>").join("") + "</div>" +
      '<div class="chg-acts"><button type="button" class="chg-clr" id="chgClr" aria-label="Clear"></button><button type="button" class="chg-ok" id="chgOk" aria-label="Give change"></button></div></div>';
    frame.appendChild(box); $("chgClr").innerHTML = QK.ic("undo"); $("chgOk").innerHTML = QK.ic("serve");
    const say = () => { const t = "That is " + money(bill) + ". Here is " + money(pay) + "."; QK.say(t); QK.speak(t); };
    const show = () => { $("chgGot").textContent = "$" + sum; };
    const hint = () => { $("chgNeed").textContent = "$" + change; };
    box.querySelectorAll(".chg-c").forEach(b => { b.onclick = () => { if (fin) return; sum += +b.dataset.v; QK.sfx.coin(); show(); b.classList.remove("tap"); void b.offsetWidth; b.classList.add("tap"); }; });
    $("chgClr").onclick = () => { if (fin) return; sum = 0; QK.sfx.pick(); show(); };
    $("chgOk").onclick = () => {
      if (fin || !sum) return;
      if (sum === change) { fin = true; hint(); box.classList.add("ok"); QK.sfx.ding(); const w = miss ? "Thank you!" : "Perfect change! Thank you!"; QK.say(w); QK.speak(w); if (!miss) { G.coins++; QK.addCoins(1); }
        setTimeout(() => { box.remove(); done(); }, 1500); }
      else { miss++; QK.sfx.oops(); box.classList.remove("shk"); void box.offsetWidth; box.classList.add("shk"); const w = sum > change ? "Too much! Try again." : "Count again."; sum = 0; show(); QK.say(w); QK.speak(w); if (miss >= 2) hint(); }
    };
    say(); QK.changeReplay = say;
  };
})();

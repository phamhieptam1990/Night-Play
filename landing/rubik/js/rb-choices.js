/* rb-choices.js - hàng hai nút dưới lời thoại của thẻ bài (Rubi hỏi: gợi ý? lùi lại?). Dùng chung cho rb-lesson-practice.js và rb-first-solve.js.
 * API: createChoices({sheet, act}) -> { show(nútĐặc, nútNhạt, asking), hide(), shown(), onPick(fn('1'|'2')) }. asking = đang hỏi (ẩn nút chính của thẻ). */
export function createChoices({ sheet, act }) {
  const box = document.createElement('div'); box.className = 'rb-pk-ch'; box.hidden = true;
  box.innerHTML = '<button type="button" class="rb-pk-c" data-c="1"></button><button type="button" class="rb-pk-c alt" data-c="2"></button>';
  sheet.peek.appendChild(box);
  function show(a, b, asking) {
    const [one, two] = box.children;
    box.hidden = !a && !b; one.hidden = !a; two.hidden = !b; box.classList.toggle('solo', !a && !!b); sheet.peek.classList.toggle('rb-two', !a && !!b);
    if (a) one.textContent = a; if (b) two.textContent = b;
    act.hidden = !box.hidden && !!asking; sheet.publish();
  }
  return { show, hide: () => show('', '', false), shown: () => !box.hidden,
    onPick: (fn) => box.addEventListener('click', (e) => { const b = e.target.closest('.rb-pk-c'); if (b) fn(b.dataset.c); }) };
}

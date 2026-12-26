/* Câu hỏi nhanh của một nhiệm vụ (th-play.js dùng). TH.ask(hộp, { type: "num"|"choice"|"tf", answer, options?, label? }, res(đúng)). */
(function () {
  var T = window.TH,
    h = T.h;
  T.ask = function (ask, a, res) {
    if (a.type === "num") {
      var inp = h("input", {
        class: "th-in",
        type: "text",
        inputmode: "text",
        autocomplete: "off",
        "aria-label": a.label || "Câu trả lời",
        placeholder: a.label || "Đáp án",
      });
      var go = h(
        "button",
        {
          class: "th-btn pri",
          type: "button",
          on: {
            click: function () {
              if (inp.value.trim()) res(String(inp.value).replace(/\s+/g, "").replace(",", ".") === String(a.answer).replace(",", "."));
            },
          },
        },
        "Kiểm tra",
      );
      inp.addEventListener("keydown", function (e) {
        if (e.key === "Enter") go.click();
      });
      ask.append(inp, go);
    } else
      (a.type === "tf" ? ["Đúng", "Sai"] : a.options).forEach(function (t, k) {
        ask.append(
          h(
            "button",
            {
              class: "thw-tab",
              type: "button",
              on: {
                click: function () {
                  res(a.type === "tf" ? (k === 0) === a.answer : k === a.answer);
                },
              },
            },
            t,
          ),
        );
      });
  };
})();

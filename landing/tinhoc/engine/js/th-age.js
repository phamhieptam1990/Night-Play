/* Hồ sơ độ tuổi của Tin học: html[data-th-profile] = kid | mid | teen. Nguồn chính là lớp đang mở (config.profile, build ghi sẵn vào <html> để không nháy);
   "th-age" (kid|mid|teen) chỉ để người lớn ép đổi tạm, thiếu hoặc "auto" thì theo lớp. Token CSS ở css/th-age-{kid,mid,teen}.css; component chỉ dùng token, không điều kiện theo lớp. */
(function () {
  var T = window.TH,
    root = document.documentElement,
    OK = { kid: 1, mid: 1, teen: 1 };
  function base() {
    return (T.cls && T.cls.profile) || root.getAttribute("data-th-base") || "teen";
  }
  function apply() {
    var o = T.store.get("th-age");
    root.setAttribute("data-th-profile", OK[o] ? o : base());
  }
  T.age = {
    get: function () {
      return root.getAttribute("data-th-profile");
    },
    /* v: "kid" | "mid" | "teen" | "auto" (theo lớp) */
    set: function (v) {
      if (OK[v]) T.store.set("th-age", v);
      else T.store.del("th-age");
      apply();
    },
  };
  root.setAttribute("data-th-base", base());
  apply();
})();

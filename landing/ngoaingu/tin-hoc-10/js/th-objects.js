/* Vật thể của phòng Lab (mỗi chủ đề một vật): icon Fluent Emoji 3D (MIT, img/fluent/, xem img/NOTICE.md) đặt trên bệ phát sáng theo màu linh vật.
   TH10.objects[kind]() → phần tử .ob. Khi có vật thể hero isometric riêng (assets/iso/*) thì đổi bảng IMG, cùng chữ ký. */
(function () {
  var T = window.TH10,
    h = T.h,
    IMG = {
      chip: "laptop_3d",
      router: "globe_with_meridians_3d",
      shield: "shield_3d",
      palette: "artist_palette_3d",
      terminal: "snake_3d",
      compass: "briefcase_3d",
    };
  T.objSrc = function (k) {
    return "/ngoaingu/tin-hoc-10/img/fluent/" + IMG[k] + ".png";
  };
  T.objects = {};
  Object.keys(IMG).forEach(function (k) {
    T.objects[k] = function () {
      return h(
        "span",
        { class: "ob ob-" + k, "aria-hidden": "true" },
        h("i", { class: "ob-base" }),
        h("img", { src: "/ngoaingu/tin-hoc-10/img/fluent/" + IMG[k] + ".png", alt: "", width: 256, height: 256, draggable: "false" }),
      );
    };
  });
})();

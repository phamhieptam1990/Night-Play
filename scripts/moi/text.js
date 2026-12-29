/* Chữ giao diện của /moi/ và /en/moi/ (viết riêng từng ngôn ngữ; nội dung từng mục nằm ở landing/moi/launches.json). */
"use strict";
module.exports = {
  vi: {
    lang: "vi", loc: "vi_VN", locAlt: "en_US", base: "/moi/", home: "/", other: "en",
    title: "Mới ra mắt trên Night Play: khám phá, học và game",
    desc: "Những gì vừa ra mắt trên Night Play: khám phá Vũ Trụ, Titanic, Rubik 3D, học ngoại ngữ, game ngắn và giao diện mới."
      + " Ảnh chụp thật, vào chơi trên trình duyệt.",
    h1: "Mới ra mắt trên Night Play", pickAria: "Chọn mục mới để xem",
    bento: "Vừa ra mắt", before: "Dòng thời gian", cont: "Nối tiếp các mục ở phía trên.", filterAria: "Lọc theo loại",
    cats: { all: "Tất cả", explore: "Khám phá", learn: "Học", game: "Game", skin: "Giao diện" },
    fresh: "Mới", np: "Night Pass", detail: "Xem chi tiết", all: "Xem tất cả mục mới", facts: "Có gì trong lần ra mắt này", more: "Mục liên quan", about: "Giới thiệu",
      seen: "Mới từ lần bạn ghé trước", pause: "Dừng clip", resume: "Chạy clip",
    freeNote: "Dùng miễn phí; Night Pass là gói tuỳ chọn, chỉ mở thêm giao diện.", pubAria: "Ngày ra mắt", tail: "Mới trên Night Play",
    alt: (n) => "Ảnh chụp màn hình " + n, crumbHome: "Trang chủ", crumbNew: "Mới"
  },
  en: {
    lang: "en", loc: "en_US", locAlt: "vi_VN", base: "/en/moi/", home: "/en/", other: "vi",
    title: "New on Night Play: things to explore, learn and play",
    desc: "What just arrived on Night Play: space, Titanic and a 3D puzzle cube to explore, language learning, short games and new looks. Real screenshots, play online.",
    h1: "New on Night Play", pickAria: "Choose a new release to preview",
    bento: "Just released", before: "Timeline", cont: "Continues from the releases above.", filterAria: "Filter by kind",
    cats: { all: "All", explore: "Explore", learn: "Learn", game: "Games", skin: "Looks" },
    fresh: "New", np: "Night Pass", detail: "Read more", all: "See all releases", facts: "What is in this release", more: "Related releases", about: "About this release",
      seen: "New since your last visit", pause: "Pause clip", resume: "Play clip",
    freeNote: "Free to use; Night Pass is an optional pass that only adds extra looks.", pubAria: "Release date", tail: "New on Night Play",
    alt: (n) => "Screenshot of " + n, crumbHome: "Home", crumbNew: "New"
  }
};

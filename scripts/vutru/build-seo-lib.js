/* Tiện ích dùng chung của bộ sinh trang SEO Khám Phá Vũ Trụ: định dạng số, thoát HTML, bản đồ SVG Việt Nam (Hoàng Sa/Trường Sa). */
"use strict";
const SITE = "https://nightplay.vn";
const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const num = (v, lang, d) => {
  if (v == null) return "";
  const o = { maximumFractionDigits: d == null ? (Math.abs(v) >= 100 ? 0 : 1) : d };
  return new Intl.NumberFormat(lang === "vi" ? "vi-VN" : "en-US", o).format(v);
};
/* Chuỗi nguồn dữ liệu dùng trong chân trang các trang tĩnh */
const L = {
  vi: {
    home: "Khám Phá Vũ Trụ", brand: "Khám Phá Vũ Trụ", cta: "Khám phá 3D", ctaSub: "Bay tới đây trong không gian 3D, miễn phí, không cần cài đặt.",
    all: "Tất cả thiên thể", allC: "Tất cả quốc gia", facts: "Sự thật thú vị", missions: "Sứ mệnh đã ghé thăm", atmo: "Khí quyển", sky: "Bầu trời",
    data: "Số liệu", sources: "Nguồn", dist: "Khoảng cách tới Mặt Trời", distP: "Khoảng cách tới ", dia: "Đường kính", mass: "Khối lượng", g: "Trọng lực bề mặt",
    day: "Độ dài ngày", year: "Độ dài năm", temp: "Nhiệt độ trung bình", tmin: "Thấp nhất", tmax: "Cao nhất", moons: "Số vệ tinh", none: "không có",
    kind: "Loại", related: "Thiên thể liên quan", cap: "Thủ đô", cont: "Châu lục", pop: "Dân số", area: "Diện tích", dens: "Mật độ dân số", langs: "Ngôn ngữ",
    cur: "Tiền tệ", tz: "Múi giờ", call: "Mã gọi", tld: "Tên miền", gdp: "GDP bình quân đầu người", cities: "Thành phố lớn", official: "Tên chính thức", territory: "Vùng lãnh thổ",
    map: "Bản đồ", jump: "Thế giới", hello: "Lời chào", cap2: "Chạm Khám phá 3D để xoay địa cầu, đặt chân xuống phố bằng ảnh 360° và nghe lời kể.",
    cs: ["Châu Á", "Châu Âu", "Châu Phi", "Bắc Mỹ", "Nam Mỹ", "Châu Đại Dương"], units: { km: "km", d: "ngày", h: "giờ", m: "m/s²", e: "lần Trái Đất", km2: "km²", pk: "người/km²" },
    updated: "Cập nhật", breadcrumbHome: "Night Play", mapNote: "Bản đồ Việt Nam gồm quần đảo Hoàng Sa và quần đảo Trường Sa (thuộc Việt Nam) trên Biển Đông.",
    attrC: "Văn bản tóm tắt: Wikipedia (CC BY-SA 4.0). Số liệu: Wikidata (CC0), Natural Earth (phạm vi công cộng).", attrB: "Số liệu: NASA Planetary Fact Sheet, NASA Science, NASA/JPL (phạm vi công cộng).",
    en: "English", lang: "vi", wiki: "Xem bài gốc trên Wikipedia", planetBy: "Dữ liệu tới năm", est: "(ước tính)", year2: "năm",
  },
  en: {
    home: "Explore the Universe", brand: "Explore the Universe", cta: "Explore in 3D", ctaSub: "Fly here in 3D space, free, nothing to install.",
    all: "All celestial bodies", allC: "All countries", facts: "Fun facts", missions: "Missions that visited", atmo: "Atmosphere", sky: "The sky",
    data: "Key figures", sources: "Sources", dist: "Distance from the Sun", distP: "Distance from ", dia: "Diameter", mass: "Mass", g: "Surface gravity",
    day: "Length of a day", year: "Length of a year", temp: "Mean temperature", tmin: "Lowest", tmax: "Highest", moons: "Moons", none: "none",
    kind: "Type", related: "Related bodies", cap: "Capital", cont: "Continent", pop: "Population", area: "Area", dens: "Population density", langs: "Languages",
    cur: "Currency", tz: "Time zone", call: "Calling code", tld: "Domain", gdp: "GDP per capita", cities: "Major cities", official: "Official name", territory: "Territory",
    map: "Map", jump: "World", hello: "Greeting", cap2: "Tap Explore in 3D to spin the globe, step into the street with 360 photos and hear the story.",
    cs: ["Asia", "Europe", "Africa", "North America", "South America", "Oceania"], units: { km: "km", d: "days", h: "hours", m: "m/s²", e: "Earths", km2: "km²", pk: "people/km²" },
    updated: "Updated", breadcrumbHome: "Night Play", mapNote: "Map of Viet Nam including the Hoang Sa (Paracel) and Truong Sa (Spratly) archipelagos, which belong to Viet Nam, in the East Sea.",
    attrC: "Summary text: Wikipedia (CC BY-SA 4.0). Figures: Wikidata (CC0), Natural Earth (public domain).", attrB: "Figures: NASA Planetary Fact Sheet, NASA Science, NASA/JPL (public domain).",
    en: "Tiếng Việt", lang: "en", wiki: "Read the original on Wikipedia", planetBy: "Data as of", est: "(estimate)", year2: "",
  },
};
const CONT = ["AS", "EU", "AF", "NA", "SA", "OC"];

/* Giải mã topojson (cung toạ độ tuyệt đối) -> vòng [lon,lat] của một đối tượng */
function rings(topo, geom) {
  const arc = (i) => (i >= 0 ? topo.arcs[i] : topo.arcs[~i].slice().reverse());
  const ringOf = (idx) => idx.flatMap((i, k) => (k ? arc(i).slice(1) : arc(i)));
  const polys = geom.type === "Polygon" ? [geom.arcs] : geom.arcs;
  return polys.map((p) => p.map(ringOf));
}
function vnMap(lang, vn, isl) {
  const B = [102, 6, 124, 24], sx = 36, sy = 36;
  const px = (lo) => ((lo - B[0]) * sx).toFixed(1), py = (la) => ((B[3] - la) * sy).toFixed(1);
  const path = (rs) => rs.map((r) => "M" + r.map((p) => px(p[0]) + " " + py(p[1])).join("L") + "Z").join("");
  const t = vn.topo, o = t.objects.c, gs = o.geometries;
  let me = "", other = "";
  for (const g of gs) {
    const d = rings(t, g).map(path).join("");
    if (g.id === "VNM") me = d; else other += d;
  }
  let islD = "", lab = "";
  for (const it of isl.islands) {
    islD += it.polys.map((p) => path(p)).join("");
    const cx = px(it.center[0]), cy = py(it.center[1]);
    islD += `M${cx} ${cy}m-5 0a5 5 0 1 0 10 0a5 5 0 1 0-10 0`;
    lab += `<text x="${(+cx + 9).toFixed(1)}" y="${(+cy + 4).toFixed(1)}">${esc(it.label[lang])}</text>`;
  }
  const sea = isl.sea;
  lab += `<text class="sea" x="${px(sea.ll[0])}" y="${py(sea.ll[1] + 3)}" text-anchor="middle">${esc(sea[lang])}</text>`;
  const w = (B[2] - B[0]) * sx, h = (B[3] - B[1]) * sy;
  return `<svg class="seo-map" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(L[lang].mapNote)}"><rect width="${w}" height="${h}" class="sea-bg"/><path d="${other}" class="land-o"/><path d="${me}" class="land-vn"/><path d="${islD}" class="land-vn isl"/>${lab}</svg>`;
}
module.exports = { SITE, esc, num, L, CONT, vnMap };

#!/usr/bin/env node
/* Ảnh chia sẻ kiểu poster cho: Game (og-game[-en]), Ngoại Ngữ (ngoaingu/assets/og/og-vi|en), trang /tt/ (tt/og.png), ảnh chung (og.png).
   Học Vui: og-hocvui-rich.js. TỆP SINH TỰ ĐỘNG. Chạy: NODE_PATH=<thư mục chứa puppeteer-core> node scripts/social/og-posters.js */
"use strict";
const path = require("path"), { poster, shoot, svg, tile, root } = require("./og-poster.js");
const IMG = path.join(root, "landing", "lp", "img"), NG = path.join(root, "landing", "ngoaingu", "assets", "og");
const SKY_ORANGE = "radial-gradient(520px 380px at 76% 60%,rgba(255,236,150,.5),transparent 70%),linear-gradient(180deg,#FF8A3D,#F2603A 55%,#B8381E)";
const SKY_TEAL = "radial-gradient(560px 420px at 76% 52%,rgba(120,255,255,.40),transparent 70%),linear-gradient(180deg,#073B66,#0B7FA8 60%,#38C6D9)";
const SKY_BLUE = "radial-gradient(520px 380px at 72% 62%,rgba(255,236,150,.5),transparent 70%),linear-gradient(180deg,#1B4FD0,#2A74F0 55%,#74B8FF)";
const cards2 = (a, b) => `<div class="card" style="left:790px;top:96px"><i style="background:#FFD9B0">${a[0]}</i><span><b>${a[1]}</b><small>${a[2]}</small></span></div>
<div class="card" style="left:820px;top:236px"><i style="background:#C9E6FF">${b[0]}</i><span><b>${b[1]}</b><small>${b[2]}</small></span></div>`;
const emo = (arr) => arr.map((e, i) => tile(680 + i * 100, 430 + (i % 2) * 40, ["#FFF","#FFF","#FFF"][0], 50, [-8, 6, -4, 8, -6][i % 5], e).replace("width:104px", "")).join("");
const game = (l) => { const en = l === "en"; return poster({ bg: SKY_ORANGE, ink: "#8A2A10", pillBg: "linear-gradient(180deg,#FFB347,#F27A1A)", size: 86,
  pill: en ? "PLAY HUB · GAMES ⭐" : "PLAY HUB · GAME ⭐", a: en ? "Quick games," : "Game ngắn,", b: en ? "no ads" : "không quảng cáo",
  desc: en ? "Play right in your browser. <em>No install</em>, <em>no account</em>." : "Chơi ngay trên trình duyệt, <em>không cần cài</em>, <em>không cần tài khoản</em>.",
  url: en ? "nightplay.vn/en" : "nightplay.vn/play",
  body: cards2(["🎈", "Pop Play", en ? "For kids" : "Cho bé"], ["🌙", "Night Play", en ? "For grown-ups" : "Cho người lớn"]) + emo(["🐦", "🐊", "🔤", "⏰", "🛒"]) }); };
const ngoaingu = (l) => { const en = l === "en"; return poster({ bg: SKY_TEAL, ink: "#06304F", pillBg: "linear-gradient(180deg,#2DD4BF,#0E9AA7)", size: en ? 76 : 100,
  pill: en ? "FUN LANGUAGES ⭐" : "HỌC VUI NGOẠI NGỮ ⭐", a: en ? "Speak English," : "Nói tiếng Anh,", b: en ? "Japanese, Korean" : "Nhật, Hàn",
  desc: en ? "Pick a situation, talk or type, get a score and a more <em>natural</em> way to say it. <em>Free</em>." : "Chọn một tình huống, nói hoặc gõ, nhận điểm và cách nói <em>tự nhiên</em> hơn. <em>Miễn phí</em>.",
  url: en ? "nightplay.vn/en/ngoaingu" : "nightplay.vn/ngoaingu",
  css: ".ring{position:absolute;left:700px;top:70px;width:440px;height:440px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.30),rgba(255,255,255,.06) 65%,transparent 70%);border:5px solid rgba(255,255,255,.55)}",
  body: `<div class="ring"></div><img class="m" style="left:712px;top:84px;width:420px" src="${svg("landing/ngoaingu/assets/rp/ask-way.svg")}">` +
    tile(650, 440, "linear-gradient(145deg,#7EE0FF,#1E9AE0)", 56, -10, "A") + tile(1078, 215, "linear-gradient(145deg,#FF9AB8,#E8466F)", 56, 9, "あ") + tile(1020, 440, "linear-gradient(145deg,#FFD36A,#FF9A2A)", 56, -7, "한") }); };
const MAS = { g: "shared/art/mascot-n3-ban-bi-khe-hep.svg", b: "shared/art/learn/math/math_head.svg", l: "landing/ngoaingu/assets/mascot.svg" };   // linh vật SVG của site làm icon thẻ
const ico = (k) => `<img src="${svg(MAS[k])}" width="70" height="70" style="object-fit:contain">`;
const hub = (l, avatar) => { const en = l === "en";
  const rows = en ? [["g", "#FFE2B8", "Quick games", "No ads"], ["b", "#D6F3DF", "Fun Learning 1–5", "Maths · Vietnamese · English"], ["l", "#D2F1F8", "Languages", "English · Japanese · Korean"]]
    : [["g", "#FFE2B8", "Game ngắn", "Không quảng cáo"], ["b", "#D6F3DF", "Học Vui lớp 1–5", "Toán · Tiếng Việt · Anh"], ["l", "#D2F1F8", "Ngoại ngữ", "Anh · Nhật · Hàn"]];
  return poster({ bg: SKY_BLUE, ink: "#14339A", pillBg: "linear-gradient(180deg,#34D399,#0F9F7A)", size: 100,
    pill: en ? "GAMES · LEARNING · LANGUAGES" : "GAME · HỌC VUI · NGOẠI NGỮ", a: "Play Hub", b: avatar ? (en ? "play is learning" : "chơi là học") : (en ? "play & learn" : "chơi và học"),
    desc: en ? "Quick games, learning for grades&nbsp;1&#8288;–&#8288;5 and language practice. <em>No ads</em>." : "Game ngắn, Học Vui lớp&nbsp;1&#8288;–&#8288;5, luyện ngoại ngữ. <em>Không quảng cáo</em>.", url: "nightplay.vn" + (en ? "/en" : ""),
    body: (avatar ? `<img class="m" style="left:1040px;top:16px;width:104px;border-radius:50%" src="data:image/png;base64,${require("fs").readFileSync(path.join(root, "landing/tt/avatar.png")).toString("base64")}">` : "") +
      rows.map((r, i) => `<div class="card" style="left:670px;top:${158 + i * 140}px;width:470px"><i style="background:${r[1]}">${ico(r[0])}</i><span><b>${r[2]}</b><small>${r[3]}</small></span></div>`).join("") }); };
const hocvui = (l) => { const en = l === "en"; const a = (f) => svg("shared/art/learn/" + f);
  return poster({ bg: SKY_BLUE, ink: "#14339A", pillBg: "linear-gradient(180deg,#34D399,#0F9F7A)", size: 112,
    pill: en ? "FUN LEARNING · GRADES 1–5 ⭐" : "HỌC VUI · LỚP 1–5 ⭐", a: en ? "Learn by" : "Học qua", b: en ? "playing" : "trò chơi",
    desc: en ? "Maths, Vietnamese and English for primary school, with a progress page for <em>parents</em>." : "Toán, Tiếng Việt, Tiếng Anh theo chương trình <em>GDPT 2018</em>, có trang theo dõi cho <em>phụ huynh</em>.",
    url: en ? "nightplay.vn/en/hoc" : "nightplay.vn/hoc",
    css: ".planet{position:absolute;left:1066px;top:30px;width:96px;height:96px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#8FD8FF,#2D78D8 60%,#1A4FA8)}.ring{position:absolute;left:1038px;top:60px;width:152px;height:36px;border-radius:50%;border:5px solid rgba(190,230,255,.8);transform:rotate(-14deg)}.island{position:absolute;left:690px;top:452px;width:470px;height:210px}.rock{position:absolute;left:0;top:34px;width:470px;height:130px;border-radius:50% 50% 46% 46% / 36% 36% 64% 64%;background:linear-gradient(180deg,#8A6A52,#5B4234 70%,#3F2C22)}.grass{position:absolute;left:-6px;top:0;width:482px;height:84px;border-radius:50%;background:linear-gradient(180deg,#8CE35A,#3DAA3A);box-shadow:0 8px 0 #2E8B34}.book{position:absolute;left:120px;top:6px;width:230px;height:40px;border-radius:50%;background:radial-gradient(#FFF9DC,#FFE79A);box-shadow:0 0 44px 12px rgba(255,236,140,.7)}.m0{left:690px;top:182px;width:270px}.m1{left:930px;top:218px;width:230px}.m2{left:812px;top:296px;width:250px}",
    body: '<div class="planet"></div><div class="ring"></div>' + tile(680, 70, "linear-gradient(145deg,#6FC6FF,#2D86F0)", 27, -12, "1+2<br>=3") + tile(900, 48, "linear-gradient(145deg,#D9A3FF,#8E4FE0)", 46, 9, "Aa") + tile(1070, 210, "linear-gradient(145deg,#FFD36A,#FF9A2A)", 52, 12, "📖") +
      '<div class="island"><div class="rock"></div><div class="grass"></div><div class="book"></div></div>' +
      `<img class="m m0" src="${a("math/math_head.svg")}"><img class="m m1" src="${a("english/english_head.svg")}"><img class="m m2" src="${a("vietnamese/vietnamese_head.svg")}">` }); };
const jobs = [
  { html: hocvui("vi"), out: path.join(IMG, "og-hocvui.png") }, { html: hocvui("en"), out: path.join(IMG, "og-hocvui-en.png") },
  { html: game("vi"), out: path.join(IMG, "og-game.png") }, { html: game("en"), out: path.join(IMG, "og-game-en.png") },
  { html: ngoaingu("vi"), out: path.join(NG, "og-vi.png") }, { html: ngoaingu("en"), out: path.join(NG, "og-en.png") },
  { html: hub("vi", true), out: path.join(root, "landing", "tt", "og.png") },
  { html: hub("vi", false), out: path.join(IMG, "og.png") }, { html: hub("en", false), out: path.join(IMG, "og-en.png") },
];
shoot(jobs);

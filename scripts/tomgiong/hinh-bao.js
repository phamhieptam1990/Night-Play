/* Bao nylon bơm căng: thân mềm hơi phồng, góc đáy bo buộc thun, miệng xoắn gập xuống quấn dây thun, hai lớp. */
"use strict";
const THAN = "M196 128C160 140 108 168 92 232C76 296 58 394 66 458C70 492 96 512 132 508C172 520 270 522 312 508C350 512 372 490 374 456C382 392 362 294 346 232C330 170 278 140 244 128Z";
const NGOAI = "M190 120C150 132 96 162 79 230C62 296 44 396 53 462C57 504 90 524 134 520C176 533 268 535 314 520C356 523 386 500 388 458C396 392 376 292 358 228C342 162 290 132 250 120";
const CO = "M196 128C206 112 208 96 204 82C210 56 236 40 266 48C296 56 312 82 304 118L280 112C284 90 274 74 258 72C244 70 236 80 236 92C236 106 238 118 244 128Z";
/* mieng(): miệng xoắn, gập xuống, quấn thun */
function mieng() {
  return '<path class="co" d="' + CO + '"/><path class="nep" d="M207 120q14-8 34-4M205 104q16-8 32-2M206 88q14-6 30 2M216 68q16 4 22 16M242 50q4 12 14 22M278 56q-8 10-8 20M300 82q-12 2-20 12"/>' +
    '<g class="thun"><path d="M197 112q22 9 46-1M198 103q22 9 44-1M200 120q22 9 44 0"/><path d="M278 98q14 8 30 2"/></g>';
}
const goc = (x, y, q) => '<g transform="translate(' + x + " " + y + ") rotate(" + q + ')"><path class="tai" d="M-4-10C10-8 20-16 32-13C28-3 30 6 34 14C22 14 10 9-4 12Z"/><g class="thun"><path d="M4-10q-5 11 0 22M11-10q-5 11 0 21"/></g></g>';
const bong = '<g class="bong-nylon"><path d="M112 220C96 270 86 340 88 400"/><path d="M130 192q-10 12-16 28"/><path d="M336 290c8 46 12 92 10 130"/></g>' +
  '<g class="nep"><path d="M188 134q-30 26-44 60M208 136q-12 34-10 62M252 136q28 24 44 58M232 136q10 28 8 52M96 476q22-14 48-14M346 474q-24-18-52-12M150 508q14-16 40-20"/></g>';
const vo = () => '<g class="vo"><path class="mang" d="' + THAN + '"/><path class="lop2" d="' + NGOAI + '"/>' + bong + goc(82, 490, 148) + goc(358, 488, 32) + mieng() + "</g>";
module.exports = { THAN, vo };

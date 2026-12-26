// Xem nhanh: OUT=<thư mục> node dai-duong-fb-peek.js <id> [w] [h]  -> 4 khung ghép thành peek-<id>.jpg
require('./trailer/peek.js').peek(require('./dai-duong-fb/scenes.js'), require('./dai-duong-fb/site.js'), process.argv[2], +process.argv[3] || 1080, +process.argv[4] || 1920, process.env.OUT, 1);

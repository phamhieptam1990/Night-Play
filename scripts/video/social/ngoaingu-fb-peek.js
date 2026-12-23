// Xem nhanh: OUT=<thư mục> node ngoaingu-fb-peek.js <id> [w] [h]  -> 4 khung ghép thành peek-<id>.jpg
require('./trailer/peek.js').peek(require('./ngoaingu-fb/scenes.js'), require('./ngoaingu-fb/site.js'), process.argv[2], +process.argv[3] || 1080, +process.argv[4] || 1920, process.env.OUT, 1);

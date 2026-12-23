// Xem nhanh: OUT=<thư mục> node titanic-fb-peek.js <id> [w] [h]  -> 4 khung ghép thành peek-<id>.jpg
require('./trailer/peek.js').peek(require('./titanic-fb/scenes.js'), require('./titanic-fb/site.js'), process.argv[2], +process.argv[3] || 1080, +process.argv[4] || 1920, process.env.OUT, 1);

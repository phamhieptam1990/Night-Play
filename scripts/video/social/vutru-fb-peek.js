// Xem nhanh: OUT=<thư mục> node vutru-fb-peek.js <id> [w] [h]  -> 4 khung (u=0,.33,.66,1) ghép thành peek-<id>.jpg
require('./trailer/peek.js').peek(require('./vutru-fb/scenes.js'), require('./vutru-fb/site.js'), process.argv[2], +process.argv[3] || 1080, +process.argv[4] || 1920, process.env.OUT, 1);

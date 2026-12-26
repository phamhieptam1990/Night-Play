// Danh sách tài nguyên môi trường (đáy biển) cho build-env.js. kind: model = bản quét Sketchfab (uid), texture = Poly Haven CC0 (id).
// hi/lo: số tam giác hai mức chi tiết; tex: cạnh ảnh webp;
// crop: bỏ tam giác nằm thấp hơn y hoặc xa trục hơn r (tỉ lệ theo hộp bao): đế trưng bày, nền cát vuông của bản quét.
module.exports = {
  models: [
    { id: 'canh-hai-ly', uid: 'ede640745c16457a9345ef1fa9e8d4d4', hi: 7000, lo: 850, tex: 512 },   // san hô cành
    { id: 'sung-huou', uid: 'ce0fdf05ab8c4a0e94015cf3798cbc45', hi: 7000, lo: 850, tex: 1024 },     // Acropora palmata
    { id: 'khoi-sao', uid: 'c0cd7232d2d94ffe994fdc2850625fc2', hi: 5000, lo: 600, tex: 1024 },       // Orbicella annularis
    { id: 'khoi-nao', uid: '43e3045b0b1b4b7f9a35a1584676ee0c', hi: 3500, lo: 420, tex: 512 },        // san hô não
    { id: 'la', uid: 'bb8f65f9b13d4070b173f813b7dbe6bc', hi: 6000, lo: 650, tex: 1024 },            // Agaricia tenuifolia
    { id: 'porites', crop: { r: 0.4, y: 0.16 }, uid: '37d6b19672ee4c1680bb6f373783a1f3', hi: 8000, lo: 700, tex: 1024 },       // cụm Porites
    { id: 'ban', crop: { y: 0.3 }, uid: '5e8f3939400d4753bcb8e4a43819473c', hi: 6000, lo: 750, tex: 512 },            // san hô bàn (Smithsonian CC0)
    { id: 'quat', uid: 'ee315b6063f8472ea4788a75098a2cb5', hi: 2300, lo: 2300, tex: 512 },           // san hô quạt
  ],
  textures: [
    { id: 'cat', ph: 'coast_sand_01', size: 1024 },
    { id: 'da-ran', ph: 'coral_ground_02', size: 1024 },
    { id: 'da-vach', ph: 'rock_face', size: 1024 }
  ]
};

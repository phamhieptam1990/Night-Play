// Ảnh thật cho loài chưa có mô hình 3D (Wikimedia Commons; chỉ CC0/CC BY/CC BY-SA/phạm vi công cộng). Đã thu nhỏ + đổi sang webp.
// cover: true = phủ kín màn; false = giữ trọn con vật trên nền mờ.
const C = 'https://commons.wikimedia.org/wiki/File:';
const ph = (file, title, author, license, cover, note) => ({
  src: `img/cine/${file}.webp`, title, author, license, cover, note, sourceUrl: C + encodeURIComponent(title.replace(/ /g, '_'))
});
export const PHOTOS = {
  'ca-mat-thung': [
    ph('ca-mat-thung', 'Barreleye-fish GoK.jpg',
      'NOAA (Gulf of Alaska expedition)', 'Public domain', false, { vi: 'Mẫu vật cá mắt thùng thu ngoài vịnh Alaska.', en: 'A barreleye specimen collected in the Gulf of Alaska.' }),
  ],
  'tom-mu-thuy-nhiet': [
    ph('tom-thuy-nhiet-1', 'Crevettes rencontrées sur le site hydrothermal Rainbow (Ifremer 00569-68076 - 25257).jpg',
      'Ifremer', 'CC BY 4.0', true, { vi: 'Tôm trên ống khói thuỷ nhiệt Rainbow, giữa Đại Tây Dương.', en: 'Shrimp on a chimney at the Rainbow vent site, Mid-Atlantic.' }),
    ph('tom-thuy-nhiet-2', 'Profusion de crevettes (Rimicaris exoculata) sur une cheminée hydrothermale (Ifremer 00405-51618 - 33409).jpg',
      'Ifremer', 'CC BY 4.0', true),
  ],
  'amphipod-hirondellea': [
    ph('amphipod', 'Hirondellea gigas.jpg',
      'Daiju Azuma', 'CC BY-SA 2.5', false, { vi: 'Chụp tại thuỷ cung Enoshima, Nhật Bản.', en: 'Photographed at Enoshima Aquarium, Japan.' }),
  ],
  'tao-be-khong-lo': [
    ph('tao-be-1', 'Macrocystis pyrifera kelp forest Cojo Anchorage.jpg',
      'Robert Schwemmer, NOAA', 'Public domain', true),
    ph('tao-be-2', 'Bosque de macroalgas gigantes (Macrocystis pyrifera).jpg',
      'BravoGonzalo', 'CC BY-SA 4.0', true),
  ],
};

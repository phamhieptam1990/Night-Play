// Ảnh chọn tay (đã tự nhìn, đúng loài hoặc ghi rõ loài gần). Chuỗi = tên tệp Wikimedia Commons; đối tượng = ảnh iNaturalist (giấy phép mở);
// { file, note } = ảnh Commons kèm chú thích "loài gần". Loài không có ở đây thì lấy ảnh đại diện bài Wikipedia theo tên khoa học.
const inat = (photo, obs, author, license) => ({ url: `https://inaturalist-open-data.s3.amazonaws.com/photos/${photo}/large.jpeg`,
  title: 'iNaturalist photo ' + photo, author, license, sourceUrl: 'https://www.inaturalist.org/photos/' + obs });
module.exports = {
  'giun-que': inat(178215006, 178215006, 'Ong Jyh Seng', 'CC BY-SA 4.0'),
  proasellus: inat(402897624, 402897624, 'Valentin Moser', 'CC BY 4.0'),
  niphargus: { file: 'Niphargus 3.jpg', note: { vi: 'Ảnh một loài cùng chi Niphargus', en: 'A photo of another species of the genus Niphargus' } },
  'lung-lon': 'Arctonyx-collaris-hog-badger-2.jpg',
  'doi-canh-dai': 'Miniopterus schreibersii.jpg',
  // bài Wikipedia lấy dạng sống trên mặt đất (có mắt): chọn đúng dạng mù trong hang
  'ca-mu-mexico': 'Astyanax mexikanus blind.jpg',
  olm: 'Olm (Proteus anguinus) in Moulis, Ariege (Laboratoire souterraine, CNRS) (33755905584).jpg'
};

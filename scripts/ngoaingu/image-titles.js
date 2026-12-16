// Ánh xạ từ -> tiêu đề bài Wikipedia tiếng Anh (mặc định: chính từ, viết hoa chữ đầu). Dùng cho build-images.js.
// T: tiêu đề thay thế (chuỗi, hoặc mảng thử lần lượt). SKIP: từ bỏ hẳn. BADFILE: tệp ảnh đã loại (tên tệp Commons, không "File:").
const T = {
  mouse: 'House mouse', bear: 'Brown bear', bee: 'Western honey bee', hen: 'Chicken', hippo: 'Hippopotamus', ladybug: 'Coccinellidae',
  egg: 'Chicken egg', water: 'Drinking water', corn: 'Maize', pepper: 'Bell pepper', noodles: 'Noodle', cookie: 'Biscuit',
  plate: 'Plate (dishware)', bowl: 'Bowl (vessel)', cup: 'Cup (drinkware)', glass: 'Drinking glass', pan: 'Frying pan', pot: 'Stock pot',
  fridge: 'Refrigerator', eye: 'Human eye', stomach: 'Human stomach', leg: 'Human leg', skin: 'Human skin', lamp: 'Electric light',
  key: 'Key (lock)', sofa: 'Couch', shelf: 'Shelf (storage)', table: 'Table (furniture)', luggage: 'Baggage', subway: 'Rapid transit',
  shop: 'Retail', market: 'Marketplace', shoes: 'Shoe', bag: 'Handbag', money: 'Banknote', pants: 'Trousers', socks: 'Sock', gloves: 'Glove',
  belt: 'Belt (clothing)', tie: 'Necktie', sandals: 'Sandal', boots: 'Boot', ring: 'Ring (jewellery)', medicine: 'Medication',
  computer: 'Desktop computer', phone: 'Telephone', screen: 'Computer monitor', keyboard: 'Computer keyboard',
  printer: 'Printer (computing)', battery: 'Battery (electricity)', stone: 'Rock (geology)', wave: 'Wind wave', sunflower: 'Common sunflower',
  doctor: 'Physician', nurse: 'Nursing', pilot: 'Aircraft pilot', police: 'Police officer', football: 'Football (ball)', basketball: 'Basketball (ball)',
  puzzle: 'Jigsaw puzzle', station: 'Train station', church: 'Church (building)', aquarium: 'Public aquarium', crown: 'Crown (headgear)',
  nail: 'Nail (fastener)', needle: 'Sewing needle', lightbulb: 'Incandescent light bulb', 'teddy bear': 'Teddy bear', orange: 'Orange (fruit)',
  jam: 'Fruit preserves',
};
const SKIP = new Set([]);
const BADFILE = new Set([]);
const title = w => { const t = T[w]; return Array.isArray(t) ? t : [t || (w.charAt(0).toUpperCase() + w.slice(1))]; };
module.exports = { title, SKIP, BADFILE, T };

// Góc nhìn từ RMS Carpathia (W6): 4 góc đặt theo toạ độ cục bộ của tàu (mũi +x, mạn phải +z, y từ đáy giả định). 'far' = Carpathia ở xa Titanic (lúc nhận tin và lao tới, Titanic ẩn khỏi cảnh
// vì hai tàu cách ~58 hải lý, không đúng tỉ lệ); 'near' = dùng vị trí thật trong cảnh bình minh. Giờ theo biên bản điều tra (US-INQ: Cottam, Rostron), tàu Carpathia lệch vài phút so với Titanic.
export const POV_POS = { x: -2300, z: 1800 };                                       // chỗ đặt Carpathia ở chế độ 'far' (cạnh vòm trời, quay mũi về +x)
export const POV = {
  wireless: { cam: [-14, 27, 24], at: [24, 19.5, 0], far: true },               // phòng vô tuyến ở nhà boong thuyền cạnh ống khói: ~00:20 Cottam nhận CQD
  bridge: { cam: [41.6, 25.4, 4.8], at: [150, 12, 4.8], far: true },                  // cánh cầu bên phải nhìn ra mũi: lao tới
  arrive: { cam: [41.6, 25.4, 3], at: [90, 4, 130], far: false },                // rạng sáng: nhìn ra mạn phải nơi xuồng tới
  deck: { cam: [34, 17.6, 9.2], at: [-34, 3.5, 24], far: false }                       // boong dạo mạn phải nhìn xuống xuồng cập mạn, thang dây
};
export const povKind = (id, T) => (POV[id].far && T < 1640 ? 'far' : 'near');

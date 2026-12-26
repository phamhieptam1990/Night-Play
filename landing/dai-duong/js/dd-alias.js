// Bảng bí danh: loài trong species.json (id hoặc tên khoa học) → mô hình trong models.json và tiếng trong sounds.json.
// Khớp bằng tên khoa học trước (ổn định hơn id). Loài không khớp = null → engine dùng mô hình low-poly.
// Cố ý KHÔNG có: mực khổng lồ (muc-khong-lo.glb kiểu giả tưởng), hai-quy.glb (khối rạn, làm cảnh), tom-go/ran-san-ho (âm nền).
const RULES = [
  { model: 'ca-he', sci: /Amphiprion|Premnas/, id: /^ca-he(-|$)/ },
  { model: 'ca-den-long', sci: /Melanocetus|Himantolophus|Ceratias|Linophryne|Cryptopsaras|Oneirodes|Lophius/, id: /mat-quy|long-den|den-long|ca-cau/ },
  { model: 'ca-duoi-manta', sci: /Mobula|Manta/, id: /manta/ },
  { model: 'ca-heo-mui-chai', sound: 'ca-heo-mui-chai', sci: /Tursiops/, id: /ca-heo-mui-chai/ },
  { model: 'ca-heo-mui-chai', sci: /Sousa/, id: /^ca-heo-trang$/ },   // họ gần, tô trắng hồng; không mượn tiếng
  { model: 'ca-map-ran', sci: /Carcharhinus (melanopterus|amblyrhynchos|perezi)|Triaenodon/, id: /map-ran/ },
  { model: 'ca-map-trang', sci: /Carcharodon/, id: /map-trang/ },
  { model: 'ca-voi-lung-gu', sound: 'ca-voi-lung-gu', sci: /Megaptera/, id: /lung-gu/ },
  { model: 'ca-voi-nha-tang', sound: 'ca-nha-tang', sci: /Physeter/, id: /nha-tang/ },
  { model: 'ca-voi-xanh', sound: 'ca-voi-xanh', sci: /Balaenoptera musculus/, id: /voi-xanh/ },
  { model: 'chim-canh-cut', sci: /Spheniscidae|Aptenodytes|Pygoscelis|Eudyptes|Spheniscus|Megadyptes/, id: /canh-cut/ },
  { sound: 'chim-canh-cut-nho', sci: /Eudyptula/, id: /canh-cut-nho/, model: 'chim-canh-cut' },
  { model: 'rua-bien-xanh', sci: /Chelonia/, id: /rua-bien-xanh|rua-xanh/ },
  { model: 'sua', sci: /Aurelia|Chrysaora|Cyanea|Pelagia|Atolla|Periphylla|Scyphozoa/, id: /^sua(-|$)/ },
  { model: 'bach-tuoc-dumbo', sci: /Grimpoteuthis|Cirroteuthis|Opisthoteuthis/, id: /dumbo/ },
  { model: 'hai-cau', sci: /Pagophilus|Phoca groenlandica/, id: /hai-cau-non|greenland/ },
  { sound: 'hai-cau-thuong', sci: /Phoca vitulina/, id: /hai-cau-thuong/ }
];
export const aliasOf = (sp) => {
  const sci = sp.sci || '';
  const r = RULES.find((x) => x.sci.test(sci)) || RULES.find((x) => x.id.test(sp.id));
  // species.model (do dữ liệu chỉ định, tên glb có hoặc không có .glb) được ưu tiên; bảng trên chỉ là dự phòng
  const own = typeof sp.model === 'string' && sp.model ? sp.model.replace(/^.*\//, '').replace(/(-dung)?\.glb$/, '') : null;
  return { model: own && own !== 'muc-khong-lo' ? own : own ? null : r?.model || null, sound: r?.sound || null };
};
export const isBlueWhale = (sp) => aliasOf(sp).model === 'ca-voi-xanh';
// chiều dài thật (m): size.len_m (species.json), hoặc đọc từ chữ "dài tới 11 cm" / "up to 25 m" (lấy số lớn), thiếu thì dùng scaleMeters của mô hình, cuối cùng 1 m
export function lengthM(sp, meta) {
  if (sp.size?.len_m > 0) return sp.size.len_m;
  const txt = [sp.size?.en, sp.size?.vi, typeof sp.size === 'string' ? sp.size : ''].filter(Boolean).join(' ');
  const m = /(\d+(?:[.,]\d+)?)(?:\s*[–-]\s*(\d+(?:[.,]\d+)?))?\s*(mm|cm|km|m)\b/i.exec(txt);
  if (m) { const n = parseFloat((m[2] || m[1]).replace(',', '.')), u = m[3].toLowerCase(); return n * { mm: 0.001, cm: 0.01, m: 1, km: 1000 }[u]; }
  return meta?.scaleMeters || 1;
}
// chiều dài hiển thị trong cảnh (đơn vị cảnh): hàm ĐƠN ĐIỆU TĂNG theo chiều dài thật (lũy thừa 0,35) nên loài nhỏ không bao giờ to hơn loài lớn.
// loài ≤ 0,27 m = 1,2 (đủ thấy; cá hề đi theo đàn riêng ≈ 0,6); rùa 1,5 m ≈ 2,2; manta 5 m ≈ 3,3; cá mập trắng 5 m; vật rất lớn bị chặn 5,5 (cá voi xanh có cảnh riêng, đúng 30 m)
export const displayLen = (m) => Math.max(1.2, Math.min(5.5, 1.9 * Math.pow(Math.max(m, 0.02), 0.35)));
export const DIVER_M = 1.8;

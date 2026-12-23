# Tiếng thật Khám Phá Rừng Xanh: nguồn và giấy phép

Sinh bằng `node scripts/rungxanh/audio-fetch.js` (cần ffmpeg có aac, đặt `FFMPEG=...`). Kết quả: `landing/rung-xanh/audio/*.m4a` (mono AAC 64 kbps, -18 LUFS) + `sounds.json`. Tổng ~2,4 MB. Tất cả lấy từ Wikimedia Commons; script đọc giấy phép + tác giả từ API Commons và tự bỏ bản không phải PD/CC0/CC BY/CC BY-SA. Giấy phép BY / BY-SA bắt buộc hiển thị tác giả + giấy phép + liên kết (đã có trong sounds.json).

Xeno-canto API v3 cần khoá tài khoản, web chặn bot nên không tự xác minh giấy phép trực tiếp được; các bản XC dùng ở đây là bản đã được đăng lại lên Commons (có giấy phép ghi rõ).

| speciesId | Loài | Tác giả | Giấy phép |
|---|---|---|---|
| vuon-lar | Vượn tay trắng (Hylobates lar), sở thú | FunkMonk | CC BY-SA 3.0 |
| vuon-mao | Vượn mào (H. pileatus) | Rushenb | CC BY-SA 4.0 |
| hong-hoang | Hồng hoàng (Ấn Độ) | Litttlegrebe | CC BY 4.0 |
| ga-rung-xam | Gà rừng xám | L. Shyamal | CC BY 2.5 |
| cong | Công Ấn (sở thú) | Ke4roh | Public domain |
| cu-meo-rung | Cú mèo rừng (Jungle owlet) | Mandar Bhagat (XC417598) | CC BY-SA 4.0 |
| cu-lon | Cú lợn (Tyto alba) | Joost van Bruggen (XC436948) | CC BY-SA 4.0 |
| ech-cay | Ếch cây châu Âu (Hyla arborea) | Hsuepfle | CC BY-SA 3.0 |
| ve-sau | Ve sầu (New Zealand) | Siobhan Leachman | CC0 |
| de-mem | Dế mèn | Rickjpelleg | CC BY-SA 4.0 |
| khuou-mao-trang | Khướu mào trắng | Rushenb | CC BY-SA 4.0 |
| chao-mao-do | Chào mào | Subhashish Panigrahi (XC538779) | CC BY-SA 4.0 |
| yeng | Yểng/nhồng | Vladimir Yu. Arkhipov | CC BY-SA 3.0 |
| dai-bang-dau-trang | Đại bàng đầu trắng, Yellowstone | NPS & MSU Acoustic Atlas / J. Jerrett | Public domain |
| gau-nau | Gấu nâu grizzly, Yellowstone | NPS & MSU Acoustic Atlas / J. Jerrett | Public domain |
| vet-amazon | Vẹt Amazon mặt đỏ | Niels Krabbe (XC250467) | CC BY-SA 4.0 |
| tu-can | Tu căng toco | Fabrício Grigolin | CC BY 4.0 |
| tinh-tinh | Tinh tinh đực pant-hoot (thay khỉ đột) | Pawel Fedurek et al. | CC BY 4.0 |
| nen-rung-ngay | Âm nền rừng mưa bình minh, Tây Ghats | DivyaCM | CC BY 4.0 |
| nen-rung-amazon | Âm nền rừng Amazon + tu căng | Felix Blume | CC0 |

Lưu ý ghi chú: `cu-meo-rung` có tiếng côn trùng rỉ rả nền chiếm nhiều (phổ), tiếng cú ở dải thấp; `ve-sau`, `de-mem`, `ech-cay` là loài không sống ở Việt Nam (ghi trong note là loài thay thế).

## Chưa có (không tìm được bản xác minh giấy phép tự do)
Vượn đen má trắng / má vàng (Nomascus), voọc, gà rừng đỏ, chích chòe, gấu ngựa, báo đốm, khỉ đột, sói, voi rừng (bản CC0 chỉ 1,4 s, đã bỏ), âm nền rừng đêm và rừng ngập mặn. Cú mèo/ve/dế/ếch dùng loài thay thế. Macaulay Library bỏ (không tự do).

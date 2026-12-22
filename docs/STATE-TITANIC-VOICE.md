# Titanic: âm thanh + tường thuật (T7) — trạng thái

## Đã có
- Âm thanh WebAudio: `js/tt-audio.js` (điều phối, mở AudioContext sau lần chạm đầu), `tt-audio-bus.js` (bus Nhạc/Hiệu ứng/Tường thuật, ducking), `tt-audio-zones.js` (hồ sơ 34 khu + lớp nền), `tt-audio-music.js` (valse tự sáng tác), `tt-audio-sfx.js` (bước chân, chuông, va chạm, Morse, pháo hiệu), `tt-audio-night.js` (nối đồng hồ Đêm), `tt-audio-ui.js` + `tt-audio-i18n.js` (nhóm Âm thanh trong Cài đặt), `css/tt-audio.css`.
- Tường thuật: `tt-narrate.js` + `tt-narrate-ui.js`; dữ liệu `data/narration-{vi,en}.json` (68 câu mỗi ngôn ngữ: 34 khu, 16 mốc Đêm, 7 cảnh phim, 11 cho lặn/xác tàu). Sinh JSON: `node scripts/titanic/build-narration.js` (nguồn `scripts/titanic/narration-src.js`, sửa chữ ở đó).
- Cài đặt lưu trong `tt-set`: `audio`, `vMusic`, `vSfx`, `vNarr`, `narr` (+ `gentle` của T5).

## Sự kiện (window) — các agent khác phát/nghe
- `tt:zone {id|null}` (tt-travel.js phát), `tt:step {run}` (tt-walk.js), `tt:voyage-scene {id|null}` (tt-voyage.js).
- T5 (Đêm): âm thanh tự nghe `onMarker/onState/onSoft` của tt-night-clock.js; nếu muốn phát tay: `tt:night-mark {id, soft}`; `tt:soft {soft}`; hiệu ứng lẻ `tt:sfx {name: bell3|impact|creak|lightsout|morse|rocket}`.
- T6 (xác tàu/ROV): phát `tt:dive-depth {depth: mét|null}` mỗi khung hình hoặc khi đổi (null khi thoát) → nền vực sâu + câu wreck-dive-start/1000/3800; `tt:narrate {id, delay?, once?}` để đọc `wreck-site`, `wreck-card-<id thẻ>` (depth, life, rusticles, halomonas, lifespan, protection, honor).
- Chung: `window.TTAudio` (status/oneShot/bus/setNight), `window.TTNarrate` (narrate/stop/caption).

## Sinh giọng mp3
Dịch vụ: `vn.nightplay.tts-server` (127.0.0.1:8787, có khoá `x-tts-key` trong plist launchd; đặt env `TTS_KEY`). Bật bằng "start tts" nếu chưa chạy; script KHÔNG tự bật.
```
export TTS_KEY=$(/usr/libexec/PlistBuddy -c "Print :EnvironmentVariables:TTS_KEY" ~/Library/LaunchAgents/vn.nightplay.tts-server.plist)
node scripts/titanic/gen-voice.js            # cả vi + en, bỏ qua tệp đã có
node scripts/titanic/gen-voice.js --lang en --only zone-engine --force
```
Giọng: vi "Trúc Ly", en af_sarah (mặc định đã duyệt của repo; đổi bằng --vi/--en). mp3 mono 32 kbps (mã hoá bằng `wav2mp3.py` + lameenc trong tts-server/.venv). Ghi `landing/titanic/audio/{vi,en}/<id>.mp3`.
Đổi chữ trong narration-src.js → chạy build-narration.js → chạy gen-voice.js với `--only <id> --force` (hoặc --force cả bộ).
Dung lượng: ~30 KB/câu, 136 câu ≈ 4 MB, nhỏ hơn ngưỡng 25 MB → để cùng site (không cần R2); chưa chặn bởi .gitignore.

## Kiểm
`node scripts/titanic/check-i18n.js` (khoá vi/en khớp, narration khớp id + đủ khu/mốc, mp3 thiếu, chuỗi cứng).

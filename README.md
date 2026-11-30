# Tử vi hằng ngày (TuViHangNgay)

Phiên bản hiện tại: xem `version.js` và `CHANGELOG.md`.

PWA xem ngày theo lịch âm, can chi, trực, nhị thập bát tú, sao ngày (Ngọc Hạp Chính Tông), giờ hoàng đạo, đối chiếu tuổi; vận năm (sao chiếu mệnh, Kim Lâu, Hoang ốc, Tam Tai, Thái Tuế); lá số tử vi cơ bản; chọn ngày tốt theo việc; ngày giỗ/kỷ niệm. Kèm script gửi bản tin hằng ngày qua bot Telegram. Mọi phép tính chạy trên máy, không cần máy chủ.

## Cấu trúc
| File | Vai trò |
|---|---|
| `lich-core.js` | Lõi lịch: âm lịch, can chi, trực, 28 sao, sao ngày, ngày kỵ, điểm, tuổi, vận năm, sự kiện, chọn ngày |
| `laso.js` | Lá số tử vi: 12 cung, Mệnh/Thân, Cục, 14 chính tinh, phụ tinh chính, tứ hóa, đại vận, tiểu hạn |
| `index.html`, `styles.css`, `app.js`, `sw.js`, `manifest.json`, `icons/` | PWA (5 tab: Ngày, Chọn ngày, Lá số, Sự kiện, Hồ sơ) |
| `guiTelegram.js` | Gửi bản tin Telegram (Node 18+, không cần cài gói) |
| `chayTelegram.bat`, `taoTaskTelegram.bat` | Chạy và lên lịch 06:30 mỗi ngày trên Windows |
| `dayLenGit.bat` | Đẩy code lên GitHub (chặn đẩy nhầm `config.local.json`) |
| `test.js` | Kiểm thử đối chiếu với lịch vạn niên đã công bố |
| `extras/telegram-workflow.yml` | Tùy chọn: gửi Telegram bằng GitHub Actions |

## Lệnh Telegram
- `node guiTelegram.js --dry` : xem trước nội dung hôm nay (không gửi)
- `node guiTelegram.js --dry --date 2027-02-06` : xem trước một ngày bất kỳ
- `node guiTelegram.js --chatid` : lấy chat ID (nhắn "hi" cho bot trước)
- `node guiTelegram.js --test` : gửi tin thử
- `node guiTelegram.js` : gửi thật (mỗi ngày 1 lần); `--force` để gửi lại

Bản tin gồm: điểm ngày (theo tuổi và chung), trực, sao, ngày kỵ, nên/tránh, giờ tốt, hướng, tuổi xung, lời khuyên theo tuổi; nhắc trước mùng 1, rằm, ngày giỗ; đầu tháng âm có vận tháng và 5 ngày tốt nhất tháng; mùng 1 Tết có vận năm và đại vận/tiểu hạn lá số.

## Cấu hình `config.local.json` (không đưa lên GitHub)
Xem `config.example.json`. `gioiTinh`: `nam` hoặc `nu`. `gio`: 0 Tý, 1 Sửu, 2 Dần, 3 Mão, 4 Thìn, 5 Tỵ, 6 Ngọ, 7 Mùi, 8 Thân, 9 Dậu, 10 Tuất, 11 Hợi, -1 nếu không rõ. `suKien.ngay` dạng `dd/mm`, `loai` là `am` hoặc `duong`, `nhacTruoc` 0..30.

## Phương pháp và giới hạn
- Âm lịch theo thuật toán Hồ Ngọc Đức (GMT+7). Trực, sao ngày, Hoàng/Hắc đạo theo tháng tiết khí. Sát Chủ, Thọ Tử, Tam Nương, Nguyệt Kỵ, Dương Công theo tháng/ngày âm.
- Sát Chủ theo Ngọc Hạp Chính Tông (tháng 7 ngày Hợi, tháng 8 ngày Sửu); một số lịch ghi ngược hai tháng này.
- Tuổi xung ngày: địa chi lục xung và nạp âm khắc.
- Điểm ngày là quy ước của tool (xem "Chi tiết ngày và cách tính điểm" trong app), chỉ để tham khảo.
- Chưa có: 8 hạn năm (Tam Kheo, Huỳnh Tuyền...) vì các bảng tra không thống nhất; Khổng Minh lục diệu; miếu/vượng/hãm và sao nhỏ trong lá số.

## Kiểm thử
`node test.js` (64 phép đối chiếu). Dữ liệu trong app lưu ở trình duyệt; dùng Hồ sơ > Sao lưu để xuất/nhập file.

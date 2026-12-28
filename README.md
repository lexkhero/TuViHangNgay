# Tử vi hằng ngày (TuViHangNgay)

Phiên bản hiện tại: xem `version.js` và `CHANGELOG.md`.

PWA xem ngày theo lịch âm, can chi, trực, nhị thập bát tú, sao ngày (Ngọc Hạp Thông Thư), giờ hoàng đạo, đối chiếu tuổi; vận năm (sao chiếu mệnh, 8 hạn, Kim Lâu, Hoang ốc, Tam Tai, Thái Tuế, hướng kỵ năm); lá số tử vi; chọn ngày tốt theo việc; ngày giỗ/kỷ niệm. Kèm script gửi bản tin hằng ngày qua bot Telegram. Mọi phép tính chạy trên máy, không cần máy chủ.

## Cấu trúc
| File | Vai trò |
|---|---|
| `lich-core.js` | Lõi lịch: âm lịch, tiết khí có giờ phút, can chi, trực, 28 sao, sao ngày, ngày kỵ, điểm, tuổi, vận năm, sự kiện, chọn ngày |
| `laso.js` | Lá số tử vi: 12 cung, Mệnh/Thân, Cục, 44 sao, độ sáng, Tuần, Triệt, Tràng Sinh, tứ hóa, đại vận, tiểu hạn, nguyệt hạn |
| `index.html`, `styles.css`, `app.js`, `sw.js`, `manifest.json`, `icons/` | PWA (5 tab: Ngày, Chọn ngày, Lá số, Sự kiện, Hồ sơ) |
| `fx/fx.js`, `fx/fx.css` | Giao diện và hiệu ứng "La bàn thiên văn". Không dùng thư viện ngoài; xóa thư mục này thì app vẫn tính toán đủ |
| `icons/v3-*` | Icon và màn hình khởi động đang dùng; `icon-*.png`, `apple-touch-icon.png` là bản cũ giữ lại để xem |
| `vong.html` | Ô vuông có ngày và vòng điểm hôm nay, để app ghim web chụp thành widget |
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
- Âm lịch theo thuật toán Hồ Ngọc Đức (GMT+7). Đã so với công thức trăng non và trung khí đầy đủ cho 2.485 tháng, 1900–2100: chỉ 4 tháng (6/1944, 7/1967, 12/2072, 11/2077) có trăng non rơi đúng nửa đêm nên chưa chắc. Trước 1968 lịch in ở Việt Nam dùng GMT+8 nên một số ngày âm có thể lệch 1 ngày.
- Tiết khí tính bằng hoàng kinh biểu kiến của Mặt Trời (VSOP87 rút gọn, chương động, quang sai, ΔT), khớp công thức đầy đủ trong 1 phút.
- **Trực** theo tháng tiết khí. **Can chi tháng, ngày hoàng đạo/hắc đạo, sao ngày** theo tháng âm lịch. Đây là cách của phần lớn lịch Việt Nam (đối chiếu Thư Viện Pháp Luật 31/31 ngày tháng 12/2026 và Quantrimang). Một số trang tính hoàng đạo theo tiết khí nên khác ở những ngày tháng âm lệch tháng tiết khí.
- Sát Chủ theo bảng phổ biến (tháng 7 ngày Sửu, tháng 8 ngày Hợi); Ngọc Hạp Chánh Tông chép ngược hai tháng này nên app nhắc nhẹ là "dị bản".
- Giờ xuất hành Lý Thuần Phong có hai bản chép ngược nhau ở Lưu Niên và Tốc Hỷ, nên chỉ dùng Đại An, Tiểu Cát (tốt) và Xích Khẩu, Không Vong (xấu).
- Trùng Phục các tháng 9–12 mỗi sách ghi một khác nên không dùng cho các tháng đó.
- 8 hạn năm: khởi 11 tuổi mụ, tuổi tròn chục giữ hạn của năm trước (khớp bảng của hoatieu.vn).
- Lá số theo cách an sao phổ biến ở Việt Nam. Chỗ các sách khác nhau: Khôi Việt can Canh (app dùng Ngọ, Dần), tứ hóa can Canh (Nhật Vũ Âm Đồng) và Nhâm (Lương Tử Tả Vũ), Hỏa Linh (có tính âm dương nam nữ).
- Tuổi xung ngày: địa chi lục xung và nạp âm khắc.
- Điểm ngày là quy ước của tool (xem "Chi tiết ngày và cách tính điểm" trong app), chỉ để tham khảo.
- Chưa có: ngày xuất hành Khổng Minh, lục diệu của ngày (các trang tính khác nhau); luận cách cục và tứ hóa phi tinh trong lá số.

## Vòng điểm ngoài màn hình chính
- iOS giữ nguyên icon của web app từ lúc thêm vào màn hình chính, nên icon không thể tự đổi theo ngày.
- Cách thay thế: cài một app ghim web (Widget Web, Glimpse 2; cả hai cần iOS 15 trở lên), thêm trang `https://lexkhero.github.io/TuViHangNgay/vong.html`, lấy ô vuông trên cùng, đặt widget cỡ nhỏ và cho tự tải lại mỗi giờ hoặc lúc 00:05.
- App ghim web có bộ nhớ riêng nên trang này dùng hồ sơ mặc định. Đổi `DEFAULT_PROFILE` trong `app.js` thì đổi cả `HO_SO` trong `vong.html` (test.js sẽ báo nếu quên).

## Giao diện trên iPhone
- Máy nhắm tới: iPhone X, iOS 16.7. Hiệu ứng chỉ dùng tính năng có từ iOS 16.4: Web Animations, canvas, CSS transform/opacity. Không thêm View Transitions, `@starting-style`, `::details-content`, `animation-timeline` làm đường chạy duy nhất.
- Không gộp bộ chọn mới với bộ chọn cũ trong một luật CSS: Safari cũ bỏ cả luật đó.
- Thêm file mới cho trang thì phải thêm vào `SHELL` trong `sw.js` (`test.js` có kiểm).
- Đổi icon, màn hình khởi động hoặc kiểu thanh trạng thái: iPhone chỉ nhận khi thêm lại app vào màn hình chính. Gỡ icon sẽ mất dữ liệu trong app, nên Xuất file trước.

## Kiểm thử
`node test.js` (113 phép: đối chiếu lịch đã công bố, tiết khí, hạn năm, bảng Cục, lời khuyên khớp xếp loại, đủ file chạy khi mất mạng). Dữ liệu trong app lưu ở trình duyệt; dùng Hồ sơ > Sao lưu để xuất/nhập file.

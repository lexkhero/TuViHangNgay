# Nhật ký thay đổi

Số phiên bản nằm trong `version.js`. Mỗi lần cập nhật: tăng số phiên bản, ghi vào file này, rồi đẩy lên GitHub. Điện thoại sẽ hiện thông báo "Đã có phiên bản mới".

## 3.4.0 (28/12/2026)
- Thêm trang `vong.html`: một ô vuông có ngày, ngày âm và vòng điểm hôm nay như ô trong lịch tháng, để ghim thành widget ngoài màn hình chính bằng app ghim web. iOS không cho icon của web app tự đổi hình.

## 3.3.0 (27/12/2026)
Rà lại nghiệp vụ, đối chiếu với lịch đã công bố và công thức thiên văn. Điểm một số ngày và mức của vài mục trong lá số sẽ khác bản trước.

Sửa sai:
- Ngày hoàng đạo, hắc đạo và sao ngày tính theo tháng âm lịch như lịch in phổ biến (trước đây theo tháng tiết khí, khác 65 ngày trong năm 2026). Can chi tháng cũng theo tháng âm. Trực vẫn theo tiết khí.
- Lá số: người có cung Mệnh ở Tý hoặc Sửu bị tính sai Cục, kéo theo sai vị trí 14 chính tinh (khoảng 17% lá số).
- Lá số: Thiên Khôi, Thiên Việt tuổi Canh theo bản phổ biến ở Việt Nam (Ngọ, Dần).
- Tiết khí tính bằng hoàng kinh biểu kiến của Mặt Trời, có giờ phút. Trước đây 37 trên 4.824 tiết từ 1900 đến 2100 bị lệch một ngày.
- Sát Chủ tháng 7 là ngày Sửu, tháng 8 là ngày Hợi theo bảng phổ biến; bản chép khác vẫn được nhắc nhẹ. Trực Khai kỵ động thổ, Trực Chấp kỵ khai trương.

Thêm:
- Giờ nên chọn: hoàng đạo, không xung tuổi, chỉ gợi ý giờ chưa qua; kèm giờ hợp đi xa. Mỗi giờ có tên thần.
- 27 sao ngày (Thiên Xá, Tam Hợp, Lục Hợp, Nguyệt Tài, Trùng Tang, Cô Thần...). Chọn ngày trừ điểm khi sao kỵ đúng việc đang chọn.
- Hướng nên tránh (Hạc thần), ngày Nguyệt Tận, ngày lễ dương lịch, Tết Thanh minh.
- Vận năm: 8 hạn, Hình và Phá Thái Tuế, hướng tránh động thổ trong năm.
- Lá số: độ sáng của sao, Hỏa Tinh, Linh Tinh, Tuần, Triệt, vòng Tràng Sinh và 17 phụ tinh; điểm cung có tính cung chiếu.
- Form hồ sơ nhắc hai trường hợp hay chọn nhầm giờ sinh: 23 giờ đến 24 giờ, và miền Nam giai đoạn 1960 đến 13/6/1975.

## 3.2.0 (27/12/2026)
- Lịch tháng thiết kế lại: mỗi ngày là một vòng điểm cùng kiểu la bàn, cung càng dài điểm càng cao; ngày tốt sáng lên, hôm nay là đĩa tím. Bỏ màu nền đục ở từng ô.
- Tiêu đề cho biết tháng có mấy ngày tốt, kèm số ngày theo 4 mức. Chạm một mức để chỉ làm nổi các ngày đó.
- Thêm "Nhịp tháng": đường điểm cả tháng, kéo ngón tay để dò từng ngày rồi chạm để mở.
- "Ngày đẹp nhất tháng" và "Mốc cần nhớ" (giỗ, lễ, mùng 1, rằm, xung tuổi) chạm được để mở ngày; mốc sắp tới lên trước, có đếm ngày còn lại.
- Mùng 1 và rằm dùng hình trăng khuyết. Máy tính: lịch và phần phân tích nằm hai cột.
- Sửa: bảng màu lịch tháng trước đây thiếu mức "Nên thận trọng".

## 3.1.3 (27/12/2026)
- Mở mục khác (Vận tháng, Vận năm...) không còn làm "Giờ hoàng đạo" tự đóng, kể cả ngày mùng 1.

## 3.1.2 (27/12/2026)
- Mục "Giờ hoàng đạo" mở sẵn khi vào tab Theo ngày, vẫn chạm để thu gọn được.

## 3.1.1 (27/12/2026)
- Tab Theo ngày: đưa mục "Giờ hoàng đạo" lên trên "Các mặt cuộc sống" (cả điện thoại và máy tính).

## 3.1.0 (26/12/2026)
- Tối ưu cho iPhone X (iOS 16). Bản 3.0.0 dùng một số tính năng chỉ có từ iOS 17.5, 18 và 26 nên trên máy này không có chuyển cảnh tab, ô lịch phóng thành trang ngày, đổi sáng/tối loang tròn, mục thu gọn và hộp thoại đóng mở êm, thẻ trồi lên khi cuộn. Tất cả được viết lại để chạy từ iOS 16.
- Toàn màn hình quanh tai thỏ, màn hình khởi động đúng cỡ iPhone X, biểu tượng app mới (icon cũ vẫn giữ trong thư mục icons).
- Khi vuốt, mép màn hình hiện trước ngày sắp tới kèm điểm. Cuộn qua la bàn thì có viên tóm tắt ngày ở mép trên, chạm để về đầu trang.
- Hộp thoại trên điện thoại là tấm trượt từ đáy, kéo thanh nắm xuống để đóng; không tự bật bàn phím che form.
- Hồ sơ: thêm giao diện Đen (OLED), nghiêng 3D theo điện thoại, hướng dẫn cài lên màn hình chính iPhone. Xuất file trên iPhone mở bảng Chia sẻ.
- Nhẹ máy hơn: la bàn tách lớp để GPU xoay, cực quang vẽ chung một canvas với sao, 25 giây không chạm thì dừng chuyển động nền.
- Sửa: ngày xếp loại "Tốt" nhưng lời khuyên ghi "Ngày bình thường" (cả app và tin Telegram).
- Sửa: nút giữ màu sáng sau khi chạm trên iPhone; chạm nhanh hai lần vào nút lùi/tiến làm phóng to trang.

## 3.0.0 (26/12/2026)
- Giao diện mới "La bàn thiên văn": vòng 12 con giáp xoay để chi của ngày nằm ở đỉnh, đĩa giữa vẽ pha trăng theo ngày âm, điểm ngày chạy số.
- Nền trời sao và cực quang đổi màu theo điểm của ngày.
- Vuốt đổi ngày: trang trượt theo ngón tay, vuốt chưa đủ thì bật lại.
- Chuyển cảnh: ô lịch phóng thành trang ngày, đổi tab trượt theo hướng, đổi sáng/tối loang tròn từ điểm bấm.
- Hàng 6 mặt cuộc sống ngay dưới điểm ngày; biểu đồ lục giác biến hình khi đổi Ngày, Tháng, Năm.
- Hồ sơ: thêm giao diện "Theo máy" và mức hiệu ứng Đầy đủ / Nhẹ.
- Mở app ngay từ bản đã lưu, không chờ mạng; có bản mới thì báo "Tải lại".
- Nút bấm có biểu tượng; ô nhập sai rung nhẹ và báo lỗi tại ô.
- Sửa: ở giao diện tối, nền thanh tab và nền mờ của các ô không hiển thị (lỗi từ 2.3.0).

## 2.4.2 (26/12/2026)
- Sửa đúng yêu cầu: quay lại tab sau 10 phút, hoặc đã sang ngày mới, thì app tự về ngày hiện tại. Bản 2.4.1 làm ngược (giữ ngày cũ).

## 2.4.1 (11/12/2026)
- Sửa: khi quay lại tab hoặc app được tải lại, app không còn tự nhảy về hôm nay. Ngày và chế độ (ngày/tháng) đang xem được nhớ trong cùng một ngày; sang ngày mới app mở ở hôm nay.

## 2.4.0 (30/11/2026)
- Tab Ngày: thêm "Các mặt cuộc sống" (Công việc, Tiền bạc, Gia đình, Sức khỏe, Nhà cửa, Đi lại) xem theo Ngày, Tháng hoặc Năm của ngày đang chọn; mỗi mặt có mức, lời nhận định, nên/tránh và lý do.
- Tab Ngày: tách "Vận tháng" (đứng trước) và "Vận năm". Vận tháng có nhận định, trọng tâm tháng theo lá số, ngày tốt nhất, ngày xung tuổi, ngày đặc biệt. Vận năm có trọng tâm năm, giai đoạn 10 năm, tứ hóa của năm, nên/tránh.
- Tab Ngày: các phần chung (vận tháng, vận năm, tuổi, giờ hoàng đạo, sao, 7 ngày tới, chi tiết) thu gọn; mở mục này thì mục kia tự đóng.
- Tab Lá số: viết lại bằng lời dễ hiểu: cách đọc, tính cách, xem theo từng năm tuổi (chọn năm), các mặt cả đời, các giai đoạn 10 năm. Bảng 12 cung và thông số kỹ thuật chuyển vào mục thu gọn.
- Telegram: bản tin hằng ngày thêm 6 mặt hôm nay; mùng 1 có vận tháng chi tiết; mùng 1 Tết có trọng tâm năm.

## 2.3.1 (30/11/2026)
- Mục có thể mở rộng (Vận năm, Chi tiết ngày, Nên làm, Kiêng kỵ, Xem thêm) có mũi tên chỉ xuống, quay lên khi đang mở.
- Hiệu ứng chuyển động nhẹ khi đổi tab, mở hộp chọn, mở nội dung và lịch tháng hiện ra (tắt khi máy bật chế độ giảm chuyển động).
## 2.3.0 (30/11/2026)
- Giao diện: chọn Tối hoặc Sáng trong tab Hồ sơ, lưu trên máy này.
- Chấm đánh dấu trong lịch tháng đổi để không nhầm: hoàng đạo là chấm xanh lá đặc, hắc đạo là vòng tròn rỗng xám, mùng 1 và rằm là hình thoi cam, giỗ và sự kiện là ngôi sao xanh. Tốt, bình thường, xấu trong chú thích dùng ô vuông màu.

## 2.2.0 (30/11/2026)
- Lịch tháng: ngày hoàng đạo và hắc đạo có chấm tròn màu xanh/đỏ ở dưới ô; ngày giỗ hoặc sự kiện có ngôi sao vàng ở góc trên.
- Thông tin cố định: Mr.Lee, sinh 05/05/1990, nam, giờ Dần, giỗ bố 21/3 âm lịch. Dữ liệu này luôn có sẵn sau khi đẩy git hoặc xóa bộ nhớ trình duyệt.

## 2.1.0 (30/11/2026)
- Lịch tháng: lưới tháng có ngày âm, tô màu tốt/xấu theo tuổi, đánh dấu mùng 1, rằm, sự kiện riêng; tóm tắt ngày tốt nhất, ngày xung tuổi, lễ trong tháng.
- Vuốt trái/phải để đổi ngày (hoặc tháng) trên điện thoại.
- Nên làm / nên tránh: xếp theo mức quan trọng, hiện 4 mục đầu, có nút "Xem thêm".
- Lá số: chạm vào cung để xem ý nghĩa cung, chính tinh, phụ tinh, tứ hóa, đại vận.
- Chọn ngày: ghi lý do mỗi ngày được chọn.
- Ô chọn ngày luôn hiển thị dạng dd/mm/yyyy kèm ngày âm (không phụ thuộc ngôn ngữ trình duyệt).
- Hiển thị phiên bản ở tab Hồ sơ, thông báo khi có phiên bản mới.
- Responsive: desktop chia 2 cột, điện thoại xoay ngang thu gọn thanh tab, màn 320px gọn hơn, tên dài trên nút người dùng hiện tên ngắn.
- File .bat dùng xuống dòng CRLF, thêm .gitattributes.

## 2.0.0 (29/11/2026)
- Sao tốt/xấu theo Ngọc Hạp Chính Tông, ngày kỵ (Sát Chủ, Thọ Tử, Dương Công, Tứ Ly, Tứ Tuyệt), hướng Hỷ thần/Tài thần, tuổi xung ngày, Bành Tổ bách kỵ.
- Điểm chung và điểm theo tuổi có giải thích; xét thêm thiên can.
- Hồ sơ nhiều người: giới tính, sao chiếu mệnh, Kim Lâu, Hoang ốc, Tam Tai, Thái Tuế, cung mệnh và hướng tốt.
- Lá số tử vi cơ bản; chọn ngày tốt theo việc; ngày giỗ/kỷ niệm; sao lưu dữ liệu.
- Telegram: nhắc trước mùng 1, rằm, ngày giỗ; vận tháng, vận năm; chống gửi trùng, gửi bù.

## 1.0.0 (29/11/2026)
- Bản đầu: âm lịch, can chi, trực, nhị thập bát tú, giờ hoàng đạo, đối chiếu tuổi, gửi Telegram.

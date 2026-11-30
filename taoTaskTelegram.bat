@echo off
chcp 65001 >nul
cd /d "%~dp0"
rem Tạo task Windows gửi tử vi lúc 06:30 mỗi ngày. Máy tắt lúc 06:30 thì gửi bù ngay khi bật máy (StartWhenAvailable).
rem Mỗi ngày chỉ gửi 1 lần nhờ file .tele-state.json. Đổi giờ: sửa 06:30 bên dưới rồi chạy lại file này.
powershell -NoProfile -ExecutionPolicy Bypass -Command "$a=New-ScheduledTaskAction -Execute '%~dp0chayTelegram.bat' -WorkingDirectory '%~dp0'; $t=New-ScheduledTaskTrigger -Daily -At 06:30; $s=New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit (New-TimeSpan -Minutes 10); Register-ScheduledTask -TaskName 'TuViHangNgay_Telegram' -Action $a -Trigger $t -Settings $s -Force | Out-Null"
if errorlevel 1 (echo Tạo task thất bại. Thử chuột phải file này, chọn Run as administrator.) else (echo Đã tạo task TuViHangNgay_Telegram: 06:30 mỗi ngày, máy tắt thì gửi bù khi bật.)
pause

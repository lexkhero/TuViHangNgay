@echo off
chcp 65001 >nul
cd /d "%~dp0"
set AUTO=0
if /i "%~1"=="auto" set AUTO=1
title Đẩy TuViHangNgay lên GitHub
echo ==== ĐẨY TUVIHANGNGAY LÊN GITHUB ====
echo.

where git >nul 2>nul
if errorlevel 1 goto :chua_cai_git

set REPO=https://github.com/lexkhero/TuViHangNgay.git

if exist ".git" goto :da_ket_noi
echo Lần đầu chạy: đang kết nối thư mục này với GitHub...
git init -q -b main || goto :loi
git remote add origin %REPO% || goto :loi
git fetch origin >nul 2>nul
git rev-parse --verify -q origin/main >nul 2>nul && git reset -q origin/main
echo Đã kết nối xong.
echo.

:da_ket_noi
git config user.name >nul 2>nul || git config user.name lexkhero
git config user.email >nul 2>nul || git config user.email lexkhero@users.noreply.github.com
for /f "delims=" %%b in ('git branch --show-current') do set BR=%%b

git add -A
git diff --cached --quiet && goto :khong_doi

rem Chặn nhầm file cấu hình riêng tư (token bot, ngày sinh)
git diff --cached --name-only | findstr /i /c:"config.local" /c:".bak" >nul && goto :nguy_hiem

echo Các file sẽ được đẩy lên:
git diff --cached --name-status
echo.
set "MSG="
if "%AUTO%"=="1" goto :bo_hoi
set /p MSG=Nhập ghi chú cho lần cập nhật này (bỏ trống bấm Enter để dùng mặc định): 
:bo_hoi
if "%MSG%"=="" set "MSG=Cap nhat %date% %time:~0,5%"
git commit -q -m "%MSG%" || goto :loi
git push -u origin %BR% || goto :loi
echo.
echo ĐÃ ĐẨY XONG. Chờ khoảng 2 phút rồi mở trang web và bấm Ctrl + F5.
if not "%AUTO%"=="1" pause
exit /b 0

:khong_doi
echo Không có thay đổi nào so với trên GitHub, không cần đẩy.
if not "%AUTO%"=="1" pause
exit /b 0

:nguy_hiem
echo DỪNG LẠI: phát hiện config.local.json hoặc *.bak trong danh sách đẩy lên.
echo File này chứa token bot Telegram và ngày sinh, KHÔNG được đưa lên GitHub công khai.
git reset -q
if not "%AUTO%"=="1" pause
exit /b 1

:chua_cai_git
echo CHƯA CÀI GIT. Tải và cài Git for Windows tại: https://git-scm.com/download/win
if not "%AUTO%"=="1" pause
exit /b 1

:loi
echo.
echo CÓ LỖI khi chạy git (xem dòng báo lỗi phía trên).
echo Nếu chưa có kho trên GitHub: tạo kho trống tên TuViHangNgay (tài khoản lexkhero) rồi chạy lại.
echo Nếu hiện cửa sổ đăng nhập GitHub thì đăng nhập tài khoản lexkhero rồi chạy lại.
if not "%AUTO%"=="1" pause
exit /b 1

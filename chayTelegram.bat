@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo %date% %time% LỖI: chưa cài Node.js>> telegram.log
  exit /b 1
)
node guiTelegram.js >> telegram.log 2>&1
exit /b %errorlevel%

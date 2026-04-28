@echo off
title MAHORAGA SECURITY SYSTEM
echo Dang kiem tra Node.js...
node -v >nul 2>&1
if %errorlevel% neq 0 (
    echo Loi: Ban chua cai dat Node.js! Vui long tai tai nodejs.org
    pause
    exit
)
echo Dang cai dat thu vien (npm install)...
call npm install
echo.
echo ========================================
echo KHOI CHAY THAN TUONG MAHORAGA...
echo Truy cap: http://localhost:3000
echo ========================================
node server.js
pause
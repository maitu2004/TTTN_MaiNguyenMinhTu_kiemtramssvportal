@echo off
chcp 65001 >nul
title Khoi dong He Thong Tra Cuu Sinh Vien - EduPortal
echo ========================================================
echo   DANG KHOI DONG HE THONG TRA CUU SINH VIEN - EDUPORTAL
echo ========================================================
echo.

echo 1. Dang khoi dong Backend (Node.js API - Port 5000)...
start "Backend - EduPortal" cmd /k "cd /d "%~dp0backend" && npm run dev"

timeout /t 3 /nobreak >nul

echo 2. Dang khoi dong Frontend (React Vite - Port 5173)...
start "Frontend - EduPortal" cmd /k "cd /d "%~dp0frontend" && npm run dev"

timeout /t 3 /nobreak >nul

echo 3. Dang mo trinh duyet Chrome...
start http://localhost:5173

echo.
echo ========================================================
echo   HE THONG DA KHOI DONG THANH CONG!
echo   - Backend API: http://localhost:5000
echo   - Frontend Web: http://localhost:5173
echo ========================================================


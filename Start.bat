@echo off
title Rail - Dev Server
echo.
echo  ========================================
echo    Rail - Starting Development Server
echo  ========================================
echo.

cd /d "%~dp0"

:: Check if node_modules exists
if not exist "node_modules\" (
    echo  [INFO] node_modules not found. Installing dependencies...
    echo.
    npm install
    if errorlevel 1 (
        echo.
        echo  [ERROR] npm install failed. Please check your Node.js installation.
        pause
        exit /b 1
    )
    echo.
)

echo  [INFO] Starting Vite dev server...
echo  [INFO] Open http://localhost:5173 in your browser.
echo.
npm run dev

pause

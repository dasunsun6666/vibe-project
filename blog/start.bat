@echo off
cd /d "%~dp0"
setlocal enabledelayedexpansion

set PORT=5500
set MAX_PORT=5510

:check_port
netstat -ano 2>nul | findstr ":%PORT% " >nul
if !errorlevel! equ 0 (
    set /a PORT+=1
    if !PORT! gtr !MAX_PORT! (
        echo 端口 5500-%MAX_PORT% 均被占用，请手动关闭占用进程后重试。
        pause
        exit /b 1
    )
    goto check_port
)

echo ========================================
echo  我的博客 - Live Server
echo  地址：http://127.0.0.1:%PORT%
echo ========================================
echo.

start "" "http://127.0.0.1:%PORT%/index.html"
npx.cmd live-server --port=%PORT% --no-browser

echo.
pause

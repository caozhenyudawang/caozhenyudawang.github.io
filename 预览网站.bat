@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo.
echo  正在启动 Cao's Blog 本地预览...
echo.
where node >nul 2>nul
if errorlevel 1 (
  echo  [错误] 没有找到 Node.js，请先安装 Node.js 18 或更高版本。
  echo         https://nodejs.org/
  echo.
  pause
  exit /b 1
)
start "" "http://127.0.0.1:4174/"
node preview.js
echo.
echo  预览已停止。关闭这个窗口即可。
pause >nul

@echo off
chcp 65001 >nul
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0Stop.ps1"
set "STOP_RESULT=%ERRORLEVEL%"
if not "%STOP_RESULT%"=="0" if /i not "%~1"=="--no-pause" pause
exit /b %STOP_RESULT%

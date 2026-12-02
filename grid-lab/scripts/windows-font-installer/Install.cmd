@echo off
setlocal
title BYX GRID - Install 21 Fonts
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -ExecutionPolicy Bypass -File "%~dp0Install.ps1"
set "BYX_INSTALL_RESULT=%ERRORLEVEL%"
echo.
pause
exit /b %BYX_INSTALL_RESULT%

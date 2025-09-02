@echo off
setlocal
cd /d "%~dp0"

REM Launch the PowerShell setup script with relaxed policy for this process only
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0setup.ps1"

endlocal


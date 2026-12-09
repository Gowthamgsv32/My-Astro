@echo off
cd /d "%~dp0"
py -m pip install -r requirements.txt
if errorlevel 1 (echo Python installation failed. & pause & exit /b 1)
start "Swiss Ephemeris Backend" cmd /k "py server.py"
call npm install
call npm run dev
pause

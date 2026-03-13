@echo off
color 0b
echo ===================================================
echo       Starting Brahmi Clinic Management System
echo ===================================================
echo.

:: Start the backend in a new minimized window
echo [1/3] Starting Backend Server...
start "Brahmi Clinic Backend" /MIN cmd /k "cd src\backend && npm run dev"

:: Start the frontend in a new minimized window
echo [2/3] Starting Frontend Server...
start "Brahmi Clinic Frontend" /MIN cmd /k "npm run dev"

:: Wait 4 seconds to give the servers time to boot up
echo [3/3] Waiting for servers to initialize...
timeout /t 4 /nobreak > NUL

:: Open the website in the default browser
echo Opening Brahmi Clinic in your browser...
start http://localhost:8080

:: Note: If your Vite server uses a different port (like 5173), change the number above!
exit
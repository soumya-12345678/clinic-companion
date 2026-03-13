@echo off
color 0c
echo ===================================================
echo       Shutting down Brahmi Clinic Servers...
echo ===================================================
echo.

echo Stopping background server processes...
taskkill /F /IM node.exe > NUL 2>&1

echo Closing terminal windows...
taskkill /F /FI "WINDOWTITLE eq Brahmi Clinic*" /T > NUL 2>&1

echo.
echo Servers successfully shut down! Have a great evening.
timeout /t 3
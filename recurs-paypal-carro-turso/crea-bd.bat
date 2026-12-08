@echo off
chcp 65001 >nul
title Recurs 0488 - Tornar a crear la base de dades
cd /d "%~dp0"
echo ============================================================
echo   Tornar a crear la base de dades (taules + dades inicials)
echo   ATENCIO: s'esborren totes les comandes desades.
echo ============================================================
echo.
if not exist node_modules call npm install
call npm run bd:crea
if errorlevel 1 (
  echo [ERROR] Revisa TURSO_DATABASE_URL i TURSO_AUTH_TOKEN al .env.
  pause
  exit /b 1
)
type nul > .bd-creada
echo.
echo Fet. Ara ja pots fer doble clic a arrenca.bat
pause

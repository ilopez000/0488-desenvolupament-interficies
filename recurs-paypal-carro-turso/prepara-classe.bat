@echo off
chcp 65001 >nul
title Recurs 0488 - Preparar la classe (botiga amb carro, PayPal i Turso)
cd /d "%~dp0"
echo ============================================================
echo   Preparar la classe: paquets de Windows + fitxer .env
echo ============================================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] No trobo Node.js. Instal-la'l des de https://nodejs.org ^(versio 20 o superior^).
  pause
  exit /b 1
)
if not exist .env copy .env.example .env >nul

echo [1/2] Instal-lant paquets ^(npm install^)...
call npm install
if errorlevel 1 (
  echo [ERROR] Ha fallat npm install.
  pause
  exit /b 1
)
echo.
echo [2/2] Comprovant les claus de PayPal al .env...
set FALTA=0
findstr /r /b /c:"PAYPAL_CLIENT_ID=." .env >nul || set FALTA=1
findstr /r /b /c:"PAYPAL_CLIENT_SECRET=." .env >nul || set FALTA=1
if "%FALTA%"=="1" (
  echo   [!] Encara falten les claus. Obre el .env i enganxa el Client ID i el
  echo       Secret de l'app de la sandbox de PayPal.
) else (
  echo   Claus de la sandbox trobades.
)
echo.
echo ============================================================
echo   Llest. El dia de classe: doble clic a arrenca.bat
echo ============================================================
pause

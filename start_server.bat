@echo off
title Hotel Management System - Unified Server
cls
echo ============================================================
echo           HOTEL MANAGEMENT SYSTEM - STARTUP
echo ============================================================
echo.

cd backend

if not exist node_modules (
    echo [1/2] Installing dependencies... This may take a minute...
    call npm install
) else (
    echo [1/2] Dependencies already installed.
)

echo.
echo [2/2] Starting the Unified Server on Port 5000...
echo.
echo >> ACCESS THE APP AT: http://localhost:5000 <<
echo.

:: Open the browser
start "" "http://localhost:5000"

:: Start the server
node server.js

pause

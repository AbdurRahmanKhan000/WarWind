@echo off
title WarWind Launcher
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\start-warwind.ps1"
if errorlevel 1 (
    echo.
    echo WarWind failed to start. Check logs\backend.out.log and logs\backend.err.log
    pause
)

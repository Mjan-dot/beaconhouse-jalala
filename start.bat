@echo off
title Beaconhouse Jalala Campus ERP - Local Server
color 0A
cls
cd /d "D:\beaconhouse-jalala"

echo =========================================================================
echo       BEACONHOUSE JALALA CAMPUS - SCHOOL ERP & WEBSITE SYSTEM
echo                      Directory: D:\beaconhouse-jalala
echo =========================================================================
echo.
echo   All Demo Passwords: Demo@1234
echo.
echo   Administrator:      admin@demo.bh
echo   Teacher 1:          teacher1@demo.bh
echo   Teacher 2:          teacher2@demo.bh
echo   Student 1:          student1@demo.bh
echo   Student 2:          student2@demo.bh
echo   Parent:             parent1@demo.bh
echo   Finance/Bursar:     finance@demo.bh
echo   Admissions:         admissions@demo.bh
echo =========================================================================
echo.
echo  Starting server at http://localhost:3000 ...
echo  Opening browser automatically...
echo.

start "" "http://localhost:3000"
npm run dev
pause

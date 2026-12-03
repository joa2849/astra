@echo off
chcp 65001 > nul
title 문제 반영
echo.
echo  data\quiz.csv 의 문제를 홈페이지에 반영합니다...
echo.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\csv-to-js.ps1"
echo.
echo  끝났습니다. 브라우저에서 새로고침(F5) 하세요.
echo.
pause

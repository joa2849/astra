@echo off
chcp 65001 > nul
title 이안 과학 탐구실 - 로컬 서버
cd /d "%~dp0"
echo.
echo  이안 과학 탐구실 홈페이지를 엽니다.
echo  주소: http://localhost:8000
echo.
echo  이 창을 닫으면 홈페이지도 멈춥니다. (끝낼 때는 이 창을 닫으세요)
echo.
start "" "http://localhost:8000/index.html"
python -m http.server 8000 --bind 127.0.0.1
pause

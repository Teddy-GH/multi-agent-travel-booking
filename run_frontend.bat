@echo off
echo === Internova Travel - Frontend ===
cd /d %~dp0frontend
call npm install
call npm run dev

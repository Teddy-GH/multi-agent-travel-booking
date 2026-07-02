@echo off
echo === Internova Travel - Backend ===
cd /d %~dp0backend
set PYTHONPATH=%~dp0backend
python -m uvicorn src.main:app --host 0.0.0.0 --port 8000 --reload

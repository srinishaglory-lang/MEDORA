@echo off
setlocal
set "PY_EXE=%LOCALAPPDATA%\Python\bin\python.exe"
if not exist "%PY_EXE%" set "PY_EXE=python"
echo Starting MEDORA AI Python Backend on http://127.0.0.1:8000 ...
"%PY_EXE%" "%~dp0app.py"

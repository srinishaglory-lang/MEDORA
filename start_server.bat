@echo off
setlocal
set "NODE_EXE=C:\Program Files\nodejs\node.exe"
if not exist "%NODE_EXE%" set "NODE_EXE=node"
echo Starting MEDORA Smart Appointment System on http://127.0.0.1:3000 ...
start "" "http://127.0.0.1:3000/index.html"
"%NODE_EXE%" "%~dp0server.js"

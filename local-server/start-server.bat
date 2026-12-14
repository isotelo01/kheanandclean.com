@echo off
REM Player Tracker local server: double-click to run the casino on this PC (needs Node.js from nodejs.org).
REM Add --cloud to also keep it in step with the cloud when the internet is up.
cd /d "%~dp0"
node server.js --cloud
pause

@echo off
title Player Tracker
cd /d "%~dp0"
set OPEN=--open
:again
"runtime\windows\node.exe" --max-old-space-size=700 app\launch.mjs %OPEN%
if %errorlevel%==0 exit
if %errorlevel%==3 exit
if %errorlevel%==2 goto bad
echo Player Tracker stopped. Starting it again...
set OPEN=
timeout /t 2 >nul
goto again
:bad
echo Player Tracker could not start.
pause

@echo off
echo Running build script...
powershell.exe -ExecutionPolicy Bypass -File "%~dp0build.ps1"
pause

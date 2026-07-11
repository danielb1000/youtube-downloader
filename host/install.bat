@echo off
setlocal
echo ==============================================
echo Installing YouTube Downloader Custom Protocol
echo ==============================================
echo.

:: Change directory to the script's location
cd /d "%~dp0"

if not exist yt-dlp.exe (
    echo Downloading yt-dlp.exe...
    powershell -Command "Invoke-WebRequest -Uri 'https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp.exe' -OutFile 'yt-dlp.exe'"
    if not exist yt-dlp.exe (
        echo Failed to download yt-dlp.exe. Please check your internet connection.
        pause
        exit /b 1
    )
) else (
    echo yt-dlp.exe already exists, skipping download.
)

echo.
echo Registering custom protocol ytdl:// ...
set "SCRIPT_PATH=%~dp0download.bat"

:: Create a temporary PowerShell script to configure the registry safely
echo New-Item -Path "HKCU:\Software\Classes\ytdl" -Force ^| Out-Null > temp.ps1
echo Set-ItemProperty -Path "HKCU:\Software\Classes\ytdl" -Name "(default)" -Value "URL:YouTube Downloader Protocol" >> temp.ps1
echo Set-ItemProperty -Path "HKCU:\Software\Classes\ytdl" -Name "URL Protocol" -Value "" >> temp.ps1
echo New-Item -Path "HKCU:\Software\Classes\ytdl\shell\open\command" -Force ^| Out-Null >> temp.ps1
echo $cmdValue = '"{0}" "%%1"' -f $env:SCRIPT_PATH >> temp.ps1
echo Set-ItemProperty -Path "HKCU:\Software\Classes\ytdl\shell\open\command" -Name "(default)" -Value $cmdValue >> temp.ps1

powershell -ExecutionPolicy Bypass -File temp.ps1
del temp.ps1

echo.
echo Installation Complete! 
echo The ytdl:// protocol is now permanently linked to this folder.
echo If you ever move this folder, just run install.bat again.
pause

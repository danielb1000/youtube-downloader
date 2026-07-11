@echo off
setlocal
echo ==============================================
echo YouTube Downloader
echo ==============================================
echo.

:: Get the URL from the first argument
set "URL=%~1"

:: Remove the ytdl: prefix passed by the browser
set "URL=%URL:ytdl:=%"

:: Remove any trailing slash that browsers sometimes append
if "%URL:~-1%"=="/" set "URL=%URL:~0,-1%"

echo Attempting to download: %URL%
echo.

:: Ensure yt-dlp exists
if not exist "%~dp0yt-dlp.exe" (
    echo Error: yt-dlp.exe not found in %~dp0
    echo Please run install.bat first.
    pause
    exit /b 1
)

:: Run yt-dlp to download the video directly to the user's Downloads folder
"%~dp0yt-dlp.exe" -o "%USERPROFILE%\Downloads\YouTubeDownloads\%%(title)s.%%(ext)s" "%URL%"

echo.
echo ==============================================
echo Download finished! Check your Downloads folder.
echo ==============================================
pause

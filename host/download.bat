@echo off
setlocal
echo ==============================================
echo YouTube Downloader
echo ==============================================
echo.

:: Get the raw input from the protocol handler (e.g., ytdl:1080:https://youtube.com/...)
set "INPUT=%~1"

:: Remove the protocol prefixes that browsers might append
set "INPUT=%INPUT:ytdl://=%"
set "INPUT=%INPUT:ytdl:=%"

:: Extract the requested quality, time range, and URL
for /f "tokens=1,2,* delims=:" %%A in ("%INPUT%") do (
    set "QUALITY=%%A"
    set "TIMERANGE=%%B"
    set "URL=%%C"
)

:: Intercept special commands from the extension popup
:: popup.js calls "ytdl:openfolder:" which results in the following: 
:: Quality: openfolder
:: URL: empty
if "%QUALITY%"=="openfolder" (
    if not exist "%USERPROFILE%\Downloads\YouTubeDownloads" mkdir "%USERPROFILE%\Downloads\YouTubeDownloads"
    explorer "%USERPROFILE%\Downloads\YouTubeDownloads"
    exit /b
)

:: Remove any trailing slash that browsers sometimes append
if "%URL:~-1%"=="/" set "URL=%URL:~0,-1%"

echo Attempting to update yt-dlp...
"%~dp0yt-dlp.exe" -U

echo.
echo Attempting to download: %URL%
echo Requested Quality: %QUALITY%
echo.

:: Set yt-dlp arguments based on quality
set "FORMAT_ARGS="
if "%QUALITY%"=="best" (
    set "FORMAT_ARGS=-f bestvideo+bestaudio/best"
) else if "%QUALITY%"=="1080" (
    set FORMAT_ARGS=-f "bestvideo[height<=1080]+bestaudio/best[height<=1080]"
) else if "%QUALITY%"=="720" (
    set FORMAT_ARGS=-f "bestvideo[height<=720]+bestaudio/best[height<=720]"
) else if "%QUALITY%"=="480" (
    set FORMAT_ARGS=-f "bestvideo[height<=480]+bestaudio/best[height<=480]"
) else if "%QUALITY%"=="360" (
    set FORMAT_ARGS=-f "bestvideo[height<=360]+bestaudio/best[height<=360]"
) else if "%QUALITY%"=="audio" (
    set "FORMAT_ARGS=-x --audio-format mp3"
) else (
    :: Fallback if something breaks or no quality was specified
    set "FORMAT_ARGS=-f bestvideo+bestaudio/best"
    :: If quality is empty or invalid, let's just fix it gracefully:
    if "%%C"=="none" (
        set "URL=%TIMERANGE%:%URL%"
        set "TIMERANGE=none"
        set "QUALITY=best"
    )
)

:: Ensure yt-dlp exists
if not exist "%~dp0yt-dlp.exe" (
    echo Error: yt-dlp.exe not found in %~dp0
    echo Please run install.bat first.
    pause
    exit /b 1
)

:: Set time range arguments
set "TIME_ARGS="
if not "%TIMERANGE%"=="none" (
    if not exist "%~dp0ffmpeg.exe" (
        echo Error: ffmpeg.exe is required to download specific time sections.
        echo Please run install.bat again to automatically download ffmpeg.
        pause
        exit /b 1
    )
    set "TIME_ARGS=--download-sections "%TIMERANGE%" --force-keyframes-at-cuts"
)

:: Run yt-dlp to download the video directly to the user's Downloads folder
"%~dp0yt-dlp.exe" %FORMAT_ARGS% %TIME_ARGS% -o "%USERPROFILE%\Downloads\YouTubeDownloads\%%(title)s.%%(ext)s" "%URL%"

echo.
echo ==============================================
echo Download finished! Check your Downloads folder.
echo ==============================================
pause

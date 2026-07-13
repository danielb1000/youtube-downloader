Write-Host "Building YouTube Downloader extensions..." -ForegroundColor Cyan

$srcDir = ".\src"
$distDir = ".\dist"

if (Test-Path $distDir) {
    Remove-Item -Recurse -Force $distDir
}
New-Item -ItemType Directory -Path $distDir | Out-Null

# --- Firefox Build ---
Write-Host "Building Firefox version..." -ForegroundColor Green
$firefoxDir = Join-Path $distDir "firefox"
Copy-Item -Path $srcDir -Destination $firefoxDir -Recurse
Compress-Archive -Path "$firefoxDir\*" -DestinationPath "$distDir\youtube-downloader-firefox.zip" -Force
Rename-Item -Path "$distDir\youtube-downloader-firefox.zip" -NewName "youtube-downloader-firefox.xpi" -Force
Write-Host "Created youtube-downloader-firefox.xpi"

# --- Chrome Build ---
Write-Host "Building Chrome version..." -ForegroundColor Yellow
$chromeDir = Join-Path $distDir "chrome"
Copy-Item -Path $srcDir -Destination $chromeDir -Recurse

# Strip Firefox specific settings for Chrome
$manifestPath = Join-Path $chromeDir "manifest.json"
$manifest = Get-Content $manifestPath -Raw | ConvertFrom-Json
$manifest.PSObject.Properties.Remove('browser_specific_settings')
# Convert back to JSON and write
$manifest | ConvertTo-Json -Depth 10 | Set-Content $manifestPath -Encoding UTF8

Compress-Archive -Path "$chromeDir\*" -DestinationPath "$distDir\youtube-downloader-chrome.zip" -Force
Write-Host "Created youtube-downloader-chrome.zip"

# Clean up temp folders
Remove-Item -Recurse -Force $firefoxDir
Remove-Item -Recurse -Force $chromeDir

Write-Host "Build complete! Release files located in \dist\." -ForegroundColor Cyan

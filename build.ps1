Write-Host "Building YouTube Downloader extensions..." -ForegroundColor Cyan

Add-Type -AssemblyName System.IO.Compression.FileSystem
Add-Type -AssemblyName System.IO.Compression

Function New-ZipWithForwardSlashes {
    param (
        [string]$SourceDirectory,
        [string]$DestinationZipPath
    )
    $zipMode = [System.IO.Compression.ZipArchiveMode]::Create
    $zipStream = [System.IO.File]::Open($DestinationZipPath, [System.IO.FileMode]::Create)
    $archive = New-Object System.IO.Compression.ZipArchive($zipStream, $zipMode)
    
    $files = Get-ChildItem -Path $SourceDirectory -Recurse -File
    foreach ($file in $files) {
        $relativePath = $file.FullName.Substring($SourceDirectory.Length + 1)
        $entryName = $relativePath -replace '\\', '/'
        [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive, $file.FullName, $entryName) | Out-Null
    }
    $archive.Dispose()
    $zipStream.Dispose()
}

$srcDir = Join-Path $PWD "src"
$distDir = Join-Path $PWD "dist"

if (Test-Path $distDir) {
    Remove-Item -Recurse -Force $distDir
}
New-Item -ItemType Directory -Path $distDir | Out-Null

# --- Firefox Build ---
Write-Host "Building Firefox version..." -ForegroundColor Green
$firefoxDir = Join-Path $distDir "firefox"
Copy-Item -Path $srcDir -Destination $firefoxDir -Recurse
$firefoxZip = Join-Path $distDir "youtube-downloader-firefox.xpi"
New-ZipWithForwardSlashes -SourceDirectory $firefoxDir -DestinationZipPath $firefoxZip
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

$chromeZip = Join-Path $distDir "youtube-downloader-chrome.zip"
New-ZipWithForwardSlashes -SourceDirectory $chromeDir -DestinationZipPath $chromeZip
Write-Host "Created youtube-downloader-chrome.zip"

# Clean up temp folders
Remove-Item -Recurse -Force $firefoxDir
Remove-Item -Recurse -Force $chromeDir

Write-Host "Build complete! Release files located in \dist\." -ForegroundColor Cyan

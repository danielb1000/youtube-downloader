# Custom Protocol YouTube Downloader

This repository contains a standalone YouTube downloader that consists of a browser extension and a self-contained Windows protocol handler.

It uses the browser and a custom Windows Registry shortcut to automatically launch `yt-dlp` whenever the download button is clicked.

## How to Install on a New PC

1. **Clone or Download this Repository** to a safe folder on your computer (e.g., `Documents\YouTubeDownloader`).
2. Go to the `host/` folder and double-click `install.bat`.
   * *This will automatically download the latest `yt-dlp.exe` to the folder and register the `ytdl:` custom protocol in your Windows Registry.*
3. **Install the Extension**:
   * Go to the **Releases** section of this GitHub repository.
   * Download the latest `.xpi` file.
   * Drag and drop the `.xpi` file directly into Firefox to install it

## Usage
Click the new "Download Video" button injected next to the Subscribe button to download the video.

A command prompt will instantly pop up, download the video at the best pre-merged quality (typically 720p) straight to the Windows `Downloads\YouTubeDownloads` folder, and close itself when finished.

## Troubleshooting
If you ever move this repository folder to a different location on your computer, the Windows Registry will lose track of it. Simply double-click `host/install.bat` again in the new location to fix the path.

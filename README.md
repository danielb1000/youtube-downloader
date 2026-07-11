# Custom Protocol YouTube Downloader

This repository contains a standalone YouTube downloader that consists of a browser extension and a self-contained Windows protocol handler.

It uses the browser and a custom Windows Registry shortcut to automatically launch `yt-dlp` whenever the download button is clicked.

## How to Install on a New PC

1. Go to the **Releases** section of this GitHub repository.
2. Download the `host.zip` file and extract it to a safe, permanent folder on your computer (e.g., `Documents\YouTubeDownloader`).
3. Open the extracted folder and double-click `install.bat`.
   * *This will automatically download the latest `yt-dlp.exe` and register the `ytdl:` shortcut in your Windows Registry.*
4. Download the `.xpi` file from the Releases page and drag and drop it directly into Firefox to install the extension.

## Usage
Click the new "Download Video" button injected next to the Subscribe button to download the video.

A command prompt will instantly pop up, download the video at the best pre-merged quality (typically 720p) straight to the Windows `Downloads\YouTubeDownloads` folder, and close itself when finished.

## Troubleshooting
If you ever move this repository folder to a different location on your computer, the Windows Registry will lose track of it. Simply double-click `host/install.bat` again in the new location to fix the path.

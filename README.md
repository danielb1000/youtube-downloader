# YouTube Downloader

A browser extension that allows downloading YouTube Videos and Shorts directly from the browser using `yt-dlp`.

This project uses a "split architecture": a browser extension that injects download buttons into the YouTube UI, and a small Windows custom protocol handler (`ytdl://`) that runs `yt-dlp` in the background.

## Features
- **UI Integration:** Injects a download button directly into standard videos and the vertical YouTube Shorts action bar.
- **Format Selection:** A dropdown menu allowing a choice of video resolution for `/watch` videos.
- **Audio-Only Mode:** Right-click the download button on any YouTube Short to download it as an Audio-Only MP3.
- **Daemon-less Backend:** No background servers or processes required. Runs only when the user clicks the download button via a lightweight Windows Registry protocol handler.

## Installation

Because this is a split-architecture project, one must install both the **Host Script** on the computer and the **Browser Extension** in the browser. 

### Step 1: Install the Host Script (Windows Only)
1. Go to the [Releases](../../releases) page and download `host.zip`.
2. Extract the folder to anywhere on the computer (e.g., `Documents/YouTubeDownloader`).
3. Run `install.bat` as Admin. 
*(This registers the custom `ytdl://` protocol with Windows).*

### Step 2: Install the Browser Extension
**For Firefox:**
1. Download the signed `.xpi` from the Releases page.
2. Drag and drop the `.xpi` file into any Firefox window to install it.

**For Chromium browsers:**
1. Download `.zip` from the Releases page.
2. Extract the zip file into a permanent folder on the computer.
3. Open the browser and navigate to the extensions page (e.g., `chrome://extensions/`).
4. Turn on **Developer Mode** in the top right corner.
5. Click **Load unpacked** and select the extracted folder.

---

## How to Use
1. Go to any YouTube video or Short.
2. Click the new "Download" button!
3. Clicking the extension icon on the toolbar allows for quickly opening the downloads destination folder.
*All videos are automatically downloaded to `%USERPROFILE%\Downloads\YouTubeDownloads`.*

---

## Development & Building
To modify the extension code build new releases using the provided build system.

1. Clone the repository.
2. Make edits inside the `src/` directory.
3. Double-click `build.bat` in the root folder.
4. The PowerShell script will automatically strip generate unsigned `.zip` and `.xpi` files for both Firefox and Chrome inside the `/dist` directory.

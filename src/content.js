// Helper function to format seconds into M:SS
function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

// Helper to format seconds into a filename-safe timestamp (e.g. 1m23.45s)
function formatFrameTimestamp(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = (seconds % 60).toFixed(2).padStart(5, "0");
  if (h > 0) {
    return `${h}h${String(m).padStart(2, "0")}m${s}s`;
  }
  return `${m}m${s}s`;
}

// Sanitize text for safe cross-platform filenames
function sanitizeFilename(name) {
  const cleaned = (name || "")
    .trim()
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, "_")
    .replace(/\s+/g, " ")
    .slice(0, 80);
  return cleaned || "youtube-frame";
}

// Locate the active YouTube player <video> element
function getActiveVideo(root = null) {
  if (root) {
    return (
      root.querySelector("video.html5-main-video") ||
      root.querySelector("video") ||
      document.querySelector("ytd-shorts video.html5-main-video") ||
      document.querySelector("video.html5-main-video") ||
      document.querySelector("video")
    );
  }
  return (
    document.querySelector("#movie_player video.html5-main-video") ||
    document.querySelector("video.html5-main-video") ||
    document.querySelector("video")
  );
}

// Capture the exact currently displayed video frame as a PNG download
function captureVideoFrame(video, rawTitle, onComplete) {
  if (!video || !video.videoWidth || !video.videoHeight) {
    onComplete(false);
    return;
  }

  try {
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      onComplete(false);
      return;
    }

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const title = sanitizeFilename(rawTitle);
    const timestamp = formatFrameTimestamp(video.currentTime || 0);
    const filename = `${title} [${timestamp}].png`;

    canvas.toBlob((blob) => {
      if (!blob) {
        onComplete(false);
        return;
      }

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      link.style.display = "none";
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      onComplete(true);
    }, "image/png");
  } catch (err) {
    console.error("YouTube Downloader: failed to capture frame", err);
    onComplete(false);
  }
}

// Style helper for pill buttons in the /watch action bar
function createWatchActionButton(label, marginLeft = "4px") {
  const btn = document.createElement("button");
  btn.textContent = label;
  btn.style.padding = "12px";
  btn.style.marginLeft = marginLeft;
  btn.style.borderRadius = "18px";
  btn.style.background = "#f1f1f1";
  btn.style.color = "#0f0f0f";
  btn.style.border = "none";
  btn.style.fontWeight = "500";
  btn.style.cursor = "pointer";
  btn.style.fontFamily = "Roboto, Arial, sans-serif";
  btn.style.fontSize = "14px";
  btn.style.transition = "background-color 0.2s";
  btn.addEventListener("mouseover", () => btn.style.background = "#d9d9d9");
  btn.addEventListener("mouseout", () => btn.style.background = "#f1f1f1");
  return btn;
}

// Function to inject the download UI
function injectDownloadButton() {
  const isShorts = window.location.pathname.startsWith("/shorts/");

  if (isShorts) {
    const renderers = document.querySelectorAll("ytd-reel-video-renderer, ytd-shorts");

    renderers.forEach((renderer) => {
      // YouTube is rolling out a new 'view-model' architecture without IDs!
      // We look for either the old architecture (#like-button) or the new one (like-button-view-model).
      // We also make sure it's inside the main overlay/action bar so we don't hit comment buttons!
      const likeBtn = renderer.querySelector("reel-action-bar-view-model like-button-view-model, ytd-reel-player-overlay-renderer #like-button");

      if (!likeBtn) return;

      const actionsContainer = likeBtn.parentElement;

      // Check if we already injected into this specific column
      if (actionsContainer.querySelector(".yt-dl-container-class")) return;

      const container = document.createElement("div");
      container.className = "yt-dl-container-class";
      container.style.display = "flex";
      container.style.flexDirection = "column";
      container.style.alignItems = "center";
      container.style.gap = "12px";
      container.style.marginBottom = "16px"; // Space below our buttons

      const frameCameraIcon = `
        <svg xmlns="http://www.w3.org/2000/svg" height="24" viewBox="0 0 24 24" width="24" fill="currentColor">
          <path d="M9 2L7.17 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2h-3.17L15 2H9zm3 15c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"></path>
        </svg>
      `;

      // Circular button to save the current video frame as a PNG
      const frameBtn = document.createElement("button");
      frameBtn.innerHTML = frameCameraIcon;
      frameBtn.title = "Save Current Frame (PNG)";
      frameBtn.style.display = "flex";
      frameBtn.style.alignItems = "center";
      frameBtn.style.justifyContent = "center";
      frameBtn.style.background = "rgba(255, 255, 255, 0.1)";
      frameBtn.style.color = "#ffffff";
      frameBtn.style.border = "none";
      frameBtn.style.cursor = "pointer";
      frameBtn.style.width = "48px";
      frameBtn.style.height = "48px";
      frameBtn.style.borderRadius = "50%";
      frameBtn.style.transition = "background-color 0.2s";

      frameBtn.addEventListener("mouseover", () => frameBtn.style.background = "rgba(255, 255, 255, 0.2)");
      frameBtn.addEventListener("mouseout", () => frameBtn.style.background = "rgba(255, 255, 255, 0.1)");
      frameBtn.addEventListener("click", (e) => {
        e.preventDefault();
        const vid = getActiveVideo(renderer);
        const titleEl = renderer.querySelector("h2.title, .ytShortsVideoTitleViewModelShortsVideoTitle");
        const rawTitle = (titleEl && titleEl.textContent) || document.title.replace(/\s*-\s*YouTube$/, "");
        captureVideoFrame(vid, rawTitle, (ok) => {
          frameBtn.style.background = ok ? "rgba(46, 204, 113, 0.45)" : "rgba(231, 76, 60, 0.45)";
          setTimeout(() => {
            frameBtn.style.background = "rgba(255, 255, 255, 0.1)";
          }, 1200);
        });
      });

      // Create a native-looking circular button with a download SVG icon
      const dl_btn = document.createElement("button");
      dl_btn.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" height="24" viewBox="0 0 24 24" width="24" fill="currentColor">
          <path d="M17 14v4H7v-4H6v5h12v-5h-1zm-4-1.27l2.85-2.86.71.71L12 15.15 7.44 10.58l.71-.71L11 12.73V4h1v8.73z"></path>
        </svg>
      `;
      dl_btn.style.display = "flex";
      dl_btn.style.alignItems = "center";
      dl_btn.style.justifyContent = "center";
      dl_btn.style.background = "rgba(255, 255, 255, 0.1)"; // Native Shorts grey translucent background
      dl_btn.style.color = "#ffffff"; // White icon
      dl_btn.style.border = "none";
      dl_btn.style.cursor = "pointer";
      dl_btn.style.width = "48px";
      dl_btn.style.height = "48px";
      dl_btn.style.borderRadius = "50%"; // Circular
      dl_btn.style.transition = "background-color 0.2s";

      dl_btn.addEventListener("mouseover", () => dl_btn.style.background = "rgba(255, 255, 255, 0.2)");
      dl_btn.addEventListener("mouseout", () => dl_btn.style.background = "rgba(255, 255, 255, 0.1)");

      // Left-Click: Best Quality
      dl_btn.addEventListener("click", (e) => {
        e.preventDefault();
        window.location.href = `ytdl:best:none:${window.location.href}`;
      });

      // Right-Click: Audio Only
      dl_btn.addEventListener("contextmenu", (e) => {
        e.preventDefault(); // Prevent standard right-click menu
        window.location.href = `ytdl:audio:none:${window.location.href}`;
      });

      container.appendChild(frameBtn);
      container.appendChild(dl_btn);

      // Insert perfectly above the main Like button
      actionsContainer.insertBefore(container, likeBtn);
    });


  } else {
    // Normal video
    if (document.querySelector(".yt-dl-container-class")) return;

    const ownerContainer = document.querySelector("#owner");
    if (!ownerContainer) return;

    const container = document.createElement("div");
    container.className = "yt-dl-container-class";
    container.style.display = "flex";
    container.style.alignItems = "center";
    container.style.marginLeft = "12px";

    const dl_btn = document.createElement("button");
    dl_btn.textContent = "Download";
    dl_btn.style.padding = "12px 12px";
    dl_btn.style.borderRadius = "18px 0 0 18px"; // Flat right side to attach to select
    dl_btn.style.background = "#f1f1f1";
    dl_btn.style.color = "#0f0f0f";
    dl_btn.style.border = "none";
    dl_btn.style.borderRight = "1px solid #d9d9d9"; // Separator between button and dropdown
    dl_btn.style.fontWeight = "500";
    dl_btn.style.cursor = "pointer";
    dl_btn.style.fontFamily = "Roboto, Arial, sans-serif";
    dl_btn.style.fontSize = "14px";
    dl_btn.style.transition = "background-color 0.2s";

    dl_btn.addEventListener("mouseover", () => dl_btn.style.background = "#d9d9d9");
    dl_btn.addEventListener("mouseout", () => dl_btn.style.background = "#f1f1f1");

    // Create the format dropdown
    const format_select = document.createElement("select");
    format_select.style.padding = "12px 0px 12px 12px";
    format_select.style.borderRadius = "0 18px 18px 0"; // Flat left side
    format_select.style.background = "#f1f1f1";
    format_select.style.color = "#0f0f0f";
    format_select.style.border = "none";
    format_select.style.fontWeight = "500";
    format_select.style.cursor = "pointer";
    format_select.style.fontFamily = "Roboto, Arial, sans-serif";
    format_select.style.fontSize = "14px";
    format_select.style.outline = "none";
    format_select.style.transition = "background-color 0.2s";
    format_select.innerHTML = `
      <option value="best">Best</option>
      <option value="1080">1080p</option>
      <option value="720">720p</option>
      <option value="480">480p</option>
      <option value="360">360p</option>
      <option value="audio">MP3</option>
    `;

    format_select.addEventListener("mouseover", () => format_select.style.background = "#d9d9d9");
    format_select.addEventListener("mouseout", () => format_select.style.background = "#f1f1f1");

    // Start Button
    const startBtn = createWatchActionButton("[Set Start]", "8px");
    let startTime = "";
    startBtn.addEventListener("click", () => {
      const vid = getActiveVideo();
      if (vid) {
        startTime = Math.floor(vid.currentTime);
        startBtn.textContent = `Start: ${formatTime(startTime)}`;
      }
    });

    // End Button
    const endBtn = createWatchActionButton("[Set End]");
    let endTime = "";
    endBtn.addEventListener("click", () => {
      const vid = getActiveVideo();
      if (vid) {
        endTime = Math.floor(vid.currentTime);
        endBtn.textContent = `End: ${formatTime(endTime)}`;
      }
    });

    // Clear Button
    const clearBtn = createWatchActionButton("[Clear]");
    clearBtn.addEventListener("click", () => {
      startTime = "";
      endTime = "";
      startBtn.textContent = "[Set Start]";
      endBtn.textContent = "[Set End]";
    });

    // Save Current Frame Button (PNG)
    const frameBtn = createWatchActionButton("[Save Frame]");
    let frameResetTimer = null;
    frameBtn.addEventListener("click", () => {
      const vid = getActiveVideo();
      const titleEl = document.querySelector("h1.ytd-watch-metadata yt-formatted-string");
      const rawTitle = (titleEl && titleEl.textContent) || document.title.replace(/\s*-\s*YouTube$/, "");
      captureVideoFrame(vid, rawTitle, (ok) => {
        if (frameResetTimer) clearTimeout(frameResetTimer);
        frameBtn.textContent = ok ? "Saved!" : "Failed";
        frameResetTimer = setTimeout(() => {
          frameBtn.textContent = "[Save Frame]";
        }, 1500);
      });
    });

    dl_btn.addEventListener("click", () => {
      const quality = format_select.value;
      let timeQuery = "none";
      if (startTime !== "" && endTime !== "") {
          timeQuery = `*${startTime}-${endTime}`;
      } else if (startTime !== "") {
          timeQuery = `*${startTime}-inf`;
      } else if (endTime !== "") {
          timeQuery = `*0-${endTime}`;
      }
      window.location.href = `ytdl:${quality}:${timeQuery}:${window.location.href}`;
    });

    container.appendChild(dl_btn);
    container.appendChild(format_select);
    container.appendChild(startBtn);
    container.appendChild(endBtn);
    container.appendChild(clearBtn);
    container.appendChild(frameBtn);
    ownerContainer.appendChild(container);
  }
}

// Check if we are on a valid page to inject
function isValidPage() {
  return window.location.pathname === "/watch" || window.location.pathname.startsWith("/shorts/");
}

// Observe DOM mutations
const observer = new MutationObserver(() => {
  if (isValidPage()) {
    injectDownloadButton();
  } else {
    // If we navigate away to home page, remove all buttons
    document.querySelectorAll(".yt-dl-container-class").forEach(el => el.remove());
  }
});

observer.observe(document.body, { childList: true, subtree: true });

if (isValidPage()) injectDownloadButton();

document.addEventListener("yt-navigate-finish", () => {
  if (isValidPage()) {
    setTimeout(injectDownloadButton, 500);
    setTimeout(injectDownloadButton, 2000); // Retry in case of page load delay
  }
});

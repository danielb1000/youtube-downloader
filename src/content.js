// Helper function to format seconds into M:SS
function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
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
      container.style.justifyContent = "center";
      container.style.marginBottom = "16px"; // Space below our button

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
    const startBtn = document.createElement("button");
    startBtn.textContent = "[Set Start]";
    startBtn.style.padding = "12px";
    startBtn.style.marginLeft = "8px";
    startBtn.style.borderRadius = "18px";
    startBtn.style.background = "#f1f1f1";
    startBtn.style.color = "#0f0f0f";
    startBtn.style.border = "none";
    startBtn.style.fontWeight = "500";
    startBtn.style.cursor = "pointer";
    startBtn.style.fontFamily = "Roboto, Arial, sans-serif";
    startBtn.style.fontSize = "14px";
    startBtn.style.transition = "background-color 0.2s";

    let startTime = "";
    startBtn.addEventListener("mouseover", () => startBtn.style.background = "#d9d9d9");
    startBtn.addEventListener("mouseout", () => startBtn.style.background = "#f1f1f1");
    startBtn.addEventListener("click", () => {
      const vid = document.querySelector("video");
      if (vid) {
        startTime = Math.floor(vid.currentTime);
        startBtn.textContent = `Start: ${formatTime(startTime)}`;
      }
    });

    // End Button
    const endBtn = document.createElement("button");
    endBtn.textContent = "[Set End]";
    endBtn.style.padding = "12px";
    endBtn.style.marginLeft = "4px";
    endBtn.style.borderRadius = "18px";
    endBtn.style.background = "#f1f1f1";
    endBtn.style.color = "#0f0f0f";
    endBtn.style.border = "none";
    endBtn.style.fontWeight = "500";
    endBtn.style.cursor = "pointer";
    endBtn.style.fontFamily = "Roboto, Arial, sans-serif";
    endBtn.style.fontSize = "14px";
    endBtn.style.transition = "background-color 0.2s";

    let endTime = "";
    endBtn.addEventListener("mouseover", () => endBtn.style.background = "#d9d9d9");
    endBtn.addEventListener("mouseout", () => endBtn.style.background = "#f1f1f1");
    endBtn.addEventListener("click", () => {
      const vid = document.querySelector("video");
      if (vid) {
        endTime = Math.floor(vid.currentTime);
        endBtn.textContent = `End: ${formatTime(endTime)}`;
      }
    });

    // Clear Button
    const clearBtn = document.createElement("button");
    clearBtn.textContent = "[Clear]";
    clearBtn.style.padding = "12px";
    clearBtn.style.marginLeft = "4px";
    clearBtn.style.borderRadius = "18px";
    clearBtn.style.background = "#f1f1f1";
    clearBtn.style.color = "#0f0f0f";
    clearBtn.style.border = "none";
    clearBtn.style.fontWeight = "500";
    clearBtn.style.cursor = "pointer";
    clearBtn.style.fontFamily = "Roboto, Arial, sans-serif";
    clearBtn.style.fontSize = "14px";
    clearBtn.style.transition = "background-color 0.2s";

    clearBtn.addEventListener("mouseover", () => clearBtn.style.background = "#d9d9d9");
    clearBtn.addEventListener("mouseout", () => clearBtn.style.background = "#f1f1f1");
    clearBtn.addEventListener("click", () => {
      startTime = "";
      endTime = "";
      startBtn.textContent = "[Set Start]";
      endBtn.textContent = "[Set End]";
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

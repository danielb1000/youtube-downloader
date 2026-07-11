// Function to inject the download UI
function injectDownloadButton() {
  // If we already injected, do nothing
  if (document.getElementById("yt-dl-container")) {
    return;
  }

  const isShorts = window.location.pathname.startsWith("/shorts/");
  const ownerContainer = document.querySelector("#owner");

  // If it's a regular video and the container isn't ready, wait.
  if (!isShorts && !ownerContainer) {
    return;
  }

  // Create our container
  const container = document.createElement("div");
  container.id = "yt-dl-container";
  container.style.display = "flex";
  container.style.alignItems = "center";

  if (isShorts) {
    // For Shorts, inject a floating button in the top right to avoid breaking the complex vertical UI
    container.style.position = "fixed";
    container.style.top = "80px";
    container.style.right = "20px";
    container.style.zIndex = "9999";
  } else {
    // For standard videos, put it next to the subscribe button
    container.style.marginLeft = "12px";
  }

  // Create download button
  const dl_btn = document.createElement("button");
  dl_btn.textContent = "Download Video";
  dl_btn.style.padding = "8px 16px";
  dl_btn.style.borderRadius = "18px";
  dl_btn.style.background = "#f1f1f1"; // Button colour
  dl_btn.style.color = "#0f0f0f"; // Button text colour
  dl_btn.style.border = "none";
  dl_btn.style.fontWeight = "500";
  dl_btn.style.cursor = "pointer";
  dl_btn.style.fontFamily = "Roboto, Arial, sans-serif";
  dl_btn.style.fontSize = "14px";
  dl_btn.style.transition = "background-color 0.2s";
  if (isShorts) {
    dl_btn.style.boxShadow = "0 4px 6px rgba(0,0,0,0.3)";
  }

  // Hover effect
  dl_btn.addEventListener("mouseover", () => dl_btn.style.background = "#d9d9d9");
  dl_btn.addEventListener("mouseout", () => dl_btn.style.background = "#f1f1f1");

  // Click handler
  dl_btn.addEventListener("click", () => {
    const videoUrl = window.location.href;
    window.location.href = `ytdl:${videoUrl}`;
  });

  container.appendChild(dl_btn);

  if (isShorts) {
    // Append floating button directly to the body
    document.body.appendChild(container);
  } else {
    // Append to the owner container next to the subscribe button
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
    // If we navigate away to home page, remove the floating button if it exists
    const existing = document.getElementById("yt-dl-container");
    if (existing && existing.style.position === "fixed") {
      existing.remove();
    }
  }
});

observer.observe(document.body, { childList: true, subtree: true });

// Try injecting immediately
if (isValidPage()) {
  injectDownloadButton();
}

// Listen to YouTube navigation events
document.addEventListener("yt-navigate-finish", () => {
  // Remove existing button on navigation to ensure it re-attaches correctly
  const existing = document.getElementById("yt-dl-container");
  if (existing) existing.remove();

  if (isValidPage()) {
    setTimeout(injectDownloadButton, 500);
    setTimeout(injectDownloadButton, 2000); // Retry in case content loads slowly
  }
});

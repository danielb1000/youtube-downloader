// Function to inject the download UI
function injectDownloadButton() {
  // Try to find the subscribe button container (often inside #owner)
  const ownerContainer = document.querySelector("#owner");

  // If we already injected or the container isn't there, do nothing
  if (!ownerContainer || document.getElementById("yt-dl-container")) {
    return;
  }

  // Create our container
  const container = document.createElement("div");
  container.id = "yt-dl-container";
  container.style.display = "flex";
  container.style.alignItems = "center";
  container.style.marginLeft = "12px";

  // Create download button
  const dl_btn = document.createElement("button");
  dl_btn.textContent = "Download Video";
  dl_btn.style.padding = "8px 16px";
  dl_btn.style.borderRadius = "18px";
  dl_btn.style.background = "#f1f1f1"; // Button colour
  dl_btn.style.color = "#0f0f0f"; // Button text colour
  dl_btn.style.border = "none"; // Removes the border
  dl_btn.style.fontWeight = "500"; // Bold text
  dl_btn.style.cursor = "pointer"; // Changes cursor to pointer on hover
  dl_btn.style.fontFamily = "Roboto, Arial, sans-serif";
  dl_btn.style.fontSize = "14px";
  dl_btn.style.transition = "background-color 0.2s"; // Smooth transition for hover effect

  // Hover effect
  dl_btn.addEventListener("mouseover", () => dl_btn.style.background = "#d9d9d9");
  dl_btn.addEventListener("mouseout", () => dl_btn.style.background = "#f1f1f1");

  // Click handler
  dl_btn.addEventListener("click", () => {
    const videoUrl = window.location.href;
    window.location.href = `ytdl:${videoUrl}`;
  });

  container.appendChild(dl_btn);

  // Append to the owner container next to the subscribe button
  ownerContainer.appendChild(container);
}

// YouTube is an SPA, page navigation doesn't trigger a full reload.
// We must observe DOM mutations to know when a video page loads.
const observer = new MutationObserver((mutations) => {
  // Only try to inject if we are on a video watch page
  if (window.location.pathname === "/watch") {
    injectDownloadButton();
  }
});

// Observe the document body for any changes
observer.observe(document.body, {
  childList: true,
  subtree: true
});

// Also try to inject immediately in case the script loads exactly when the page does
if (window.location.pathname === "/watch") {
  injectDownloadButton();
}

// YouTube also fires a specific event when navigating between videos
document.addEventListener("yt-navigate-finish", () => {
  if (window.location.pathname === "/watch") {
    setTimeout(injectDownloadButton, 500);
    setTimeout(injectDownloadButton, 2000); // Retry for slower connections
  }
});

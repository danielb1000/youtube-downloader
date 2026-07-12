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

      dl_btn.addEventListener("click", () => {
        window.location.href = `ytdl:${window.location.href}`;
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
    dl_btn.textContent = "Download Video";
    dl_btn.style.padding = "8px 16px";
    dl_btn.style.borderRadius = "18px";
    dl_btn.style.background = "#f1f1f1";
    dl_btn.style.color = "#0f0f0f";
    dl_btn.style.border = "none";
    dl_btn.style.fontWeight = "500";
    dl_btn.style.cursor = "pointer";
    dl_btn.style.fontFamily = "Roboto, Arial, sans-serif";
    dl_btn.style.fontSize = "14px";
    dl_btn.style.transition = "background-color 0.2s";

    dl_btn.addEventListener("mouseover", () => dl_btn.style.background = "#d9d9d9");
    dl_btn.addEventListener("mouseout", () => dl_btn.style.background = "#f1f1f1");

    dl_btn.addEventListener("click", () => {
      window.location.href = `ytdl:${window.location.href}`;
    });

    container.appendChild(dl_btn);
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
    setTimeout(injectDownloadButton, 2000);
  }
});

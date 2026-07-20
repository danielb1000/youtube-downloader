document.getElementById('open-folder-btn').addEventListener('click', () => {
  // Send the custom protocol command to open the folder
  window.location.href = "ytdl:openfolder:none:none";
});

const form = document.getElementById("music-form");
const promptBox = document.getElementById("prompt");
const button = document.getElementById("generate");
const statusBox = document.getElementById("status");
const result = document.getElementById("result");
const player = document.getElementById("player");
const download = document.getElementById("download");
let currentAudioUrl = null;

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const prompt = promptBox.value.trim();
  if (prompt.length < 8) {
    statusBox.textContent = "Please describe your song in a little more detail.";
    statusBox.className = "status error";
    return;
  }

  button.disabled = true;
  button.innerHTML = "<span>♫</span> Creating your track…";
  statusBox.className = "status";
  statusBox.textContent = "Generating music. This can take a little while…";
  result.hidden = true;

  try {
    const response = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt,
        duration: Number(document.getElementById("duration").value),
        instrumental: document.getElementById("instrumental").checked
      })
    });

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data.error || "Song generation failed. Please try again.");
    }

    const blob = await response.blob();
    if (currentAudioUrl) URL.revokeObjectURL(currentAudioUrl);
    currentAudioUrl = URL.createObjectURL(blob);
    player.src = currentAudioUrl;
    download.href = currentAudioUrl;
    result.hidden = false;
    statusBox.textContent = "Your track is ready!";
    statusBox.className = "status";
    result.scrollIntoView({ behavior: "smooth", block: "nearest" });
  } catch (error) {
    statusBox.textContent = error.message;
    statusBox.className = "status error";
  } finally {
    button.disabled = false;
    button.innerHTML = "<span>♫</span> Generate my song <b>→</b>";
  }
});

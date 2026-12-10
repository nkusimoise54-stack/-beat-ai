const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
app.use(express.json({ limit: "20kb" }));
app.use(express.static(path.join(__dirname, "public")));

const recentRequests = new Map();
function basicRateLimit(req, res, next) {
  const ip = req.ip || "unknown";
  const now = Date.now();
  const recent = (recentRequests.get(ip) || []).filter(t => now - t < 60 * 60 * 1000);
  if (recent.length >= 3) {
    return res.status(429).json({ error: "This demo allows 3 generations per hour per visitor. Please try again later." });
  }
  recent.push(now);
  recentRequests.set(ip, recent);
  next();
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, configured: Boolean(process.env.ELEVENLABS_API_KEY) });
});

app.post("/api/generate", basicRateLimit, async (req, res) => {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: "Music generation is not connected yet. The site owner must configure the ElevenLabs API key in Render." });
  }

  const { prompt, instrumental, duration } = req.body || {};
  if (typeof prompt !== "string" || prompt.trim().length < 8 || prompt.length > 4000) {
    return res.status(400).json({ error: "Please enter a song description between 8 and 4,000 characters." });
  }

  const seconds = Math.max(15, Math.min(180, Number(duration) || 60));
  try {
    const upstream = await fetch("https://api.elevenlabs.io/v1/music?output_format=mp3_44100_128", {
      method: "POST",
      headers: {
        "xi-api-key": apiKey,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        prompt: prompt.trim(),
        model_id: "music_v2_5",
        music_length_ms: seconds * 1000,
        force_instrumental: Boolean(instrumental)
      })
    });

    if (!upstream.ok) {
      const detail = await upstream.text();
      console.error("Music provider error:", upstream.status, detail.slice(0, 500));
      return res.status(upstream.status === 429 ? 429 : 502).json({
        error: upstream.status === 429
          ? "The music provider's usage limit was reached. Try again later."
          : "The music provider could not complete this request. Check the API plan and key in Render."
      });
    }

    const audio = Buffer.from(await upstream.arrayBuffer());
    res.set({
      "Content-Type": "audio/mpeg",
      "Content-Length": audio.length,
      "Content-Disposition": 'attachment; filename="beat-ai-song.mp3"',
      "Cache-Control": "no-store"
    });
    res.send(audio);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Something went wrong while generating the song. Please try again." });
  }
});

app.get("*", (_req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));

app.listen(PORT, () => console.log(`BEAT AI listening on ${PORT}`));

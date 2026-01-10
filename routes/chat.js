import express from "express";
import fetch from "node-fetch"; // Node 18+ already has fetch, skip if not needed

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const { message } = req.body;
    if (!message || message.trim() === "") {
      return res.status(400).json({ error: "Message required" });
    }

    // Call Gemini REST API directly (v1)
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: message }] }],
        }),
      }
    );

    const data = await response.json();
    console.log("Gemini response:", data);

    if (!response.ok) {
      return res.status(500).json({ error: data });
    }

    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || "No reply";
    res.json({ reply });

  } catch (error) {
    console.error("🔥 SERVER ERROR:", error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
